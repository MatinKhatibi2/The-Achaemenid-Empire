import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AncientAudioEngine } from './audio';
import { SIKAYAUVATIS_STRINGS } from './sikayauvatisI18n';
import {
  buildSikayauvatisWorld,
  getFortressCorridorBound,
  type FortressTorch,
  type SikayauvatisWorld,
} from './sikayauvatisLevel';
import {
  createArrowMesh,
  createBossGaumata,
  createFireballMesh,
  createFirstPersonBow,
  createFirstPersonShield,
  createFirstPersonSword,
  createGaumataGuard,
  createPersianNoble,
  createSikayauvatisPalette,
  createSpearMesh,
  type ArticulatedUnitRig,
  type SikayauvatisPalette,
  type UsurperRole,
} from './sikayauvatisModels';
import { createSikayauvatisTextures, type SikayauvatisTextures } from './sikayauvatisTextures';
import type { GameMode, HitMarkerType, HudState, Language } from './types';

interface NobleEntity {
  slot: number;
  nameIndex: number;
  rig: ArticulatedUnitRig;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  atkCd: number;
  swingT: number;
  hitT: number;
  walkPhase: number;
}

interface GuardEntity {
  rig: ArticulatedUnitRig;
  role: UsurperRole;
  x: number;
  y: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  elevated: boolean;
  patrolStart: THREE.Vector2;
  patrolEnd: THREE.Vector2;
  patrolDir: number;
  alert: number;
  state: 'patrol' | 'chase' | 'attack' | 'ranged' | 'dead';
  atkCd: number;
  swingT: number;
  hitT: number;
  deadT: number;
  walkPhase: number;
  bleedTimer: number;
  bleedTick: number;
  woundCount: number;
}

interface BossGaumataEntity {
  rig: ArticulatedUnitRig;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  active: boolean;
  phase: 1 | 2 | 3;
  smokeHidden: boolean;
  smokeTimer: number;
  smokeCooldown: number;
  state: 'idle' | 'chase' | 'windup' | 'recover' | 'vanished' | 'dead';
  attackKind: 'slash' | 'fireball' | 'fireVolley' | 'smokeAmbush' | 'flameNova';
  stateTimer: number;
  atkCd: number;
  hitT: number;
  deadT: number;
  walkPhase: number;
  reinforcementsSpawned: boolean;
  phase3Announced: boolean;
  bleedTimer: number;
  bleedTick: number;
  woundCount: number;
}

interface PlayerProjectile {
  kind: 'spear' | 'arrow';
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  stuck: boolean;
  life: number;
}

interface EnemyProjectile {
  kind: 'spear' | 'arrow' | 'fireball';
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  damage: number;
  life: number;
}

interface PooledParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
  growRate: number;
}

type LockTarget =
  | { kind: 'guard'; guard: GuardEntity }
  | { kind: 'boss' }
  | { kind: 'point'; x: number; y: number; z: number };

const CHECKPOINTS: Array<{ x: number; z: number; obj: number }> = [
  { x: 0, z: 2, obj: 0 }, // 0: Zagros Mountain Approach
  { x: 0, z: -136, obj: 1 }, // 1: Beyond Outer Gatehouse -> Hypostyle Hall
  { x: 0, z: -292, obj: 2 }, // 2: Threshold of Gaumata's Fire Sanctum
];

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export class SikayauvatisGameEngine {
  private container: HTMLElement;
  private onHud: (hud: HudState) => void;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private pmrem: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private textures: SikayauvatisTextures;
  private pal: SikayauvatisPalette;
  private world: SikayauvatisWorld;
  private audio = new AncientAudioEngine();

  // Dynamic lights
  private hemiLight: THREE.HemisphereLight;
  private moonLight: THREE.DirectionalLight;
  private playerLight: THREE.PointLight;
  private torchLights: THREE.PointLight[] = [];

  // First-person weapon rigs
  private weaponRoot = new THREE.Group();
  private swordRig: THREE.Group;
  private shieldRig: THREE.Group;
  private bowRig: THREE.Group;

  // Entities
  private nobles: NobleEntity[] = [];
  private guards: GuardEntity[] = [];
  private boss!: BossGaumataEntity;
  private playerProjectiles: PlayerProjectile[] = [];
  private enemyProjectiles: EnemyProjectile[] = [];
  private bloodDecals: THREE.Mesh[] = [];
  private bloodDecalIdx = 0;
  private bloodDecalGeo: THREE.PlaneGeometry;
  private bloodDecalMat: THREE.MeshBasicMaterial;
  private woundGeo: THREE.BoxGeometry;
  private woundMat: THREE.MeshStandardMaterial;
  private particleGeo: THREE.BoxGeometry;
  private particlePool: PooledParticle[] = [];
  private lockTarget: LockTarget | null = null;
  private lockGroundRing: THREE.Mesh;
  private lockCenterMarker: THREE.Mesh;

  // Persistent alive slots across checkpoint retries (resets to all 6 only on full restart/title)
  private aliveNobleSlots: number[] = [0, 1, 2, 3, 4, 5];

  // Mode & campaign state
  private language: Language = 'en';
  private mode: GameMode = 'title';
  private pausedFromPlay = false;
  private checkpointIndex = 0;
  private objectiveIndex = 0;
  private kills = 0;
  private stealthKills = 0;
  private torchesExtinguished = 0;
  private introTime = 0;
  private introCaptionIdx = 0;
  private endTime = 0;
  private endCaptionIdx = 0;
  private killSlowTimer = 0;
  private narratedGate = false;
  private narratedHall = false;
  private narratedSanctum = false;

  // Player state
  private px = 0;
  private py = 1.75;
  private pz = 2;
  private yaw = 0;
  private pitch = 0;
  private hp = 100;
  private maxHp = 100;
  private stamina = 100;
  private maxStamina = 100;
  private sneaking = false;
  private sprinting = false;
  private blocking = false;
  private inShadow = false;
  private canExtinguishTorch = false;
  private spears = 5;
  private maxSpears = 5;
  private arrows = 18;
  private maxArrows = 18;
  private swingTimer = 0;
  private swingCombo = 0;
  private bowAnimTimer = 0;
  private bowCooldown = 0;
  private spearCooldown = 0;
  private shieldRaiseAmt = 0;
  private stepTimer = 0;
  private walkBob = 0;
  private shakeTimer = 0;
  private shakeAmp = 0;
  private hitFlash = 0;
  private hitFlashGold = false;
  private hitMarker: HitMarkerType = 'none';
  private hitMarkerTimer = 0;
  private detection = 0;
  private alerted = false;
  private caption = '';
  private captionTimer = 0;
  private callout = '';
  private calloutTimer = 0;
  private bossTelegraph = '';

  // Input state
  private keys = new Set<string>();
  private pointerLocked = false;
  private draggingLook = false;
  private lastDragX = 0;
  private lastDragY = 0;
  private touchJoyX = 0;
  private touchJoyY = 0;
  private touchSprint = false;
  private touchBlocking = false;

  // Render loop & software GL pacing
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudEmitAcc = 0;
  private isSoftwareGl = false;
  private lastDrawMs = 8;
  private disposed = false;

  // Reusable math scratch vectors (zero per-frame allocations)
  private readonly _tmpV1 = new THREE.Vector3();
  private readonly _tmpV2 = new THREE.Vector3();
  private readonly _tmpDir = new THREE.Vector3();

  constructor(container: HTMLElement, onHud: (hud: HudState) => void) {
    this.container = container;
    this.onHud = onHud;

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    // Detect software WebGL rasterizers (SwiftShader / llvmpipe)
    try {
      const gl = this.renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rName = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
      this.isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa/i.test(rName);
    } catch {
      this.isSoftwareGl = false;
    }
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1122);
    this.scene.fog = new THREE.FogExp2(0x0b1122, 0.0115);

    this.camera = new THREE.PerspectiveCamera(66, w / h, 0.1, 680);
    this.scene.add(this.camera);

    // Subtle RoomEnvironment IBL tuned low at night so torchlight pools read realistically
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = this.pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.34;
    roomEnv.dispose();

    const maxAniso = this.isSoftwareGl ? 1 : Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.textures = createSikayauvatisTextures(maxAniso);
    this.pal = createSikayauvatisPalette(this.textures);
    this.world = buildSikayauvatisWorld(this.scene, this.textures, this.pal);

    // Balanced Moonlit Night Lighting (leaves real dynamic range for local torchlight pools)
    this.hemiLight = new THREE.HemisphereLight(0x6d89c4, 0x1e1814, 0.44);
    this.scene.add(this.hemiLight);

    this.moonLight = new THREE.DirectionalLight(0xbad0ff, 0.58);
    this.moonLight.position.set(-48, 86, -120);
    this.scene.add(this.moonLight);

    // Subtle cool moonlit fill around player (does not wash out extinguished shadows)
    this.playerLight = new THREE.PointLight(0x88a4d8, 0.28, 10, 1.8);
    this.scene.add(this.playerLight);

    const torchLightCount = this.isSoftwareGl ? 4 : 6;
    for (let i = 0; i < torchLightCount; i++) {
      const pl = new THREE.PointLight(0xff9636, 22, 22, 1.65);
      this.scene.add(pl);
      this.torchLights.push(pl);
    }

    // First-Person Weapon Rigs mounted to camera
    this.swordRig = createFirstPersonSword(this.pal);
    this.swordRig.position.set(0.5, -0.44, -0.68);
    this.swordRig.rotation.set(-0.28, -0.22, 0.16);
    this.weaponRoot.add(this.swordRig);

    this.shieldRig = createFirstPersonShield(this.pal);
    this.shieldRig.position.set(-0.62, -0.56, -0.58);
    this.shieldRig.rotation.set(0.15, 0.52, -0.08);
    this.weaponRoot.add(this.shieldRig);

    this.bowRig = createFirstPersonBow(this.pal);
    this.bowRig.position.set(-0.18, -0.18, -0.54);
    this.bowRig.rotation.set(0, Math.PI / 2 - 0.18, 0);
    this.bowRig.visible = false;
    this.weaponRoot.add(this.bowRig);

    this.camera.add(this.weaponRoot);
    this.weaponRoot.visible = false;

    // Pre-allocate pooled floor blood stains (strictly flat on ground/balcony — zero floating midair marks!)
    this.bloodDecalGeo = new THREE.PlaneGeometry(0.85, 0.85);
    this.bloodDecalMat = new THREE.MeshBasicMaterial({
      map: this.textures.bloodDecal,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(this.bloodDecalGeo, this.bloodDecalMat);
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      this.scene.add(m);
      this.bloodDecals.push(m);
    }

    // Shared 3D crimson torso wound geometry & material attached directly to struck enemy bodies
    this.woundGeo = new THREE.BoxGeometry(0.36, 0.055, 0.035);
    this.woundMat = new THREE.MeshStandardMaterial({
      color: 0x6e0608,
      emissive: 0x2a0203,
      roughness: 0.28,
      metalness: 0.08,
    });

    // Pre-allocate particle pool (zero runtime allocations!)
    this.particleGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    for (let i = 0; i < 96; i++) {
      const m = new THREE.Mesh(
        this.particleGeo,
        new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.9 }),
      );
      m.visible = false;
      this.scene.add(m);
      this.particlePool.push({
        mesh: m,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        gravity: 9.8,
        growRate: 0,
      });
    }

    // Diegetic 3D Target Lock-On indicators (Wolf-Circling orbital focus ring & diamond reticle)
    this.lockGroundRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.84, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf4c752,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.lockGroundRing.rotation.x = -Math.PI / 2;
    this.lockGroundRing.visible = false;
    this.scene.add(this.lockGroundRing);

    this.lockCenterMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.21, 4),
      new THREE.MeshBasicMaterial({
        color: 0xffe48a,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.lockCenterMarker.renderOrder = 20;
    this.lockCenterMarker.visible = false;
    this.scene.add(this.lockCenterMarker);

    this.bindEvents();
    this.emitHud();

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public getCuneiformDataUrl(): string {
    return this.textures.cuneiformDataUrl;
  }

  public setLanguage(lang: Language): void {
    this.language = lang;
    this.emitHud();
  }

  public toggleMute(): void {
    this.audio.setMuted(!this.audio.isMuted());
    this.emitHud();
  }

  public returnToTitle(): void {
    this.exitPointerLock();
    this.mode = 'title';
    this.pausedFromPlay = false;
    this.aliveNobleSlots = [0, 1, 2, 3, 4, 5];
    this.weaponRoot.visible = false;
    this.blocking = false;
    this.touchBlocking = false;
    this.clearEntities();
    this.resetAtmosphereNight();
    this.emitHud();
  }

  public startCampaign(checkpointIdx = 0, skipPrologue = false, preserveResources = false): void {
    this.audio.init();
    this.audio.playWarHorn(1.0);
    this.checkpointIndex = checkpointIdx;
    this.objectiveIndex = CHECKPOINTS[checkpointIdx]?.obj ?? 0;
    this.pausedFromPlay = false;
    if (!preserveResources) {
      this.aliveNobleSlots = [0, 1, 2, 3, 4, 5];
      this.spears = this.maxSpears;
      this.arrows = this.maxArrows;
      this.kills = 0;
      this.stealthKills = 0;
    }
    if (!skipPrologue && checkpointIdx === 0) {
      this.startPrologueCinematic();
      return;
    }
    this.beginGameplayAtCheckpoint(checkpointIdx, preserveResources);
  }

  public skipIntro(): void {
    if (this.mode !== 'intro') return;
    this.beginGameplayAtCheckpoint(0, false);
  }

  private startPrologueCinematic(): void {
    this.clearEntities();
    this.mode = 'intro';
    this.introTime = 0;
    this.introCaptionIdx = 0;
    this.weaponRoot.visible = false;
    this.exitPointerLock();

    // Warm golden-amber twilight over Pasargadae Tomb of Cyrus
    this.scene.background = new THREE.Color(0x1f1928);
    this.scene.fog = new THREE.FogExp2(0x1f1928, 0.0082);
    this.scene.environmentIntensity = 0.78;
    this.hemiLight.color.setHex(0xf2be82);
    this.hemiLight.groundColor.setHex(0x3a2b1d);
    this.hemiLight.intensity = 1.02;
    this.moonLight.color.setHex(0xffcb8a);
    this.moonLight.intensity = 1.35;
    this.moonLight.position.set(165, 42, 48);

    this.caption = '';
    this.captionTimer = 0;
    this.emitHud();
  }

  private beginGameplayAtCheckpoint(cpIdx: number, preserveResources = false): void {
    this.clearEntities();
    this.resetAtmosphereNight();
    if (!preserveResources) {
      this.resetTorches();
    }

    const cp = CHECKPOINTS[cpIdx] ?? CHECKPOINTS[0];
    this.checkpointIndex = cpIdx;
    this.objectiveIndex = cp.obj;
    this.px = cp.x;
    this.py = 1.75;
    this.pz = cp.z;
    this.yaw = 0;
    this.pitch = 0;
    this.hp = this.maxHp;
    this.stamina = this.maxStamina;
    if (!preserveResources) {
      this.spears = this.maxSpears;
      this.arrows = this.maxArrows;
    }
    this.sneaking = false;
    this.sprinting = false;
    this.blocking = false;
    this.touchBlocking = false;
    this.detection = 0;
    this.alerted = false;
    this.swingTimer = 0;
    this.bowAnimTimer = 0;
    this.bowCooldown = 0;
    this.spearCooldown = 0;
    this.bossTelegraph = '';
    this.narratedGate = cpIdx >= 1;
    this.narratedHall = cpIdx >= 1;
    this.narratedSanctum = cpIdx >= 2;

    // Reset banners for fortress run
    this.world.usurperBanners.forEach((b) => {
      b.root.position.y = b.baseY;
      b.root.visible = true;
    });
    this.world.victoryStandards.forEach((s) => {
      s.root.visible = false;
    });

    this.spawnNobles();
    this.spawnGuards(cpIdx);
    this.spawnBoss();

    this.mode = 'play';
    this.weaponRoot.visible = true;
    const str = SIKAYAUVATIS_STRINGS[this.language];
    if (cpIdx === 0) {
      this.showCaption(str.narration.startFortress, 7600);
    } else if (cpIdx === 1) {
      this.showCaption(str.narration.hypostyleHall, 6800);
    } else {
      this.showCaption(str.narration.sanctumApproach, 6200);
    }
    this.requestPointerLock();
    this.emitHud();
  }

  public pauseGame(): void {
    if (this.mode !== 'play') return;
    this.mode = 'paused';
    this.pausedFromPlay = true;
    this.blocking = false;
    this.keys.clear();
    this.exitPointerLock();
    this.emitHud();
  }

  public resumeGame(): void {
    if (this.mode !== 'paused' || !this.pausedFromPlay) return;
    this.mode = 'play';
    this.requestPointerLock();
    this.emitHud();
  }

  // Mobile / Touch Controls API
  public setTouchJoystick(x: number, y: number): void {
    this.touchJoyX = x;
    this.touchJoyY = y;
  }

  public addTouchLook(dx: number, dy: number): void {
    if (this.mode !== 'play' || this.lockTarget) return;
    this.yaw -= dx * 0.0042;
    this.pitch = clamp(this.pitch - dy * 0.0036, -1.15, 1.15);
  }

  public toggleTouchSneak(): void {
    if (this.mode !== 'play') return;
    this.sneaking = !this.sneaking;
    this.emitHud();
  }

  public setTouchSprint(active: boolean): void {
    this.touchSprint = active;
  }

  public setTouchBlock(active: boolean): void {
    this.touchBlocking = active;
    if (this.mode === 'play') {
      this.blocking = active;
      this.emitHud();
    }
  }

  public triggerSwordAttack(): void {
    if (this.mode !== 'play') return;
    this.performSwordStrike();
  }

  public triggerBowShot(): void {
    if (this.mode !== 'play') return;
    this.performBowShot();
  }

  public triggerSpearThrow(): void {
    if (this.mode !== 'play') return;
    this.performSpearThrow();
  }

  public triggerExtinguishNearestTorch(): void {
    if (this.mode !== 'play') return;
    const nearest = this.findNearestLitTorch(3.9);
    if (nearest) {
      this.extinguishTorch(nearest);
    }
  }

  public toggleTargetLock(): void {
    if (this.mode !== 'play') return;
    if (this.lockTarget) {
      this.clearTargetLock(true);
      return;
    }

    const str = SIKAYAUVATIS_STRINGS[this.language];
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);

    // Priority 1: Lock onto visible Boss Gaumata or closest guard in front of Darius
    let bestTarget: LockTarget | null = null;
    let bestScore = Infinity;

    if (this.boss.alive && this.boss.active && !this.boss.smokeHidden) {
      const dx = this.boss.x - this.px;
      const dz = this.boss.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.5 && dist < 28) {
        const dot = (dx * fwdX + dz * fwdZ) / dist;
        if (dot > 0.42) {
          bestScore = dist * (1.28 - dot);
          bestTarget = { kind: 'boss' };
        }
      }
    }

    for (const g of this.guards) {
      if (!g.alive) continue;
      const dx = g.x - this.px;
      const dz = g.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.5 || dist > 26) continue;
      const dot = (dx * fwdX + dz * fwdZ) / dist;
      if (dot < 0.48) continue;
      const score = dist * (1.28 - dot) + (g.elevated ? 4.0 : 0);
      if (score < bestScore) {
        bestScore = score;
        bestTarget = { kind: 'guard', guard: g };
      }
    }

    // Priority 2: Lock onto the focal ground/world point aimed at by the player
    if (!bestTarget) {
      this.camera.getWorldDirection(this._tmpDir);
      let dist = 7.2;
      if (this._tmpDir.y < -0.06) {
        dist = clamp(-this.py / this._tmpDir.y, 2.5, 16);
      }
      const rawX = this.px + this._tmpDir.x * dist;
      const rawZ = clamp(this.pz + this._tmpDir.z * dist, -402, 4);
      const bound = getFortressCorridorBound(rawZ) - 0.85;
      bestTarget = {
        kind: 'point',
        x: clamp(rawX, -bound, bound),
        y: 1.08,
        z: rawZ,
      };
    }

    this.lockTarget = bestTarget;
    this.showCallout(str.callouts.targetLocked);
    this.emitHud();
  }

  private clearTargetLock(announce = false): void {
    const hadLock = this.lockTarget !== null;
    this.lockTarget = null;
    this.lockGroundRing.visible = false;
    this.lockCenterMarker.visible = false;
    if (hadLock && announce) {
      this.showCallout(SIKAYAUVATIS_STRINGS[this.language].callouts.targetUnlocked);
    }
    if (hadLock) {
      this.emitHud();
    }
  }

  private getLockFocusPosition(): {
    x: number;
    y: number;
    z: number;
    floorY: number;
    radiusScale: number;
    minDist: number;
  } | null {
    if (!this.lockTarget) return null;

    if (this.lockTarget.kind === 'boss') {
      if (!this.boss.alive || !this.boss.active || this.boss.smokeHidden) {
        this.clearTargetLock(false);
        return null;
      }
      const dist = Math.hypot(this.boss.x - this.px, this.boss.z - this.pz);
      if (dist > 34) {
        this.clearTargetLock(false);
        return null;
      }
      return {
        x: this.boss.x,
        y: 1.58,
        z: this.boss.z,
        floorY: 0,
        radiusScale: 1.48,
        minDist: 2.65,
      };
    }

    if (this.lockTarget.kind === 'guard') {
      const g = this.lockTarget.guard;
      if (!g.alive) {
        this.clearTargetLock(false);
        return null;
      }
      const dist = Math.hypot(g.x - this.px, g.z - this.pz);
      if (dist > 32) {
        this.clearTargetLock(false);
        return null;
      }
      return {
        x: g.x,
        y: g.y + 1.28,
        z: g.z,
        floorY: g.y,
        radiusScale: 1.0,
        minDist: g.elevated ? 1.8 : 2.05,
      };
    }

    const p = this.lockTarget;
    const dist = Math.hypot(p.x - this.px, p.z - this.pz);
    if (dist > 30) {
      this.clearTargetLock(false);
      return null;
    }
    return {
      x: p.x,
      y: p.y,
      z: p.z,
      floorY: 0,
      radiusScale: 0.92,
      minDist: 1.45,
    };
  }

  private resetAtmosphereNight(): void {
    this.scene.background = new THREE.Color(0x090e1d);
    this.scene.fog = new THREE.FogExp2(0x090e1d, 0.012);
    this.scene.environmentIntensity = 0.34;
    this.hemiLight.color.setHex(0x6d89c4);
    this.hemiLight.groundColor.setHex(0x1e1814);
    this.hemiLight.intensity = 0.44;
    this.moonLight.color.setHex(0xbad0ff);
    this.moonLight.intensity = 0.58;
    this.moonLight.position.set(-48, 86, -120);
  }

  private resetTorches(): void {
    this.torchesExtinguished = 0;
    for (const t of this.world.torches) {
      t.lit = true;
      t.lightLevel = 1;
      t.flame.visible = true;
      t.glow.visible = true;
    }
  }

  private clearEntities(): void {
    for (const n of this.nobles) this.scene.remove(n.rig.root);
    this.nobles = [];
    for (const g of this.guards) this.scene.remove(g.rig.root);
    this.guards = [];
    if (this.boss?.rig) this.scene.remove(this.boss.rig.root);
    for (const p of this.playerProjectiles) this.scene.remove(p.mesh);
    this.playerProjectiles = [];
    for (const p of this.enemyProjectiles) this.scene.remove(p.mesh);
    this.enemyProjectiles = [];
    for (const d of this.bloodDecals) d.visible = false;
    this.bloodDecalIdx = 0;
    for (const p of this.particlePool) {
      p.life = 0;
      p.mesh.visible = false;
    }
    this.lockTarget = null;
    this.lockGroundRing.visible = false;
    this.lockCenterMarker.visible = false;
  }

  private spawnNobles(): void {
    const offsets: Array<[number, number]> = [
      [-2.3, 2.2],
      [2.3, 2.2],
      [-3.8, 4.0],
      [3.8, 4.0],
      [-1.8, 5.2],
      [1.8, 5.2],
    ];
    for (const slot of this.aliveNobleSlots) {
      const rig = createPersianNoble(this.pal, this.textures, slot === 0);
      const [ox, oz] = offsets[slot] ?? [0, 3];
      const nx = clamp(this.px + ox, -getFortressCorridorBound(this.pz + oz) + 1, getFortressCorridorBound(this.pz + oz) - 1);
      const nz = this.pz + oz;
      rig.root.position.set(nx, 0, nz);
      this.scene.add(rig.root);
      this.nobles.push({
        slot,
        nameIndex: slot,
        rig,
        x: nx,
        z: nz,
        yaw: Math.PI,
        hp: 46,
        maxHp: 46,
        alive: true,
        atkCd: 0.7 + slot * 0.18,
        swingT: 0,
        hitT: 0,
        walkPhase: slot * 1.1,
      });
    }
  }

  private spawnGuards(cpIdx: number): void {
    const addGuard = (
      role: UsurperRole,
      x: number,
      y: number,
      z: number,
      endX: number,
      endZ: number,
      elevated = false,
    ): void => {
      const rig = createGaumataGuard(role, this.pal);
      rig.root.position.set(x, y, z);
      this.scene.add(rig.root);
      const maxHp = role === 'archer' ? 3 : role === 'spearman' ? 5 : 6;
      this.guards.push({
        rig,
        role,
        x,
        y,
        z,
        yaw: 0,
        hp: maxHp,
        maxHp,
        alive: true,
        elevated,
        patrolStart: new THREE.Vector2(x, z),
        patrolEnd: new THREE.Vector2(endX, endZ),
        patrolDir: 1,
        alert: 0,
        state: 'patrol',
        atkCd: 0.9 + Math.random() * 0.9,
        swingT: 0,
        hitT: 0,
        deadT: 0,
        walkPhase: Math.random() * TAU,
        bleedTimer: 0,
        bleedTick: 0,
        woundCount: 0,
      });
    };

    // Act I: Zagros Mountain Pass & Outer Gatehouse (skip if starting at cp >= 1)
    if (cpIdx < 1) {
      addGuard('melee', -3.6, 0, -24, 3.6, -24);
      addGuard('spearman', 4.4, 0, -46, -4.2, -52);
      addGuard('melee', -4.2, 0, -68, 4.2, -68);
      addGuard('spearman', 0, 0, -88, 4.5, -96);
      addGuard('melee', -3.2, 0, -108, 3.2, -108);
      // Elevated Gatehouse Battlement Archers (y = 6.2) positioned symmetrically & cleanly shootable from front!
      addGuard('archer', -8.6, 6.2, -116.8, -8.6, -116.8, true);
      addGuard('archer', 8.6, 6.2, -116.8, 8.6, -116.8, true);
    }

    // Act II: Hypostyle Hall of the Twin Bulls (skip if starting at cp >= 2)
    if (cpIdx < 2) {
      addGuard('melee', -4.8, 0, -158, 4.8, -162);
      addGuard('spearman', 5.2, 0, -176, -3.5, -184);
      addGuard('melee', -5.4, 0, -198, 5.4, -198);
      addGuard('spearman', 0, 0, -218, 4.6, -228);
      addGuard('melee', -4.2, 0, -242, 4.2, -246);
      addGuard('spearman', 4.4, 0, -264, -4.4, -264);
      // Elevated Hypostyle Gallery Archers (y = 5.4) on left & right stone balconies!
      addGuard('archer', -13.2, 5.4, -172, -13.2, -172, true);
      addGuard('archer', 13.2, 5.4, -206, 13.2, -206, true);
      addGuard('archer', -13.2, 5.4, -240, -13.2, -240, true);
    }
  }

  private spawnBoss(): void {
    const rig = createBossGaumata(this.pal, this.textures);
    rig.root.position.set(0, 0, -372);
    this.scene.add(rig.root);
    this.boss = {
      rig,
      x: 0,
      z: -372,
      yaw: 0,
      hp: 40,
      maxHp: 40,
      alive: true,
      active: false,
      phase: 1,
      smokeHidden: false,
      smokeTimer: 0,
      smokeCooldown: 4.5,
      state: 'idle',
      attackKind: 'slash',
      stateTimer: 0,
      atkCd: 1.6,
      hitT: 0,
      deadT: 0,
      walkPhase: 0,
      reinforcementsSpawned: false,
      phase3Announced: false,
      bleedTimer: 0,
      bleedTick: 0,
      woundCount: 0,
    };
  }

  private findNearestLitTorch(maxDist: number): FortressTorch | null {
    let best: FortressTorch | null = null;
    let bestSq = maxDist * maxDist;
    for (const t of this.world.torches) {
      if (!t.lit) continue;
      const dx = t.pos.x - this.px;
      const dz = t.pos.z - this.pz;
      const dSq = dx * dx + dz * dz;
      if (dSq < bestSq) {
        bestSq = dSq;
        best = t;
      }
    }
    return best;
  }

  private extinguishTorch(t: FortressTorch): void {
    if (!t.lit) return;
    t.lit = false;
    t.flame.visible = false;
    t.glow.visible = false;
    this.torchesExtinguished++;
    this.audio.playTorchExtinguish();
    this.spawnBurst(t.pos.x, t.pos.y, t.pos.z, 12, 0x7b728c, 2.2, true);
    this.showCallout(SIKAYAUVATIS_STRINGS[this.language].callouts.torchDoused);
    this.emitHud();
  }

  private computePlayerInShadow(): boolean {
    for (const t of this.world.torches) {
      if (!t.lit) continue;
      const dx = t.pos.x - this.px;
      const dz = t.pos.z - this.pz;
      if (dx * dx + dz * dz < 8.6 * 8.6) {
        return false;
      }
    }
    return true;
  }

  private performSwordStrike(): void {
    if (this.swingTimer > 0.08 || this.blocking) return;
    this.swingTimer = 0.36;
    this.swingCombo = (this.swingCombo + 1) % 3;
    this.audio.playSwordSwing(this.swingCombo);

    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    let hitAny = false;

    // Check ground & reachable guards
    for (const g of this.guards) {
      if (!g.alive || g.y > 2.2) continue;
      const dx = g.x - this.px;
      const dz = g.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist > 3.5) continue;
      const dot = (dx * fwdX + dz * fwdZ) / Math.max(0.001, dist);
      if (dot < 0.34) continue;

      // Silent backstab takedown when sneaking or in shadow against unalerted enemy!
      const isStealth = g.state === 'patrol' && (this.sneaking || this.inShadow);
      if (isStealth) {
        g.hp = 0;
        this.stealthKills++;
        this.audio.playStealthKill();
        this.setHitMarker('stealth');
        this.showCallout(SIKAYAUVATIS_STRINGS[this.language].callouts.stealthKill);
      } else {
        g.hp -= 2.2;
        g.alert = 1;
        g.state = 'chase';
        this.audio.playFleshHit(false);
        this.setHitMarker('hit');
      }
      g.hitT = 0.22;
      g.bleedTimer = Math.max(g.bleedTimer, 2.2);
      if (g.woundCount < 3) {
        this.addWoundToRig(g.rig, g.woundCount++, false, isStealth);
      }
      this.spawnBloodSpray(g.x, g.y + 1.32, g.z, fwdX, fwdZ, isStealth ? 16 : 12);
      if (g.hp <= 0) this.killGuard(g, isStealth);
      hitAny = true;
    }

    // Check Boss Gaumata (only when not vanished in smoke!)
    if (this.boss.alive && this.boss.active && !this.boss.smokeHidden) {
      const dx = this.boss.x - this.px;
      const dz = this.boss.z - this.pz;
      const dist = Math.hypot(dx, dz);
      const dot = (dx * fwdX + dz * fwdZ) / Math.max(0.001, dist);
      if (dist <= 4.1 && dot >= 0.32) {
        this.damageBoss(2.2, false, fwdX, fwdZ);
        hitAny = true;
      }
    }

    if (hitAny) {
      this.triggerShake(0.08, 0.045);
    }
  }

  private performBowShot(): void {
    if (this.bowCooldown > 0 || this.arrows <= 0) return;
    this.arrows--;
    this.bowCooldown = 0.48;
    this.bowAnimTimer = 0.36;
    this.audio.playBowShoot();

    this.camera.getWorldDirection(this._tmpDir);
    const mesh = createArrowMesh(this.pal, false);
    const start = new THREE.Vector3(
      this.px + this._tmpDir.x * 0.8,
      this.py - 0.1 + this._tmpDir.y * 0.8,
      this.pz + this._tmpDir.z * 0.8,
    );
    mesh.position.copy(start);
    const vel = this._tmpDir.clone().multiplyScalar(54);
    vel.y += 1.4;
    mesh.lookAt(start.x + vel.x, start.y + vel.y, start.z + vel.z);
    this.scene.add(mesh);

    this.playerProjectiles.push({
      kind: 'arrow',
      mesh,
      pos: start,
      vel,
      stuck: false,
      life: 6.5,
    });
    this.emitHud();
  }

  private performSpearThrow(): void {
    if (this.spearCooldown > 0 || this.spears <= 0) return;
    this.spears--;
    this.spearCooldown = 0.65;
    this.swingTimer = 0.25;
    this.audio.playSpearThrow();

    this.camera.getWorldDirection(this._tmpDir);
    const mesh = createSpearMesh(this.pal, false);
    const start = new THREE.Vector3(
      this.px + this._tmpDir.x * 0.9,
      this.py - 0.08 + this._tmpDir.y * 0.9,
      this.pz + this._tmpDir.z * 0.9,
    );
    mesh.position.copy(start);
    const vel = this._tmpDir.clone().multiplyScalar(36);
    vel.y += 2.2;
    mesh.lookAt(start.x + vel.x, start.y + vel.y, start.z + vel.z);
    this.scene.add(mesh);

    this.playerProjectiles.push({
      kind: 'spear',
      mesh,
      pos: start,
      vel,
      stuck: false,
      life: 16,
    });
    this.emitHud();
  }

  private killGuard(g: GuardEntity, isStealth = false): void {
    g.alive = false;
    g.state = 'dead';
    g.deadT = 0;
    g.bleedTimer = Math.max(g.bleedTimer, 1.6);
    this.kills++;
    if (g.rig.hpBarBg) g.rig.hpBarBg.visible = false;
    this.stampBloodPool(g.x, g.z, g.y, isStealth ? 0.82 : 0.78);
    // Only archers drop 1 recoverable arrow (no free arrows from ground guards)
    if (g.role === 'archer' && this.arrows < this.maxArrows) {
      this.arrows = Math.min(this.maxArrows, this.arrows + 1);
    }
    if (g.role === 'archer') {
      this.showCallout(SIKAYAUVATIS_STRINGS[this.language].callouts.arrowKill);
    }
    this.emitHud();
  }

  private damageBoss(amount: number, crit: boolean, hitDirX = 0, hitDirZ = -1): void {
    if (!this.boss.alive || this.boss.smokeHidden) return;
    this.boss.hp = Math.max(0, this.boss.hp - amount);
    this.boss.hitT = 0.22;
    this.boss.bleedTimer = Math.max(this.boss.bleedTimer, crit ? 2.8 : 2.0);
    if (amount >= 1.0) {
      if (this.boss.woundCount < 3) {
        this.addWoundToRig(this.boss.rig, this.boss.woundCount++, true, false);
      }
      this.audio.playFleshHit(crit);
      this.setHitMarker(crit ? 'crit' : 'hit');
      this.spawnBloodSpray(this.boss.x, crit ? 2.05 : 1.62, this.boss.z, hitDirX, hitDirZ, crit ? 18 : 13);
    } else {
      this.spawnBloodSpray(this.boss.x, 1.55, this.boss.z, hitDirX, hitDirZ, 5);
    }

    const ratio = this.boss.hp / this.boss.maxHp;
    const str = SIKAYAUVATIS_STRINGS[this.language];

    // Phase 2 transition (65% HP): Smoke vanish + reinforcements!
    if (ratio <= 0.65 && this.boss.phase < 2) {
      this.boss.phase = 2;
      this.showCaption(str.narration.gaumataPhase2, 5800);
      this.triggerGaumataSmokeVanish();
      if (!this.boss.reinforcementsSpawned) {
        this.boss.reinforcementsSpawned = true;
        this.spawnBossReinforcements();
      }
    }

    // Phase 3 transition (30% HP): Rapid smoke ambushes + Flame Nova!
    if (ratio <= 0.3 && this.boss.phase < 3) {
      this.boss.phase = 3;
      if (!this.boss.phase3Announced) {
        this.boss.phase3Announced = true;
        this.showCaption(str.narration.gaumataPhase3, 5600);
      }
      this.triggerGaumataSmokeVanish();
    }

    if (this.boss.hp <= 0) {
      this.defeatGaumata();
    }
    this.emitHud();
  }

  private spawnBossReinforcements(): void {
    const spawns: Array<[UsurperRole, number, number]> = [
      ['melee', -10.5, -334],
      ['spearman', 10.5, -334],
    ];
    for (const [role, x, z] of spawns) {
      const rig = createGaumataGuard(role, this.pal);
      rig.root.position.set(x, 0, z);
      this.scene.add(rig.root);
      this.spawnBurst(x, 1.4, z, 14, 0x6c4d8c, 3.2, true);
      this.guards.push({
        rig,
        role,
        x,
        y: 0,
        z,
        yaw: 0,
        hp: 4,
        maxHp: 4,
        alive: true,
        elevated: false,
        patrolStart: new THREE.Vector2(x, z),
        patrolEnd: new THREE.Vector2(x, z),
        patrolDir: 1,
        alert: 1,
        state: 'chase',
        atkCd: 0.9,
        swingT: 0,
        hitT: 0,
        deadT: 0,
        walkPhase: 0,
        bleedTimer: 0,
        bleedTick: 0,
        woundCount: 0,
      });
    }
  }

  private triggerGaumataSmokeVanish(): void {
    this.boss.smokeHidden = true;
    this.boss.state = 'vanished';
    this.boss.smokeTimer = this.boss.phase === 3 ? 1.15 : 1.45;
    this.boss.smokeCooldown = this.boss.phase === 3 ? 6.5 : 9.2;
    this.boss.rig.root.visible = false;
    this.bossTelegraph = SIKAYAUVATIS_STRINGS[this.language].bossSmokeText;
    this.audio.playSmokeVanish();
    this.spawnBurst(this.boss.x, 1.4, this.boss.z, 22, 0x624f78, 3.8, true);
    this.showCallout(SIKAYAUVATIS_STRINGS[this.language].callouts.smokeVanish);
  }

  private defeatGaumata(): void {
    this.boss.alive = false;
    this.boss.smokeHidden = false;
    this.boss.rig.root.visible = true;
    this.boss.state = 'dead';
    this.boss.deadT = 0;
    this.boss.bleedTimer = 2.4;
    this.bossTelegraph = '';
    this.clearTargetLock(false);
    this.stampBloodPool(this.boss.x, this.boss.z, 0, 1.05);
    // Clear remaining enemy projectiles & surviving guards in sanctum
    for (const ep of this.enemyProjectiles) this.scene.remove(ep.mesh);
    this.enemyProjectiles = [];
    for (const g of this.guards) {
      if (g.alive) this.killGuard(g);
    }

    this.mode = 'kill';
    this.killSlowTimer = 2.6;
    this.hitFlash = 0.85;
    this.hitFlashGold = true;
    this.audio.playChainsShatter();
    this.showCaption(SIKAYAUVATIS_STRINGS[this.language].narration.gaumataFalls, 3200);
    this.emitHud();
  }

  private startBehistunEnding(): void {
    this.mode = 'end';
    this.endTime = 0;
    this.endCaptionIdx = 0;
    this.weaponRoot.visible = false;
    this.exitPointerLock();

    // Show authentic Persian Derafsh Shahbaz standards in the Sanctum
    this.world.victoryStandards.forEach((s) => {
      s.root.visible = true;
    });

    // Position surviving Persian nobles alongside Darius on the Mount Behistun Dawn plateau!
    const behOffsets: Array<[number, number]> = [
      [-3.2, -340.5],
      [3.2, -340.5],
      [-5.6, -338.8],
      [5.6, -338.8],
      [-2.1, -337.8],
      [2.1, -337.8],
    ];
    this.nobles.forEach((n, idx) => {
      if (!n.alive) return;
      const [ox, oz] = behOffsets[idx] ?? [0, -338];
      n.rig.root.position.set(-220 + ox, 0.06, oz);
      n.rig.root.rotation.y = 0;
      if (n.rig.hpBarBg) n.rig.hpBarBg.visible = false;
    });

    this.emitHud();
  }

  private damagePlayer(amount: number, fromX: number, fromZ: number, unblockable = false): void {
    if (this.mode !== 'play') return;

    // Check active First-Person Achaemenid Shield Block!
    if (this.blocking && !unblockable && this.stamina >= 8) {
      const fwdX = -Math.sin(this.yaw);
      const fwdZ = -Math.cos(this.yaw);
      const dx = fromX - this.px;
      const dz = fromZ - this.pz;
      const dist = Math.max(0.01, Math.hypot(dx, dz));
      const dot = (dx * fwdX + dz * fwdZ) / dist;
      // Generous 140-degree front shield arc!
      if (dot > 0.22) {
        this.stamina = Math.max(0, this.stamina - 14);
        this.audio.playShieldBlock();
        this.setHitMarker('blocked');
        this.triggerShake(0.12, 0.04);
        this.showCallout(SIKAYAUVATIS_STRINGS[this.language].callouts.shieldBlocked);
        this.emitHud();
        return;
      }
    }

    this.hp = Math.max(0, this.hp - amount);
    this.hitFlash = 0.72;
    this.hitFlashGold = false;
    this.triggerShake(0.18, 0.09);
    this.audio.playPlayerHurt();

    if (this.hp <= 0) {
      this.mode = 'dead';
      this.blocking = false;
      this.clearTargetLock(false);
      this.weaponRoot.visible = false;
      this.exitPointerLock();
    }
    this.emitHud();
  }

  private spawnEnemyProjectile(
    kind: 'spear' | 'arrow' | 'fireball',
    origin: THREE.Vector3,
    target: THREE.Vector3,
    speed: number,
    damage: number,
    spreadYaw = 0,
  ): void {
    const mesh =
      kind === 'fireball'
        ? createFireballMesh(this.pal, this.textures)
        : kind === 'spear'
          ? createSpearMesh(this.pal, true)
          : createArrowMesh(this.pal, true);
    mesh.position.copy(origin);
    const dir = this._tmpV1.copy(target).sub(origin).normalize();
    if (spreadYaw !== 0) {
      const c = Math.cos(spreadYaw);
      const s = Math.sin(spreadYaw);
      const nx = dir.x * c - dir.z * s;
      const nz = dir.x * s + dir.z * c;
      dir.x = nx;
      dir.z = nz;
      dir.normalize();
    }
    const vel = dir.clone().multiplyScalar(speed);
    if (kind !== 'fireball') {
      const dist = origin.distanceTo(target);
      vel.y += dist * 0.085;
    }
    mesh.lookAt(origin.x + vel.x, origin.y + vel.y, origin.z + vel.z);
    this.scene.add(mesh);

    this.enemyProjectiles.push({
      kind,
      mesh,
      pos: origin.clone(),
      vel,
      damage,
      life: 5.5,
    });
  }

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    count: number,
    colorHex: number,
    speed: number,
    isSmoke = false,
  ): void {
    let spawned = 0;
    for (const p of this.particlePool) {
      if (p.life > 0) continue;
      p.mesh.position.set(x + (Math.random() - 0.5) * 0.5, y + (Math.random() - 0.5) * 0.4, z + (Math.random() - 0.5) * 0.5);
      const a = Math.random() * TAU;
      const sp = speed * (0.4 + Math.random() * 0.7);
      p.vel.set(Math.cos(a) * sp, isSmoke ? 1.4 + Math.random() * 1.8 : 1.5 + Math.random() * 3.5, Math.sin(a) * sp);
      p.life = isSmoke ? 0.85 + Math.random() * 0.45 : 0.35 + Math.random() * 0.25;
      p.maxLife = p.life;
      p.gravity = isSmoke ? -0.9 : 9.8;
      p.growRate = isSmoke ? 3.2 : 0;
      p.mesh.scale.setScalar(isSmoke ? 2.4 : 1.0);
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.color.setHex(colorHex);
      mat.opacity = isSmoke ? 0.65 : 0.95;
      p.mesh.visible = true;
      spawned++;
      if (spawned >= count) break;
    }
  }

  private spawnBloodSpray(x: number, y: number, z: number, dirX: number, dirZ: number, count: number): void {
    const dirLen = Math.hypot(dirX, dirZ);
    const nx = dirLen > 0.001 ? dirX / dirLen : 0;
    const nz = dirLen > 0.001 ? dirZ / dirLen : -1;
    const shades = [0xc41414, 0x96090c, 0x620406];
    let spawned = 0;
    for (const p of this.particlePool) {
      if (p.life > 0) continue;
      p.mesh.position.set(
        x + (Math.random() - 0.5) * 0.24,
        y + (Math.random() - 0.5) * 0.24,
        z + (Math.random() - 0.5) * 0.24,
      );
      const spread = (Math.random() - 0.5) * 1.45;
      const cs = Math.cos(spread);
      const sn = Math.sin(spread);
      const vx = nx * cs - nz * sn;
      const vz = nx * sn + nz * cs;
      const sp = 1.8 + Math.random() * 3.4;
      p.vel.set(vx * sp, 1.1 + Math.random() * 2.5, vz * sp);
      p.life = 0.28 + Math.random() * 0.24;
      p.maxLife = p.life;
      p.gravity = 11.4;
      p.growRate = 0;
      p.mesh.scale.setScalar(0.5 + Math.random() * 0.34);
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.color.setHex(shades[spawned % shades.length]);
      mat.opacity = 0.94;
      p.mesh.visible = true;
      spawned++;
      if (spawned >= count) break;
    }
  }

  private spawnBleedDrops(x: number, y: number, z: number, count = 2): void {
    const shades = [0x9e0b0e, 0x680507];
    let spawned = 0;
    for (const p of this.particlePool) {
      if (p.life > 0) continue;
      p.mesh.position.set(x + (Math.random() - 0.5) * 0.26, y, z + (Math.random() - 0.5) * 0.26);
      p.vel.set((Math.random() - 0.5) * 0.75, 0.35 + Math.random() * 0.65, (Math.random() - 0.5) * 0.75);
      p.life = 0.34 + Math.random() * 0.16;
      p.maxLife = p.life;
      p.gravity = 10.6;
      p.growRate = 0;
      p.mesh.scale.setScalar(0.42 + Math.random() * 0.2);
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.color.setHex(shades[spawned % shades.length]);
      mat.opacity = 0.88;
      p.mesh.visible = true;
      spawned++;
      if (spawned >= count) break;
    }
  }

  private addWoundToRig(rig: ArticulatedUnitRig, slot: number, isBoss: boolean, fromBehind: boolean): void {
    const wound = new THREE.Mesh(this.woundGeo, this.woundMat);
    const s = isBoss ? 1.32 : 1.0;
    wound.scale.set(s, s, 1);
    if (isBoss) {
      wound.position.set((slot - 1) * 0.11, 1.56 + (slot % 3) * 0.16, fromBehind ? -0.33 : 0.275);
    } else {
      wound.position.set((slot - 1) * 0.08, 1.24 + (slot % 3) * 0.13, fromBehind ? -0.205 : 0.205);
    }
    wound.rotation.z = (slot % 2 === 0 ? 1 : -1) * (0.34 + slot * 0.14);
    rig.body.add(wound);
  }

  private stampBloodPool(x: number, z: number, floorY = 0, scale = 0.85): void {
    const m = this.bloodDecals[this.bloodDecalIdx];
    this.bloodDecalIdx = (this.bloodDecalIdx + 1) % this.bloodDecals.length;
    m.position.set(x + (Math.random() - 0.5) * 0.18, floorY + 0.028, z + (Math.random() - 0.5) * 0.18);
    m.rotation.z = Math.random() * TAU;
    const jitter = 0.88 + Math.random() * 0.26;
    m.scale.setScalar(scale * jitter);
    m.visible = true;
  }

  private showCaption(text: string, ms: number): void {
    this.caption = text;
    this.captionTimer = ms / 1000;
  }

  private showCallout(text: string): void {
    this.callout = text;
    this.calloutTimer = 1.65;
  }

  private setHitMarker(t: HitMarkerType): void {
    this.hitMarker = t;
    this.hitMarkerTimer = 0.26;
  }

  private triggerShake(duration: number, amp: number): void {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeAmp = Math.max(this.shakeAmp, amp);
  }

  // =========================================================================
  // MAIN ANIMATION LOOP
  // =========================================================================
  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const pacing = this.isSoftwareGl ? Math.min(2.6, Math.max(1.0, this.lastDrawMs / 10)) : 1.0;
    const dt = rawDt * pacing;
    this.elapsed += dt;

    if (this.mode === 'title') {
      this.updateTitleCamera();
    } else if (this.mode === 'intro') {
      this.updateIntroCinematic(dt);
    } else if (this.mode === 'play') {
      this.updateGameplay(dt);
    } else if (this.mode === 'kill') {
      this.updateKillSlowMo(dt);
    } else if (this.mode === 'end') {
      this.updateBehistunEnding(dt);
    }

    this.updateAmbientEffects(dt);
    const dawnAmt =
      this.mode === 'end'
        ? clamp((this.endTime - 7.2) / 20, 0, 1)
        : this.mode === 'intro'
          ? 0.45
          : 0;
    this.audio.updateAmbience(
      rawDt,
      dawnAmt,
      this.mode === 'play' && (this.alerted || Boolean(this.boss?.active && this.boss?.alive)),
      this.mode === 'end' || this.mode === 'intro',
    );

    const t0 = performance.now();
    this.renderer.render(this.scene, this.camera);
    this.lastDrawMs = performance.now() - t0;

    this.hudEmitAcc += rawDt;
    if (this.hudEmitAcc >= 0.08) {
      this.hudEmitAcc = 0;
      this.emitHud();
    }
  };

  private updateTitleCamera(): void {
    const t = this.elapsed * 0.24;
    this.camera.position.set(Math.sin(t) * 14, 11.5 + Math.sin(t * 0.7) * 1.4, -76 + Math.cos(t) * 18);
    this.camera.lookAt(0, 7.2, -124);
  }

  private updateIntroCinematic(dt: number): void {
    this.introTime += dt;
    const caps = SIKAYAUVATIS_STRINGS[this.language].introCaptions;
    while (this.introCaptionIdx < caps.length && this.introTime >= caps[this.introCaptionIdx][0]) {
      this.showCaption(caps[this.introCaptionIdx][1], caps[this.introCaptionIdx][2]);
      this.introCaptionIdx++;
    }

    // Sweeping golden-twilight orbit around the 3D Tomb of Cyrus at Pasargadae (220, 0, 0)
    const prog = clamp(this.introTime / 27.5, 0, 1);
    const angle = -0.7 + prog * 1.55;
    const radius = 25 - prog * 5.5;
    const camY = 5.4 + Math.sin(prog * Math.PI) * 5.2;
    this.camera.position.set(220 + Math.sin(angle) * radius, camY, Math.cos(angle) * radius);
    this.camera.lookAt(220, 4.6, 0);

    if (this.introTime >= 27.5) {
      this.beginGameplayAtCheckpoint(0);
    }
  }

  private updateGameplay(dt: number): void {
    // 1. Player movement & stamina
    let moveF = 0;
    let moveR = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveF += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveF -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveR += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveR -= 1;
    if (Math.abs(this.touchJoyX) > 0.08 || Math.abs(this.touchJoyY) > 0.08) {
      moveR += this.touchJoyX;
      moveF -= this.touchJoyY;
    }

    const preFocus = this.getLockFocusPosition();
    const len = Math.hypot(moveF, moveR);
    const wantSprint =
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchSprint) &&
      (preFocus ? len > 0.1 : moveF > 0.1) &&
      !this.blocking;
    this.sprinting = wantSprint && this.stamina > 6 && !this.sneaking;
    if (this.sprinting) {
      this.stamina = Math.max(0, this.stamina - 24 * dt);
    } else if (!this.blocking) {
      this.stamina = Math.min(this.maxStamina, this.stamina + 16 * dt);
    } else {
      this.stamina = Math.min(this.maxStamina, this.stamina + 5 * dt);
    }

    const speed = this.blocking ? 4.1 : this.sneaking ? 4.3 : this.sprinting ? 10.6 : 7.0;
    if (len > 0.01) {
      moveF /= len;
      moveR /= len;
      if (preFocus) {
        // Wolf-Circling (Orbital Circle-Strafing): maintain true circular arc around locked focal point
        const rx = this.px - preFocus.x;
        const rz = this.pz - preFocus.z;
        const curR = Math.max(0.45, Math.hypot(rx, rz));
        const theta = Math.atan2(rx, rz);
        const orbitSpeed = speed * 1.05;
        const nextTheta = theta + (moveR * orbitSpeed * dt) / Math.max(1.4, curR);
        const nextR = clamp(curR - moveF * speed * 0.94 * dt, preFocus.minDist, 26);
        const nx = preFocus.x + Math.sin(nextTheta) * nextR;
        const nz = preFocus.z + Math.cos(nextTheta) * nextR;
        this.movePlayerWithCollision(nx, nz);
      } else {
        const fwdX = -Math.sin(this.yaw);
        const fwdZ = -Math.cos(this.yaw);
        const rightX = Math.cos(this.yaw);
        const rightZ = -Math.sin(this.yaw);
        const nx = this.px + (fwdX * moveF + rightX * moveR) * speed * dt;
        const nz = this.pz + (fwdZ * moveF + rightZ * moveR) * speed * dt;
        this.movePlayerWithCollision(nx, nz);
      }

      this.walkBob += dt * (this.sprinting ? 13.5 : this.sneaking ? 6.5 : 9.5);
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = this.sprinting ? 0.31 : this.sneaking ? 0.56 : 0.44;
        this.audio.playStep(false, this.sprinting, this.sneaking);
      }
    }

    // Smooth crouch camera eye height
    const targetPy = this.sneaking ? 1.18 : 1.75;
    this.py += (targetPy - this.py) * Math.min(1, dt * 10);

    // Shadow & nearby extinguishable torch state
    this.inShadow = this.computePlayerInShadow();
    this.canExtinguishTorch = this.findNearestLitTorch(3.9) !== null;

    // 2. Checkpoints & Act narration triggers
    const str = SIKAYAUVATIS_STRINGS[this.language];
    if (!this.narratedGate && this.pz < -86) {
      this.narratedGate = true;
      this.showCaption(str.narration.gateArchers, 6200);
    }
    if (this.checkpointIndex < 1 && this.pz < -134) {
      this.checkpointIndex = 1;
      this.objectiveIndex = 1;
      this.hp = Math.min(this.maxHp, this.hp + 15);
      this.showCallout(str.callouts.checkpoint);
      if (!this.narratedHall) {
        this.narratedHall = true;
        this.showCaption(str.narration.hypostyleHall, 6400);
      }
    }
    if (!this.narratedSanctum && this.pz < -265) {
      this.narratedSanctum = true;
      this.showCaption(str.narration.sanctumApproach, 5400);
    }
    if (this.checkpointIndex < 2 && this.pz < -288) {
      this.checkpointIndex = 2;
      this.objectiveIndex = 2;
      this.hp = Math.min(this.maxHp, this.hp + 15);
      this.showCallout(str.callouts.checkpoint);
    }
    if (!this.boss.active && this.boss.alive && this.pz < -304) {
      this.boss.active = true;
      this.audio.playWarHorn(0.76);
      this.showCaption(str.narration.gaumataIntro, 6800);
    }

    // 3. Update entities & projectiles
    this.updateGuards(dt);
    this.updateNobles(dt);
    this.updateBoss(dt);
    this.updatePlayerProjectiles(dt);
    this.updateEnemyProjectiles(dt);

    // 4. First-person weapon animations & camera
    this.bowCooldown = Math.max(0, this.bowCooldown - dt);
    this.spearCooldown = Math.max(0, this.spearCooldown - dt);
    if (this.swingTimer > 0) this.swingTimer = Math.max(0, this.swingTimer - dt);
    if (this.bowAnimTimer > 0) this.bowAnimTimer = Math.max(0, this.bowAnimTimer - dt);

    const bobX = Math.cos(this.walkBob) * 0.025;
    const bobY = Math.abs(Math.sin(this.walkBob)) * 0.032;

    // Sword rig
    const swingP = this.swingTimer > 0 ? 1 - this.swingTimer / 0.36 : 0;
    const swingArc = Math.sin(swingP * Math.PI);
    const dir = this.swingCombo % 2 === 0 ? 1 : -1;
    this.swordRig.visible = this.bowAnimTimer <= 0;
    this.swordRig.position.set(0.5 - swingArc * 0.34 * dir + bobX, -0.44 + swingArc * 0.14 - bobY, -0.68 - swingArc * 0.24);
    this.swordRig.rotation.set(-0.28 - swingArc * 0.95, -0.22 + swingArc * 0.85 * dir, 0.16 + swingArc * 0.72 * dir);

    // Shield rig smoothly raises on Hold RMB!
    const targetRaise = this.blocking ? 1 : 0;
    this.shieldRaiseAmt += (targetRaise - this.shieldRaiseAmt) * Math.min(1, dt * 14);
    this.shieldRig.visible = this.bowAnimTimer <= 0;
    this.shieldRig.position.set(
      THREE.MathUtils.lerp(-0.62, -0.24, this.shieldRaiseAmt) + bobX * 0.5,
      THREE.MathUtils.lerp(-0.56, -0.18, this.shieldRaiseAmt) - bobY * 0.5,
      THREE.MathUtils.lerp(-0.58, -0.46, this.shieldRaiseAmt),
    );
    this.shieldRig.rotation.set(
      THREE.MathUtils.lerp(0.15, 0.02, this.shieldRaiseAmt),
      THREE.MathUtils.lerp(0.52, 0.12, this.shieldRaiseAmt),
      THREE.MathUtils.lerp(-0.08, 0.0, this.shieldRaiseAmt),
    );

    // Bow rig pops up smoothly on Q shot
    this.bowRig.visible = this.bowAnimTimer > 0;
    if (this.bowAnimTimer > 0) {
      const recoil = Math.sin((this.bowAnimTimer / 0.36) * Math.PI) * 0.1;
      this.bowRig.position.set(-0.18, -0.16, -0.52 + recoil);
    }

    // Smooth camera lock-on tracking & diegetic 3D focal visuals
    const postFocus = this.getLockFocusPosition();
    if (postFocus) {
      const dx = postFocus.x - this.px;
      const dz = postFocus.z - this.pz;
      const dy = postFocus.y - this.py;
      const horiz = Math.max(0.001, Math.hypot(dx, dz));
      const targetYaw = Math.atan2(-dx, -dz);
      const targetPitch = clamp(Math.atan2(dy, horiz), -0.95, 0.95);
      const dYaw = ((targetYaw - this.yaw + Math.PI * 3) % TAU) - Math.PI;
      const follow = 1 - Math.exp(-18 * dt);
      this.yaw += dYaw * follow;
      this.pitch += (targetPitch - this.pitch) * follow;

      const pulse = 1 + Math.sin(this.elapsed * 6.5) * 0.08;
      this.lockGroundRing.visible = true;
      this.lockGroundRing.position.set(postFocus.x, postFocus.floorY + 0.04, postFocus.z);
      this.lockGroundRing.rotation.z = this.elapsed * 1.4;
      this.lockGroundRing.scale.setScalar(postFocus.radiusScale * pulse);

      this.lockCenterMarker.visible = true;
      this.lockCenterMarker.position.set(postFocus.x, postFocus.y, postFocus.z);
      this.lockCenterMarker.lookAt(this.px, this.py, this.pz);
      this.lockCenterMarker.rotateZ(this.elapsed * 2.2);
      this.lockCenterMarker.scale.setScalar(pulse);
    } else {
      this.lockGroundRing.visible = false;
      this.lockCenterMarker.visible = false;
    }

    // Apply camera position + micro screen shake
    let sx = 0;
    let sy = 0;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      sx = (Math.random() - 0.5) * this.shakeAmp;
      sy = (Math.random() - 0.5) * this.shakeAmp;
    }
    this.camera.position.set(this.px + sx, this.py + bobY + sy, this.pz);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.playerLight.position.set(this.px, this.py + 0.5, this.pz);
  }

  private segmentIntersectsBox3(a: THREE.Vector3, b: THREE.Vector3, box: THREE.Box3): boolean {
    let tMin = 0;
    let tMax = 1;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dz = b.z - a.z;

    const axes: Array<[number, number, number, number]> = [
      [a.x, dx, box.min.x, box.max.x],
      [a.y, dy, box.min.y, box.max.y],
      [a.z, dz, box.min.z, box.max.z],
    ];
    for (const [o, d, bMin, bMax] of axes) {
      if (Math.abs(d) < 1e-6) {
        if (o < bMin || o > bMax) return false;
      } else {
        const inv = 1 / d;
        let t1 = (bMin - o) * inv;
        let t2 = (bMax - o) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) return false;
      }
    }
    return tMax >= 0 && tMin <= 1;
  }

  private isSegmentBlocked(a: THREE.Vector3, b: THREE.Vector3): boolean {
    for (const box of this.world.solidBoxes) {
      if (this.segmentIntersectsBox3(a, b, box)) return true;
    }
    const segDx = b.x - a.x;
    const segDz = b.z - a.z;
    const segLenSq = segDx * segDx + segDz * segDz;
    for (const o of this.world.obstacles) {
      const t =
        segLenSq > 1e-6
          ? clamp(((o.x - a.x) * segDx + (o.z - a.z) * segDz) / segLenSq, 0, 1)
          : 0;
      const cy = a.y + (b.y - a.y) * t;
      if (cy < 0 || cy > 13.5) continue;
      const cx = a.x + segDx * t - o.x;
      const cz = a.z + segDz * t - o.z;
      const r = o.r * 0.92;
      if (cx * cx + cz * cz < r * r) return true;
    }
    return false;
  }

  private movePlayerWithCollision(nx: number, nz: number): void {
    const zClamped = clamp(nz, -403, 5);
    const bound = getFortressCorridorBound(zClamped) - 0.85;
    let x = clamp(nx, -bound, bound);
    let z = zClamped;
    for (const o of this.world.obstacles) {
      const dx = x - o.x;
      const dz = z - o.z;
      const minR = o.r + 0.65;
      const dSq = dx * dx + dz * dz;
      if (dSq < minR * minR && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        x = o.x + (dx / d) * minR;
        z = o.z + (dz / d) * minR;
      }
    }
    // Solid body push-out against living ground guards, nobles, and Gaumata (cannot walk through soldiers!)
    for (const g of this.guards) {
      if (!g.alive || g.elevated) continue;
      const dx = x - g.x;
      const dz = z - g.z;
      const minR = 0.92;
      const dSq = dx * dx + dz * dz;
      if (dSq < minR * minR && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        x = g.x + (dx / d) * minR;
        z = g.z + (dz / d) * minR;
      }
    }
    for (const n of this.nobles) {
      if (!n.alive) continue;
      const dx = x - n.x;
      const dz = z - n.z;
      const minR = 0.72;
      const dSq = dx * dx + dz * dz;
      if (dSq < minR * minR && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        x = n.x + (dx / d) * minR;
        z = n.z + (dz / d) * minR;
      }
    }
    if (this.boss.alive && this.boss.active && !this.boss.smokeHidden) {
      const dx = x - this.boss.x;
      const dz = z - this.boss.z;
      const minR = 1.18;
      const dSq = dx * dx + dz * dz;
      if (dSq < minR * minR && dSq > 0.0001) {
        const d = Math.sqrt(dSq);
        x = this.boss.x + (dx / d) * minR;
        z = this.boss.z + (dz / d) * minR;
      }
    }
    const finalBound = getFortressCorridorBound(z) - 0.85;
    this.px = clamp(x, -finalBound, finalBound);
    this.pz = clamp(z, -403, 5);
  }

  private updateGuards(dt: number): void {
    let maxAlert = 0;
    let anyAlerted = false;

    for (const g of this.guards) {
      if (!g.alive) {
        g.deadT += dt;
        const fallP = Math.min(1, g.deadT * 2.4);
        g.rig.body.rotation.x = -fallP * (Math.PI / 2 - 0.04);
        g.rig.body.position.y = fallP * 0.22;
        if (g.deadT > 9.5) {
          g.rig.root.visible = false;
        }
        if (g.bleedTimer > 0) {
          g.bleedTimer = Math.max(0, g.bleedTimer - dt);
          g.bleedTick -= dt;
          if (g.bleedTick <= 0) {
            g.bleedTick = 0.42;
            this.spawnBleedDrops(g.x, g.y + 0.34, g.z, 2);
          }
        }
        continue;
      }

      if (g.bleedTimer > 0) {
        g.bleedTimer = Math.max(0, g.bleedTimer - dt);
        g.bleedTick -= dt;
        if (g.bleedTick <= 0) {
          g.bleedTick = 0.36;
          this.spawnBleedDrops(g.x, g.y + 1.24, g.z, 2);
        }
      }

      if (g.hitT > 0) {
        g.hitT = Math.max(0, g.hitT - dt);
        for (const m of g.rig.hitMaterials) {
          m.emissive.setHex(g.hitT > 0 ? 0x6b1e24 : 0x000000);
        }
      }

      // Floating HP bar
      if (g.rig.hpBarBg && g.rig.hpBarFill) {
        const show = g.hp < g.maxHp;
        g.rig.hpBarBg.visible = show;
        if (show) {
          g.rig.hpBarBg.lookAt(this.px, this.py, this.pz);
          g.rig.hpBarFill.scale.x = Math.max(0.01, g.hp / g.maxHp);
        }
      }

      const dxP = this.px - g.x;
      const dzP = this.pz - g.z;
      const distP = Math.hypot(dxP, dzP);

      // Darkness & stealth detection radius!
      let detectRange = g.role === 'archer' ? 38 : 22;
      if (this.inShadow) detectRange *= 0.48;
      if (this.sneaking) detectRange *= 0.62;
      if (this.sprinting) detectRange *= 1.3;

      if (g.state === 'patrol') {
        if (distP < detectRange && Math.abs(this.pz - g.z) < 42) {
          const fillRate = this.inShadow && this.sneaking ? 0.52 : 1.15;
          g.alert = Math.min(1, g.alert + fillRate * dt);
          if (g.alert >= 1) {
            g.state = g.role === 'archer' ? 'ranged' : 'chase';
          }
        } else {
          g.alert = Math.max(0, g.alert - 0.35 * dt);
        }
        maxAlert = Math.max(maxAlert, g.alert);

        // Patrol walk for non-elevated guards
        if (!g.elevated && g.patrolStart.distanceTo(g.patrolEnd) > 0.5) {
          const target = g.patrolDir > 0 ? g.patrolEnd : g.patrolStart;
          const tdx = target.x - g.x;
          const tdz = target.y - g.z;
          const td = Math.hypot(tdx, tdz);
          if (td < 0.4) {
            g.patrolDir *= -1;
          } else {
            g.x += (tdx / td) * 2.1 * dt;
            g.z += (tdz / td) * 2.1 * dt;
            g.yaw = Math.atan2(tdx, tdz);
            g.walkPhase += dt * 5.2;
          }
        }
      } else {
        anyAlerted = true;
        maxAlert = 1;
        g.atkCd = Math.max(0, g.atkCd - dt);

        // Choose nearest target (Darius or one of the 6 nobles)
        let targetX = this.px;
        let targetY = this.py - 0.2;
        let targetZ = this.pz;
        let targetNoble: NobleEntity | null = null;
        let bestDist = distP;
        for (const n of this.nobles) {
          if (!n.alive) continue;
          const nd = Math.hypot(n.x - g.x, n.z - g.z);
          if (nd < bestDist * 0.9) {
            bestDist = nd;
            targetX = n.x;
            targetY = 1.3;
            targetZ = n.z;
            targetNoble = n;
          }
        }

        const tdx = targetX - g.x;
        const tdz = targetZ - g.z;
        g.yaw = Math.atan2(tdx, tdz);

        if (g.role === 'archer') {
          // Elevated rooftop/balcony archer ONLY shoots if true 3D sightline is clear of ceilings, balconies & walls!
          const origin = this._tmpV2.set(g.x, g.y + 1.55, g.z);
          const aimTarget = new THREE.Vector3(targetX, targetY, targetZ);
          if (bestDist < 42 && g.atkCd <= 0 && !this.isSegmentBlocked(origin, aimTarget)) {
            g.atkCd = 1.9 + Math.random() * 0.6;
            g.swingT = 0.35;
            this.audio.playBowShoot();
            this.spawnEnemyProjectile('arrow', origin, aimTarget, 34, 14);
          }
        } else if (g.role === 'spearman' && bestDist > 6.5 && bestDist < 24) {
          // Spear-thrower hurls dark spears from mid-range only with clear sightline!
          if (bestDist > 13) {
            g.x += (tdx / bestDist) * 3.6 * dt;
            g.z += (tdz / bestDist) * 3.6 * dt;
            g.walkPhase += dt * 6.5;
          }
          const origin = this._tmpV2.set(g.x, g.y + 1.5, g.z);
          const aimTarget = new THREE.Vector3(targetX, targetY, targetZ);
          if (g.atkCd <= 0 && !this.isSegmentBlocked(origin, aimTarget)) {
            g.atkCd = 2.15 + Math.random() * 0.55;
            g.swingT = 0.4;
            this.audio.playSpearThrow();
            this.spawnEnemyProjectile('spear', origin, aimTarget, 28, 17);
          }
        } else {
          // Melee advance & strike (with body separation from other guards)
          if (bestDist > 2.15) {
            const b = getFortressCorridorBound(g.z) - 0.9;
            g.x = clamp(g.x + (tdx / bestDist) * 4.8 * dt, -b, b);
            g.z += (tdz / bestDist) * 4.8 * dt;
            g.walkPhase += dt * 8.4;
          } else if (g.atkCd <= 0) {
            g.atkCd = 1.3;
            g.swingT = 0.38;
            if (targetNoble) {
              this.damageNoble(targetNoble, 15);
            } else {
              this.damagePlayer(15, g.x, g.z);
            }
          }
        }
        // Keep living ground guards separated from each other
        if (!g.elevated) {
          for (const other of this.guards) {
            if (other === g || !other.alive || other.elevated) continue;
            const sdx = g.x - other.x;
            const sdz = g.z - other.z;
            const sdSq = sdx * sdx + sdz * sdz;
            if (sdSq < 0.85 * 0.85 && sdSq > 0.0001) {
              const sd = Math.sqrt(sdSq);
              g.x += (sdx / sd) * (0.85 - sd) * 0.5;
              g.z += (sdz / sd) * (0.85 - sd) * 0.5;
            }
          }
        }
      }

      if (g.swingT > 0) g.swingT = Math.max(0, g.swingT - dt);
      g.rig.root.position.set(g.x, g.y, g.z);
      g.rig.root.rotation.y = g.yaw;
      const stride = Math.sin(g.walkPhase) * 0.45;
      g.rig.leftLeg.rotation.x = stride;
      g.rig.rightLeg.rotation.x = -stride;
      g.rig.rightArm.rotation.x = g.swingT > 0 ? -Math.sin((g.swingT / 0.4) * Math.PI) * 1.45 : -stride * 0.4;
    }

    this.detection = maxAlert;
    this.alerted = anyAlerted;
  }

  private damageNoble(n: NobleEntity, amount: number): void {
    if (!n.alive) return;
    n.hp -= amount;
    n.hitT = 0.2;
    this.spawnBloodSpray(n.x, 1.28, n.z, 0, 1, 7);
    if (n.hp <= 0) {
      n.alive = false;
      n.rig.root.rotation.x = -Math.PI / 2;
      n.rig.root.position.y = 0.28;
      if (n.rig.hpBarBg) n.rig.hpBarBg.visible = false;
      this.stampBloodPool(n.x, n.z, 0, 0.72);
      this.aliveNobleSlots = this.aliveNobleSlots.filter((s) => s !== n.slot);
      const str = SIKAYAUVATIS_STRINGS[this.language];
      const name = str.nobles[n.nameIndex] ?? 'Noble';
      this.showCallout(str.callouts.nobleFallen(name));
      this.emitHud();
    }
  }

  private updateNobles(dt: number): void {
    const formationOffsets: Array<[number, number]> = [
      [-2.4, 2.2],
      [2.4, 2.2],
      [-3.9, 4.1],
      [3.9, 4.1],
      [-1.7, 5.2],
      [1.7, 5.2],
    ];

    for (const n of this.nobles) {
      if (!n.alive) continue;

      if (n.hitT > 0) {
        n.hitT = Math.max(0, n.hitT - dt);
        for (const m of n.rig.hitMaterials) {
          m.emissive.setHex(n.hitT > 0 ? 0x5c1818 : 0x000000);
        }
      }

      if (n.rig.hpBarBg && n.rig.hpBarFill) {
        const show = n.hp < n.maxHp;
        n.rig.hpBarBg.visible = show;
        if (show) {
          n.rig.hpBarBg.lookAt(this.px, this.py, this.pz);
          n.rig.hpBarFill.scale.x = Math.max(0.01, n.hp / n.maxHp);
        }
      }

      n.atkCd = Math.max(0, n.atkCd - dt);
      if (n.swingT > 0) n.swingT = Math.max(0, n.swingT - dt);

      // Find nearest alerted ground enemy or active visible Gaumata
      let targetX = 0;
      let targetZ = 0;
      let targetGuard: GuardEntity | null = null;
      let targetBoss = false;
      let bestDist = 18;

      if (this.alerted || this.boss.active) {
        for (const g of this.guards) {
          if (!g.alive || g.elevated || g.state === 'patrol') continue;
          const d = Math.hypot(g.x - n.x, g.z - n.z);
          if (d < bestDist) {
            bestDist = d;
            targetX = g.x;
            targetZ = g.z;
            targetGuard = g;
          }
        }
        if (this.boss.alive && this.boss.active && !this.boss.smokeHidden) {
          const d = Math.hypot(this.boss.x - n.x, this.boss.z - n.z);
          if (d < bestDist) {
            bestDist = d;
            targetX = this.boss.x;
            targetZ = this.boss.z;
            targetGuard = null;
            targetBoss = true;
          }
        }
      }

      if (targetGuard || targetBoss) {
        const dx = targetX - n.x;
        const dz = targetZ - n.z;
        const d = Math.max(0.01, Math.hypot(dx, dz));
        n.yaw = Math.atan2(dx, dz);
        if (d > 2.2) {
          const b = getFortressCorridorBound(n.z) - 1.0;
          n.x = clamp(n.x + (dx / d) * 5.2 * dt, -b, b);
          n.z += (dz / d) * 5.2 * dt;
          n.walkPhase += dt * 8.5;
        } else if (n.atkCd <= 0) {
          n.atkCd = 2.35;
          n.swingT = 0.36;
          if (targetGuard) {
            targetGuard.hp -= 0.28;
            targetGuard.hitT = 0.14;
            if (targetGuard.hp <= 0) this.killGuard(targetGuard);
          } else if (targetBoss) {
            this.damageBoss(0.12, false);
          }
        }
      } else {
        // Stay disciplined in stealth formation behind Darius
        const [ox, oz] = formationOffsets[n.slot] ?? [0, 3];
        const b = getFortressCorridorBound(this.pz + oz) - 1.0;
        const goalX = clamp(this.px + ox, -b, b);
        const goalZ = clamp(this.pz + oz, -402, 5);
        const dx = goalX - n.x;
        const dz = goalZ - n.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.6) {
          const sp = Math.min(7.8, 3.2 + d * 0.75);
          n.x += (dx / d) * sp * dt;
          n.z += (dz / d) * sp * dt;
          n.yaw = Math.atan2(dx, dz);
          n.walkPhase += dt * 7.2;
        }
      }

      n.rig.root.position.set(n.x, 0, n.z);
      n.rig.root.rotation.y = n.yaw;
      const stride = Math.sin(n.walkPhase) * 0.42;
      n.rig.leftLeg.rotation.x = stride;
      n.rig.rightLeg.rotation.x = -stride;
      n.rig.rightArm.rotation.x = n.swingT > 0 ? -Math.sin((n.swingT / 0.36) * Math.PI) * 1.4 : -stride * 0.3;
    }
  }

  private updateBoss(dt: number): void {
    const b = this.boss;
    if (!b.alive || !b.active) return;

    const str = SIKAYAUVATIS_STRINGS[this.language];

    if (b.hitT > 0) {
      b.hitT = Math.max(0, b.hitT - dt);
      for (const m of b.rig.hitMaterials) {
        m.emissive.setHex(b.hitT > 0 ? 0x823018 : 0x000000);
      }
    }

    if (b.bleedTimer > 0 && !b.smokeHidden) {
      b.bleedTimer = Math.max(0, b.bleedTimer - dt);
      b.bleedTick -= dt;
      if (b.bleedTick <= 0) {
        b.bleedTick = 0.34;
        this.spawnBleedDrops(b.x, 1.58, b.z, 2);
      }
    }

    // Smoke-Veil Vanish & Ambush Reappear (NO CLONES!)
    if (b.smokeHidden) {
      b.smokeTimer -= dt;
      if (b.smokeTimer <= 0) {
        // Reappear at player's flank/behind within arena bounds
        const behindAngle = this.yaw + Math.PI + (Math.random() - 0.5) * 1.4;
        const dist = 5.4;
        const rx = clamp(this.px - Math.sin(behindAngle) * dist, -13.5, 13.5);
        const rz = clamp(this.pz - Math.cos(behindAngle) * dist, -396, -304);
        b.x = rx;
        b.z = rz;
        b.smokeHidden = false;
        b.rig.root.visible = true;
        b.state = 'windup';
        b.attackKind = 'smokeAmbush';
        b.stateTimer = 0.72;
        this.bossTelegraph = str.bossTelegraphs.smokeAmbush;
        this.audio.playSmokeVanish();
        this.spawnBurst(b.x, 1.5, b.z, 20, 0x73598c, 3.6, true);
      }
      return;
    }

    const dx = this.px - b.x;
    const dz = this.pz - b.z;
    const dist = Math.max(0.01, Math.hypot(dx, dz));
    b.yaw = Math.atan2(dx, dz);

    b.atkCd = Math.max(0, b.atkCd - dt);
    if (b.phase >= 2) {
      b.smokeCooldown = Math.max(0, b.smokeCooldown - dt);
    }

    if (b.state === 'idle' || b.state === 'chase') {
      this.bossTelegraph = '';
      if (b.rig.auraRing) (b.rig.auraRing.material as THREE.MeshBasicMaterial).opacity = 0;

      // Trigger periodic Smoke Vanish in Phase 2 & 3
      if (b.phase >= 2 && b.smokeCooldown <= 0 && b.atkCd <= 0.3) {
        this.triggerGaumataSmokeVanish();
        return;
      }

      if (dist > 4.2) {
        const sp = b.phase === 3 ? 5.2 : 4.2;
        b.x = clamp(b.x + (dx / dist) * sp * dt, -14.5, 14.5);
        b.z = clamp(b.z + (dz / dist) * sp * dt, -398, -302);
        b.walkPhase += dt * 7.2;
      }

      if (b.atkCd <= 0) {
        b.state = 'windup';
        if (b.phase === 3 && dist < 8.5 && Math.random() < 0.42) {
          b.attackKind = 'flameNova';
          b.stateTimer = 1.05;
          this.bossTelegraph = str.bossTelegraphs.flameNova;
        } else if (dist < 4.6) {
          b.attackKind = 'slash';
          b.stateTimer = 0.68;
          this.bossTelegraph = str.bossTelegraphs.slash;
        } else if (b.phase >= 2) {
          b.attackKind = 'fireVolley';
          b.stateTimer = 0.82;
          this.bossTelegraph = str.bossTelegraphs.fireVolley;
        } else {
          b.attackKind = 'fireball';
          b.stateTimer = 0.72;
          this.bossTelegraph = str.bossTelegraphs.fireball;
        }
      }
    } else if (b.state === 'windup') {
      b.stateTimer -= dt;
      // Telegraph ring pulse for Flame Nova
      if (b.attackKind === 'flameNova' && b.rig.auraRing) {
        const prog = clamp(1 - b.stateTimer / 1.05, 0, 1);
        b.rig.auraRing.scale.setScalar(1 + prog * 6.5);
        (b.rig.auraRing.material as THREE.MeshBasicMaterial).opacity = 0.75 * (1 - prog * 0.25);
      }

      if (b.stateTimer <= 0) {
        const origin = new THREE.Vector3(b.x, 2.0, b.z);
        const target = new THREE.Vector3(this.px, this.py - 0.15, this.pz);

        if (b.attackKind === 'slash' || b.attackKind === 'smokeAmbush') {
          this.audio.playSwordSwing(2);
          if (dist < 5.0) {
            this.damagePlayer(b.attackKind === 'smokeAmbush' ? 20 : 16, b.x, b.z);
          }
        } else if (b.attackKind === 'fireball') {
          this.audio.playFireball();
          this.spawnEnemyProjectile('fireball', origin, target, 24, 18, 0);
        } else if (b.attackKind === 'fireVolley') {
          this.audio.playFireball();
          for (const ang of [-0.22, 0, 0.22]) {
            this.spawnEnemyProjectile('fireball', origin, target, 24, 16, ang);
          }
        } else if (b.attackKind === 'flameNova') {
          this.audio.playShockwave();
          this.spawnBurst(b.x, 1.0, b.z, 26, 0xff7722, 7.5);
          this.triggerShake(0.24, 0.1);
          if (dist < 8.4) {
            this.damagePlayer(22, b.x, b.z, true);
          }
          if (b.rig.auraRing) (b.rig.auraRing.material as THREE.MeshBasicMaterial).opacity = 0;
        }

        b.state = 'recover';
        b.stateTimer = b.phase === 3 ? 0.55 : 0.78;
        b.atkCd = b.phase === 3 ? 1.25 : 1.75;
        this.bossTelegraph = '';
      }
    } else if (b.state === 'recover') {
      b.stateTimer -= dt;
      if (b.stateTimer <= 0) {
        b.state = 'chase';
      }
    }

    b.rig.root.position.set(b.x, 0, b.z);
    b.rig.root.rotation.y = b.yaw;
    const stride = Math.sin(b.walkPhase) * 0.36;
    b.rig.leftLeg.rotation.x = stride;
    b.rig.rightLeg.rotation.x = -stride;
    b.rig.rightArm.rotation.x = b.state === 'windup' ? -1.45 : -0.25;
    b.rig.leftArm.rotation.x = b.state === 'windup' && b.attackKind !== 'slash' ? -1.2 : -0.15;
  }

  private updatePlayerProjectiles(dt: number): void {
    const str = SIKAYAUVATIS_STRINGS[this.language];
    for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
      const p = this.playerProjectiles[i];
      p.life -= dt;

      if (p.stuck) {
        if (p.life <= 0) {
          this.scene.remove(p.mesh);
          this.playerProjectiles.splice(i, 1);
        }
        continue;
      }

      const prevPos = p.pos.clone();
      p.vel.y -= (p.kind === 'arrow' ? 7.2 : 11.5) * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.mesh.position.copy(p.pos);
      p.mesh.lookAt(p.pos.x + p.vel.x, p.pos.y + p.vel.y, p.pos.z + p.vel.z);

      // Arrows can extinguish lit torches from range!
      let consumed = false;
      if (p.kind === 'arrow') {
        for (const t of this.world.torches) {
          if (!t.lit) continue;
          if (p.pos.distanceToSquared(t.pos) < 1.35 * 1.35) {
            this.extinguishTorch(t);
            consumed = true;
            break;
          }
        }
      }
      if (consumed) {
        this.scene.remove(p.mesh);
        this.playerProjectiles.splice(i, 1);
        continue;
      }

      // Continuous segment hit check against guards (reliable straight-on hits on elevated gatehouse & balcony archers!)
      const segX = p.pos.x - prevPos.x;
      const segY = p.pos.y - prevPos.y;
      const segZ = p.pos.z - prevPos.z;
      const segLenSq = segX * segX + segY * segY + segZ * segZ;

      for (const g of this.guards) {
        if (!g.alive) continue;
        const tProj =
          segLenSq > 1e-6
            ? clamp(
                ((g.x - prevPos.x) * segX + (g.y + 1.18 - prevPos.y) * segY + (g.z - prevPos.z) * segZ) / segLenSq,
                0,
                1,
              )
            : 1;
        const hx = prevPos.x + segX * tProj;
        const hy = prevPos.y + segY * tProj;
        const hz = prevPos.z + segZ * tProj;
        const dx = hx - g.x;
        const dz = hz - g.z;
        const dy = hy - (g.y + 1.18);
        const hitR = g.role === 'archer' ? 0.92 : 0.78;
        if (dx * dx + dz * dz < hitR * hitR && Math.abs(dy) < 1.18) {
          const headshot = hy > g.y + 1.52;
          const dmg = p.kind === 'spear' ? 5.5 : headshot ? 5.0 : 3.2;
          g.hp -= dmg;
          g.hitT = 0.22;
          g.bleedTimer = Math.max(g.bleedTimer, 2.2);
          g.alert = 1;
          if (g.state === 'patrol') g.state = g.role === 'archer' ? 'ranged' : 'chase';
          if (g.woundCount < 3) {
            this.addWoundToRig(g.rig, g.woundCount++, false, false);
          }
          this.audio.playSpearImpact(true);
          this.setHitMarker(headshot ? 'crit' : 'hit');
          if (headshot) this.showCallout(str.callouts.headshot);
          this.spawnBloodSpray(hx, hy, hz, p.vel.x, p.vel.z, headshot ? 16 : 11);
          if (g.hp <= 0) this.killGuard(g);
          consumed = true;
          break;
        }
      }

      // Check hit against Boss Gaumata
      if (!consumed && this.boss.alive && this.boss.active && !this.boss.smokeHidden) {
        const tProj =
          segLenSq > 1e-6
            ? clamp(
                ((this.boss.x - prevPos.x) * segX + (1.4 - prevPos.y) * segY + (this.boss.z - prevPos.z) * segZ) /
                  segLenSq,
                0,
                1,
              )
            : 1;
        const hx = prevPos.x + segX * tProj;
        const hy = prevPos.y + segY * tProj;
        const hz = prevPos.z + segZ * tProj;
        const dx = hx - this.boss.x;
        const dz = hz - this.boss.z;
        if (dx * dx + dz * dz < 1.0 * 1.0 && hy > 0.2 && hy < 2.8) {
          const crit = hy > 2.05;
          this.damageBoss(p.kind === 'spear' ? 4.0 : crit ? 3.2 : 2.1, crit, p.vel.x, p.vel.z);
          consumed = true;
        }
      }

      if (consumed) {
        this.scene.remove(p.mesh);
        this.playerProjectiles.splice(i, 1);
        continue;
      }

      // True 3D Floor / Wall / Balcony / Column collision (no invisible corridor mid-air clipping!)
      const hitWall = this.isSegmentBlocked(prevPos, p.pos);
      if (p.pos.y <= 0.14 || hitWall || Math.abs(p.pos.x) > 22 || p.pos.z < -407.5 || p.pos.z > 16 || p.life <= 0) {
        p.stuck = true;
        if (hitWall) {
          p.pos.copy(prevPos);
        }
        p.pos.y = Math.max(0.14, p.pos.y);
        p.mesh.position.copy(p.pos);
        p.life = p.kind === 'spear' ? 24 : 3.5;
        this.audio.playSpearImpact(false);
      }
    }
  }

  private updateEnemyProjectiles(dt: number): void {
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const p = this.enemyProjectiles[i];
      p.life -= dt;
      const prevPos = p.pos.clone();
      if (p.kind !== 'fireball') {
        p.vel.y -= 6.5 * dt;
      }
      p.pos.addScaledVector(p.vel, dt);
      p.mesh.position.copy(p.pos);
      if (p.kind !== 'fireball') {
        p.mesh.lookAt(p.pos.x + p.vel.x, p.pos.y + p.vel.y, p.pos.z + p.vel.z);
      }

      // Strictly block enemy arrows, spears & fireballs on fortress walls, balconies, ceilings & columns!
      if (this.isSegmentBlocked(prevPos, p.pos)) {
        if (p.kind === 'fireball') {
          this.spawnBurst(prevPos.x, Math.max(0.4, prevPos.y), prevPos.z, 10, 0xff7722, 3.6);
        } else {
          this.spawnBurst(prevPos.x, prevPos.y, prevPos.z, 4, 0xd8c8a2, 2.2);
        }
        this.scene.remove(p.mesh);
        this.enemyProjectiles.splice(i, 1);
        continue;
      }

      // Hit player?
      const dxP = p.pos.x - this.px;
      const dzP = p.pos.z - this.pz;
      const dyP = p.pos.y - (this.py - 0.35);
      if (dxP * dxP + dzP * dzP < 0.95 * 0.95 && Math.abs(dyP) < 1.1) {
        const originX = p.pos.x - p.vel.x * 0.15;
        const originZ = p.pos.z - p.vel.z * 0.15;
        this.damagePlayer(p.damage, originX, originZ);
        if (p.kind === 'fireball') {
          this.spawnBurst(p.pos.x, p.pos.y, p.pos.z, 12, 0xff7722, 4.5);
        }
        this.scene.remove(p.mesh);
        this.enemyProjectiles.splice(i, 1);
        continue;
      }

      // Hit any Persian noble?
      let hitNoble = false;
      for (const n of this.nobles) {
        if (!n.alive) continue;
        const dx = p.pos.x - n.x;
        const dz = p.pos.z - n.z;
        if (dx * dx + dz * dz < 0.72 * 0.72 && p.pos.y > 0.2 && p.pos.y < 2.0) {
          this.damageNoble(n, p.damage * 0.7);
          hitNoble = true;
          break;
        }
      }
      if (hitNoble || p.pos.y <= 0.1 || p.life <= 0) {
        if (p.kind === 'fireball') {
          this.spawnBurst(p.pos.x, Math.max(0.4, p.pos.y), p.pos.z, 8, 0xff7722, 3.4);
        }
        this.scene.remove(p.mesh);
        this.enemyProjectiles.splice(i, 1);
      }
    }
  }

  private updateKillSlowMo(dt: number): void {
    this.killSlowTimer -= dt;
    this.boss.deadT = Math.min(1, this.boss.deadT + dt * 0.65);
    this.boss.rig.body.rotation.x = -this.boss.deadT * (Math.PI / 2 - 0.04);
    this.boss.rig.body.position.y = this.boss.deadT * 0.26;
    // Slow dramatic camera focus toward Gaumata's fall
    this.camera.lookAt(this.boss.x, 1.3, this.boss.z);

    if (this.killSlowTimer <= 0) {
      this.startBehistunEnding();
    }
  }

  private updateBehistunEnding(dt: number): void {
    this.endTime += dt;
    const caps = SIKAYAUVATIS_STRINGS[this.language].endingCaptions;
    while (this.endCaptionIdx < caps.length && this.endTime >= caps[this.endCaptionIdx][0]) {
      this.showCaption(caps[this.endCaptionIdx][1], caps[this.endCaptionIdx][2]);
      this.endCaptionIdx++;
    }

    if (this.endTime < 7.2) {
      // Shot 1: Sikayauvatis Sanctum — usurper banners drop down, crimson Derafsh Shahbaz stands proud!
      const p = clamp(this.endTime / 7.2, 0, 1);
      for (const b of this.world.usurperBanners) {
        b.root.position.y = Math.max(-6, b.baseY - p * 18);
      }
      this.camera.position.set(Math.sin(p * 1.1) * 9, 4.6 + p * 1.4, -365 - p * 10);
      this.camera.lookAt(0, 3.6, -390);
    } else {
      // Shot 2: Golden Dawn breaks over Mount Behistun (-220, 0, -340) showcasing the Behistun Relief + Darius!
      const p = clamp((this.endTime - 7.2) / 21.0, 0, 1);
      this.scene.background = new THREE.Color(0x52392b).lerp(new THREE.Color(0xc98b55), p);
      this.scene.fog = new THREE.FogExp2(0x7c5439, 0.0045);
      this.scene.environmentIntensity = 0.85;
      this.hemiLight.color.setHex(0xffe0aa);
      this.hemiLight.groundColor.setHex(0x59422f);
      this.hemiLight.intensity = 1.25;
      this.moonLight.color.setHex(0xffd28a);
      this.moonLight.intensity = 1.65;
      this.moonLight.position.set(-160, 56, -290);

      const angle = -0.35 + p * 0.72;
      const dist = 25 - p * 5.2;
      this.camera.position.set(-220 + Math.sin(angle) * dist, 6.2 + p * 3.2, -342 + Math.cos(angle) * dist);
      this.camera.lookAt(-220, 8.6 - (1 - p) * 2.2, -352);
    }

    if (this.endTime >= 28.4) {
      this.mode = 'fin';
      this.emitHud();
    }
  }

  private updateAmbientEffects(dt: number): void {
    // Flicker lit torches & smoothly fade out extinguished torch light pools locally
    const camX = this.camera.position.x;
    const camZ = this.camera.position.z;
    const activeTorches: FortressTorch[] = [];

    for (const t of this.world.torches) {
      if (t.lit) {
        t.lightLevel = Math.min(1, t.lightLevel + dt * 3.5);
        const flick = 0.88 + Math.sin(this.elapsed * 11 + t.phase) * 0.14;
        t.flame.scale.set(flick, 0.85 + Math.cos(this.elapsed * 14 + t.phase) * 0.22, flick);
        t.glow.scale.set(2.4 * flick, 2.4 * flick, 1);
      } else if (t.lightLevel > 0) {
        t.lightLevel = Math.max(0, t.lightLevel - dt * 2.1);
      }

      if (t.lightLevel > 0.01) {
        t.distSq = (t.pos.x - camX) ** 2 + (t.pos.z - camZ) ** 2;
        activeTorches.push(t);
      }
    }
    activeTorches.sort((a, b) => a.distSq - b.distSq);
    for (let i = 0; i < this.torchLights.length; i++) {
      const pl = this.torchLights[i];
      const t = activeTorches[i];
      if (t && t.distSq < 46 * 46) {
        pl.position.set(t.pos.x, t.pos.y + 0.4, t.pos.z);
        const baseIntensity = 22.0 + Math.sin(this.elapsed * 13 + t.phase) * 3.2;
        pl.intensity = baseIntensity * t.lightLevel;
      } else {
        pl.intensity = 0;
      }
    }

    // Balanced local moonlight adaptation during stealth gameplay (darkens subtly in doused pockets)
    if (this.mode === 'play') {
      const targetHemi = this.inShadow ? 0.35 : 0.47;
      this.hemiLight.intensity += (targetHemi - this.hemiLight.intensity) * Math.min(1, dt * 3.2);
    }

    // Gentle wind animation on waving flags (wall-draped banners billow strictly OUTWARD away from masonry!)
    const wave = Math.sin(this.elapsed * 3.1) * 0.14;
    this.world.usurperBanners.forEach((b, idx) => {
      b.cloth.rotation.x = -(0.02 + Math.abs(Math.sin(this.elapsed * 2.4 + idx * 0.9)) * 0.075);
    });
    for (const s of this.world.victoryStandards) s.cloth.rotation.y = wave * 1.4;
    for (const s of this.world.behistunStandards) s.cloth.rotation.y = wave * 1.4;
    for (const n of this.nobles) {
      if (n.rig.standardCloth) n.rig.standardCloth.rotation.y = wave * 1.5;
    }

    // Update pooled particles
    for (const p of this.particlePool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      if (p.growRate > 0) {
        p.mesh.scale.addScalar(p.growRate * dt);
      }
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = clamp(p.life / p.maxLife, 0, 1) * (p.growRate > 0 ? 0.6 : 0.95);
    }

    // Decay HUD timers
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 2.4);
    if (this.hitMarkerTimer > 0) {
      this.hitMarkerTimer -= dt;
      if (this.hitMarkerTimer <= 0) this.hitMarker = 'none';
    }
    if (this.captionTimer > 0) this.captionTimer = Math.max(0, this.captionTimer - dt);
    if (this.calloutTimer > 0) this.calloutTimer = Math.max(0, this.calloutTimer - dt);
  }

  private emitHud(): void {
    const aliveCount = this.nobles.filter((n) => n.alive).length;
    this.onHud({
      chapter: 2,
      mode: this.mode,
      hp: Math.ceil(this.hp),
      maxHp: this.maxHp,
      stamina: Math.round(this.stamina),
      maxStamina: this.maxStamina,
      detection: this.detection,
      alerted: this.alerted,
      sneaking: this.sneaking,
      sprinting: this.sprinting,
      mounted: false,
      spears: this.spears,
      maxSpears: this.maxSpears,
      arrows: this.arrows,
      maxArrows: this.maxArrows,
      blocking: this.blocking,
      canExtinguishTorch: this.canExtinguishTorch,
      torchesExtinguished: this.torchesExtinguished,
      torchesTotal: this.world.torches.length,
      inShadow: this.inShadow,
      lockedTarget: this.lockTarget !== null,
      alliesAlive: aliveCount,
      alliesTotal: 6,
      kills: this.kills,
      stealthKills: this.stealthKills,
      objectiveIndex: this.objectiveIndex,
      checkpointIndex: this.checkpointIndex,
      bossVisible: Boolean(this.boss?.active && this.boss?.alive),
      bossHp: this.boss ? Math.ceil(this.boss.hp) : 34,
      bossMaxHp: this.boss ? this.boss.maxHp : 34,
      bossPhase: this.boss ? this.boss.phase : 1,
      bossGuarding: Boolean(this.boss?.smokeHidden),
      bossBroken: false,
      bossTelegraph: this.bossTelegraph,
      caption: this.caption,
      captionVisible: this.captionTimer > 0 && this.caption.length > 0,
      callout: this.callout,
      calloutVisible: this.calloutTimer > 0 && this.callout.length > 0,
      hitFlash: this.hitFlash,
      hitFlashGold: this.hitFlashGold,
      hitMarker: this.hitMarker,
      pointerLocked: this.pointerLocked,
      mapVisible: false,
      mapTime: 0,
      cylinderShowcase: false,
      behistunShowcase: this.mode === 'end' && this.endTime >= 7.2,
      muted: this.audio.isMuted(),
    });
  }

  // =========================================================================
  // INPUT & LIFECYCLE BINDINGS
  // =========================================================================
  private requestPointerLock(): void {
    try {
      const nav = navigator as Navigator & { userActivation?: { isActive: boolean } };
      if (nav.userActivation && !nav.userActivation.isActive) return;
      const el = this.renderer.domElement as HTMLCanvasElement & {
        requestPointerLock?: () => Promise<void> | void;
      };
      if (document.pointerLockElement !== el && el.requestPointerLock) {
        const res = el.requestPointerLock();
        if (res && typeof (res as Promise<void>).catch === 'function') {
          (res as Promise<void>).catch(() => {});
        }
      }
    } catch {
      // Fallback drag-look works seamlessly if pointer-lock is blocked in iframe
    }
  }

  private exitPointerLock(): void {
    try {
      if (document.pointerLockElement) document.exitPointerLock?.();
    } catch {
      // ignore
    }
  }

  private handleResize = (): void => {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'KeyM') {
      this.toggleMute();
      return;
    }
    if (e.code === 'Escape') {
      if (this.mode === 'play') this.pauseGame();
      else if (this.mode === 'paused') this.resumeGame();
      return;
    }
    if (this.mode === 'intro' && (e.code === 'Space' || e.code === 'Enter')) {
      this.skipIntro();
      return;
    }
    if (this.mode !== 'play') return;

    this.keys.add(e.code);
    if (e.code === 'KeyC' || e.code === 'ControlLeft') {
      this.sneaking = !this.sneaking;
      this.emitHud();
    } else if (e.code === 'Space') {
      e.preventDefault();
      this.performSwordStrike();
    } else if (e.code === 'KeyQ') {
      this.performBowShot();
    } else if (e.code === 'KeyF') {
      this.performSpearThrow();
    } else if (e.code === 'KeyE') {
      this.triggerExtinguishNearestTorch();
    } else if (e.code === 'Tab' || e.code === 'KeyR') {
      e.preventDefault();
      this.toggleTargetLock();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleMouseDown = (e: MouseEvent): void => {
    if (this.mode !== 'play') return;
    if ((e.target as HTMLElement)?.closest('button')) return;

    if (e.button === 1) {
      e.preventDefault();
      this.toggleTargetLock();
      return;
    }
    if (e.button === 2) {
      this.blocking = true;
      this.emitHud();
      return;
    }
    if (e.button === 0) {
      if (!this.pointerLocked) {
        this.requestPointerLock();
        this.draggingLook = true;
        this.lastDragX = e.clientX;
        this.lastDragY = e.clientY;
      }
      this.performSwordStrike();
    }
  };

  private handleMouseUp = (e: MouseEvent): void => {
    if (e.button === 2) {
      this.blocking = this.touchBlocking;
      this.emitHud();
    }
    if (e.button === 0) {
      this.draggingLook = false;
    }
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (this.mode !== 'play' || this.lockTarget) return;
    if (this.pointerLocked) {
      this.yaw -= e.movementX * 0.0022;
      this.pitch = clamp(this.pitch - e.movementY * 0.002, -1.15, 1.15);
    } else if (this.draggingLook) {
      const dx = e.clientX - this.lastDragX;
      const dy = e.clientY - this.lastDragY;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      this.yaw -= dx * 0.0038;
      this.pitch = clamp(this.pitch - dy * 0.0032, -1.15, 1.15);
    }
  };

  private handleContextMenu = (e: MouseEvent): void => {
    if (this.mode === 'play') e.preventDefault();
  };

  private handlePointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHud();
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mouseup', this.handleMouseUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('contextmenu', this.handleContextMenu);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.exitPointerLock();
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('contextmenu', this.handleContextMenu);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);

    this.clearEntities();
    this.bloodDecalGeo.dispose();
    this.bloodDecalMat.dispose();
    this.woundGeo.dispose();
    this.woundMat.dispose();
    this.particleGeo.dispose();
    for (const p of this.particlePool) {
      (p.mesh.material as THREE.Material).dispose();
    }
    this.lockGroundRing.geometry.dispose();
    (this.lockGroundRing.material as THREE.Material).dispose();
    this.lockCenterMarker.geometry.dispose();
    (this.lockCenterMarker.material as THREE.Material).dispose();
    this.world.disposables.forEach((d) => d.dispose());
    this.pal.dispose();
    this.textures.dispose();
    this.envRT.dispose();
    this.pmrem.dispose();
    this.audio.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
