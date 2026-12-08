import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AncientAudioEngine } from './audio';
import { ROYAL_ROAD_STRINGS } from './royalRoadI18n';
import {
  buildRoyalRoadWorld,
  CHAPARKHANEH_Z,
  getRoadBoundsAt,
  ROYAL_ROAD_FINISH_Z,
  ROYAL_ROAD_START_Z,
  ROYAL_ROAD_TOTAL_DIST,
  type RoyalRoadWorld,
} from './royalRoadLevel';
import {
  createArrowMesh,
  createFirstPersonCourierRig,
  createMountedRaiderRig,
  createRoadsideArcherRig,
  createRoyalRoadPalette,
  type CourierFirstPersonRig,
  type MountedRaiderRig,
  type RaiderRole,
  type RoadsideArcherRig,
  type RoyalRoadPalette,
} from './royalRoadModels';
import { createRoyalRoadTextures, type RoyalRoadTextures } from './royalRoadTextures';
import type { GameMode, HitMarkerType, HudState, Language, RoyalBranch, RoyalWeather } from './types';

interface MountedEnemy {
  id: number;
  role: RaiderRole;
  rig: MountedRaiderRig;
  x: number;
  z: number;
  vx: number;
  vz: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  spawnZ: number;
  joustOffset: number;
  state: 'idle' | 'charge' | 'wheel';
  attackCd: number;
  rangedCd: number;
  flashTimer: number;
  fallTimer: number;
  animPhase: number;
  branch: RoyalBranch;
}

interface RoadsideEnemy {
  id: number;
  rig: RoadsideArcherRig;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  shootCd: number;
  flashTimer: number;
  fallTimer: number;
  branch: RoyalBranch;
}

interface Projectile {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  fromEnemy: boolean;
  life: number;
}

interface BloodDrop {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export class RoyalRoadGameEngine {
  private container: HTMLElement;
  private onHudUpdate: (hud: HudState) => void;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envRT: THREE.WebGLRenderTarget;
  private isSoftwareGl = false;

  private tx: RoyalRoadTextures;
  private pal: RoyalRoadPalette;
  private world: RoyalRoadWorld;
  private audio = new AncientAudioEngine();

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private skyColor = new THREE.Color(0xdba86e);
  private fogColor = new THREE.Color(0xd4a46e);

  private mountGroup: THREE.Group;
  private courierRig: CourierFirstPersonRig;

  // Dynamic weather particle curtain
  private weatherPoints: THREE.Points;
  private weatherPositions: Float32Array;
  private weatherMat: THREE.PointsMaterial;
  private readonly weatherCount = 520;

  // Game & Player State
  private language: Language = 'en';
  private mode: GameMode = 'title';
  private animId = 0;
  private lastTime = 0;
  private titleOrbitTime = 0;
  private elapsedTime = 0;

  // Rider physics
  private px = 0;
  private pz = ROYAL_ROAD_START_Z;
  private jumpY = 0;
  private jumpVel = 0;
  private velX = 0;
  private velZ = 0;
  private speed = 0; // horizontal ground speed magnitude (m/s)
  private lateralVel = 0;
  private horseYaw = 0;
  private smoothedSteer = 0;
  private camYaw = 0;
  private camPitch = -0.04;
  private gallopPhase = 0;
  private hoofTimer = 0;
  private captainDefeated = false;
  private gateLockedHintCd = 0;
  private sardisBarrierOpen = 0;

  // Courier vitality, horse stamina (with progressive distance fatigue requiring Chaparkhaneh swaps), weapons & relays
  private hp = 100;
  private readonly maxHp = 100;
  private readonly chaparkhanehHeal = 40;
  private timeSinceDamage = 10;
  private horseStamina = 75;
  private readonly horseMaxStamina = 75;
  private horseFatigue = 0; // Gradually caps effective horse stamina until swapped at a Chaparkhaneh!
  private horseWinded = false;
  private arrows = 10;
  private readonly maxArrows = 10;
  private daricCount = 0;
  private kills = 0;
  private checkpointIndex = 0;
  private currentCoatIndex = 0;
  private relaysSwapped = 0;
  private canSwapHorse = false;
  private activeCourtyardIdx = -1;

  // Karna signal horn boost
  private hornBoostTimer = 0;
  private hornCooldown = 0;

  // Weapons animation & cooldowns
  private swordTimer = 0;
  private swordCd = 0;
  private swordSwingDir = 1;
  private bowDrawTimer = 0;
  private bowCd = 0;
  private scrollShowTimer = 0;

  // Current weather & route state
  private weather: RoyalWeather = 'clear';
  private routeBranch: RoyalBranch = 'main';
  private forkAhead = false;
  private announcedFork = new Set<number>();
  private announcedNarration = new Set<string>();

  // Enemies, projectiles & restrained blood
  private mountedEnemies: MountedEnemy[] = [];
  private roadsideEnemies: RoadsideEnemy[] = [];
  private projectiles: Projectile[] = [];
  private bloodDrops: BloodDrop[] = [];
  private bloodPools: THREE.Mesh[] = [];
  private bloodDropGeo = new THREE.SphereGeometry(0.042, 5, 5);
  private bloodDropMat = new THREE.MeshBasicMaterial({ color: 0x6e0808 });
  private bloodPoolMat: THREE.MeshBasicMaterial;
  private woundMat = new THREE.MeshBasicMaterial({ color: 0x560606 });
  private nextEnemyId = 1;

  // Cutscenes & HUD Feedback
  private introTimer = 0;
  private introCaptionIdx = 0;
  private dariusHandedOff = false;
  private endTimer = 0;
  private endCaptionIdx = 0;
  private caption = '';
  private captionTimer = 0;
  private callout = '';
  private calloutTimer = 0;
  private hitFlash = 0;
  private hitFlashGold = false;
  private hitMarker: HitMarkerType = 'none';
  private hitMarkerTimer = 0;
  private pointerLocked = false;
  private hudEmitAccum = 0;

  // Inputs
  private keys = new Set<string>();
  private touchJoyX = 0;
  private touchJoyY = 0;
  private touchSprint = false;

  constructor(container: HTMLElement, onHudUpdate: (hud: HudState) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    // Renderer setup with software-GL detection
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const gl = this.renderer.getContext();
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugExt ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL)) : '';
    this.isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererStr);

    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // Scene & Camera (Slightly wider 76° mounted FOV as requested!)
    this.scene = new THREE.Scene();
    this.scene.background = this.skyColor.clone();
    this.scene.fog = new THREE.FogExp2(this.fogColor.getHex(), 0.0052);

    this.camera = new THREE.PerspectiveCamera(
      76,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      460
    );
    this.scene.add(this.camera);

    // Procedural IBL RoomEnvironment for authentic gold/bronze/steel sheen
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0xffe6ba, 0x6b4b2a, 0.92);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff0c8, 2.2);
    this.sunLight.position.set(42, 68, 35);
    if (!this.isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.sunLight.shadow.camera.near = 5;
      this.sunLight.shadow.camera.far = 220;
      const d = 55;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
    }
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Procedural Textures, Palette & Continuous Royal Road World
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.tx = createRoyalRoadTextures(maxAniso);
    this.pal = createRoyalRoadPalette(this.tx);
    this.bloodPoolMat = new THREE.MeshBasicMaterial({
      map: this.tx.bloodDecal,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.world = buildRoyalRoadWorld(this.scene, this.pal, this.tx);

    // First-person Courier Rig:
    // Anchor horse head + fluttering Achaemenid flag to mountGroup (tracks horse heading),
    // and attach sword/bow/scroll directly to camera (tracks aiming crosshair!).
    this.courierRig = createFirstPersonCourierRig(this.pal, this.tx);
    this.mountGroup = new THREE.Group();
    this.mountGroup.rotation.order = 'YXZ';
    this.mountGroup.add(this.courierRig.horseHeadPivot);
    this.mountGroup.add(this.courierRig.bannerPivot);
    this.scene.add(this.mountGroup);

    this.camera.add(this.courierRig.swordRig);
    this.camera.add(this.courierRig.bowRig);
    this.camera.add(this.courierRig.scrollRig);

    // Dynamic Weather Particles (Sandstorm dust / Zagros rain / Night fog motes)
    const wGeo = new THREE.BufferGeometry();
    this.weatherPositions = new Float32Array(this.weatherCount * 3);
    for (let i = 0; i < this.weatherCount; i++) {
      this.weatherPositions[i * 3] = (Math.random() - 0.5) * 44;
      this.weatherPositions[i * 3 + 1] = Math.random() * 14;
      this.weatherPositions[i * 3 + 2] = (Math.random() - 0.5) * 56;
    }
    wGeo.setAttribute('position', new THREE.BufferAttribute(this.weatherPositions, 3));
    this.weatherMat = new THREE.PointsMaterial({
      color: 0xe8c488,
      size: 0.22,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    this.weatherPoints = new THREE.Points(wGeo, this.weatherMat);
    this.scene.add(this.weatherPoints);

    // Event Listeners
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('contextmenu', this.handleContextMenu);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);

    this.setMountVisibility(false);
    this.emitHud();

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public getCuneiformDataUrl(): string {
    return this.tx.cuneiformDataUrl;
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
    this.world.showcase.group.visible = false;
    this.setMountVisibility(false);
    this.clearDynamicEntities();
    this.emitHud();
  }

  public startCampaign(checkpointIdx = 0, skipPrologue = false): void {
    this.audio.init();
    this.clearDynamicEntities();
    this.resetWorldState(checkpointIdx);

    if (!skipPrologue && checkpointIdx === 0) {
      this.mode = 'intro';
      this.introTimer = 0;
      this.introCaptionIdx = 0;
      this.dariusHandedOff = false;
      this.world.darius.giftGroup.visible = true;
      this.world.darius.rightArm.rotation.x = 0;
      this.setMountVisibility(false);
      this.audio.playWarHorn();
    } else {
      this.enterActiveGameplay();
    }
    this.emitHud();
  }

  public skipIntro(): void {
    if (this.mode !== 'intro') return;
    this.enterActiveGameplay();
    this.emitHud();
  }

  public pauseGame(): void {
    if (this.mode !== 'play') return;
    this.mode = 'paused';
    this.exitPointerLock();
    this.emitHud();
  }

  public resumeGame(): void {
    if (this.mode !== 'paused') return;
    this.mode = 'play';
    this.requestPointerLock();
    this.emitHud();
  }

  // Mobile / External Action Triggers
  public setTouchJoystick(x: number, y: number): void {
    this.touchJoyX = x;
    this.touchJoyY = y;
  }

  public addTouchLook(dx: number, dy: number): void {
    if (this.mode !== 'play') return;
    this.camYaw -= dx * 0.0046;
    this.camPitch = Math.max(-0.48, Math.min(0.42, this.camPitch - dy * 0.0038));
  }

  public setTouchSprint(active: boolean): void {
    this.touchSprint = active;
  }

  public toggleTouchSneak(): void {
    // Not used on horseback; kept for union API parity
  }

  public triggerSpearThrow(): void {
    // Mapped to Persian Bow shot in Chapter III
    this.triggerBowShot();
  }

  public triggerSwordAttack(): void {
    if (this.mode !== 'play' || this.swordCd > 0) return;
    this.swordCd = 0.44;
    this.swordTimer = 0.32;
    this.swordSwingDir = -this.swordSwingDir;
    this.audio.playSwordSwing(this.swordSwingDir > 0 ? 0 : 1);
    this.performCavalryCleave();
  }

  public triggerBowShot(): void {
    if (this.mode !== 'play' || this.bowCd > 0) return;
    if (this.arrows <= 0) return;
    this.arrows--;
    this.bowCd = 0.42;
    this.bowDrawTimer = 0.38;
    this.audio.playBowShoot();

    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const origin = this.camera.position.clone().addScaledVector(dir, 1.15);
    origin.y -= 0.14;

    const mesh = createArrowMesh(this.pal, false);
    mesh.position.copy(origin);
    mesh.lookAt(origin.clone().add(dir));
    this.scene.add(mesh);

    const arrowSpeed = 72 + this.speed * 0.65;
    this.projectiles.push({
      mesh,
      pos: origin,
      vel: dir.multiplyScalar(arrowSpeed),
      fromEnemy: false,
      life: 2.2,
    });
    this.emitHud();
  }

  public triggerJump(): void {
    if (this.mode !== 'play') return;
    if (this.jumpY <= 0.05 && this.horseStamina >= 13) {
      this.jumpVel = 9.0;
      this.horseStamina = Math.max(0, this.horseStamina - 13);
      this.audio.playStep(true, true, false);
    }
  }

  public triggerHorseSwap(): void {
    if (this.mode !== 'play' || !this.canSwapHorse || this.activeCourtyardIdx < 0) return;
    const ch = this.world.chaparkhanehs[this.activeCourtyardIdx];
    if (!ch || ch.swapped) return;

    ch.swapped = true;
    (ch.beaconRing.material as THREE.MeshBasicMaterial).color.setHex(0x4ade80);
    (ch.beaconRing.material as THREE.MeshBasicMaterial).opacity = 0.25;

    this.relaysSwapped++;
    this.applyHorseCoat(ch.nextCoatIndex);
    this.horseFatigue = 0; // Fresh Nisaean horse clears all fatigue!
    this.horseStamina = this.horseMaxStamina;
    this.horseWinded = false;
    this.hp = Math.min(this.maxHp, this.hp + this.chaparkhanehHeal); // Chaparkhaneh relay restores a fixed +40 HP
    this.timeSinceDamage = 10;
    this.arrows = this.maxArrows;
    this.scrollShowTimer = 1.45;

    const str = ROYAL_ROAD_STRINGS[this.language];
    if (this.speed >= 11) {
      this.daricCount++;
      this.showCallout(str.callouts.flyingSwapBonus, 2.4);
    } else {
      this.showCallout(str.callouts.horseSwapped, 2.2);
    }
    this.flashScreen(true, 0.72);
    this.audio.playChainsShatter();
    this.audio.playWarHorn();
    this.canSwapHorse = false;
    this.emitHud();
  }

  public triggerHorn(): void {
    if (this.mode !== 'play' || this.hornCooldown > 0) return;
    this.hornBoostTimer = 2.8;
    this.hornCooldown = 16.0;
    this.horseWinded = false;
    this.horseStamina = Math.min(this.getEffectiveMaxStamina(), this.horseStamina + 14);
    this.audio.playWarHorn();
    this.flashScreen(true, 0.42);
    this.showCallout(ROYAL_ROAD_STRINGS[this.language].callouts.hornBlown, 1.9);
    this.emitHud();
  }

  private getEffectiveMaxStamina(): number {
    return Math.max(38, this.horseMaxStamina - this.horseFatigue);
  }

  private enterActiveGameplay(): void {
    this.mode = 'play';
    this.world.showcase.group.visible = false;
    this.world.darius.giftGroup.visible = false;
    this.world.darius.rightArm.rotation.x = -0.35;
    this.dariusHandedOff = true;
    this.daricCount = Math.max(1, this.daricCount);
    this.velX = 0;
    this.velZ = 0;
    this.speed = 0;
    this.lateralVel = 0;
    this.horseYaw = 0;
    this.smoothedSteer = 0;
    this.camYaw = 0;
    this.camPitch = -0.04;
    this.setMountVisibility(true);
    this.requestPointerLock();
    const str = ROYAL_ROAD_STRINGS[this.language];
    if (this.checkpointIndex === 0) {
      this.showCaption(str.narration.startSusa, 7.2);
    }
  }

  private setMountVisibility(vis: boolean): void {
    this.mountGroup.visible = vis;
    this.courierRig.swordRig.visible = vis;
    this.courierRig.bowRig.visible = false;
    this.courierRig.scrollRig.visible = false;
  }

  private applyHorseCoat(coatIdx: number): void {
    this.currentCoatIndex = coatIdx % this.pal.horseCoats.length;
    const mat = this.pal.horseCoats[this.currentCoatIndex];
    for (const m of this.courierRig.coatMeshes) {
      m.material = mat;
    }
  }

  private resetWorldState(checkpointIdx: number): void {
    this.checkpointIndex = Math.max(0, Math.min(3, checkpointIdx));
    this.px = 0;
    this.pz =
      this.checkpointIndex === 0
        ? ROYAL_ROAD_START_Z
        : CHAPARKHANEH_Z[this.checkpointIndex - 1] - 10;
    this.jumpY = 0;
    this.jumpVel = 0;
    this.velX = 0;
    this.velZ = 0;
    this.speed = 0; // Horse stands still until the player presses a movement key!
    this.lateralVel = 0;
    this.horseYaw = 0;
    this.smoothedSteer = 0;
    this.camYaw = 0;
    this.camPitch = -0.04;
    this.captainDefeated = false;
    this.gateLockedHintCd = 0;
    this.sardisBarrierOpen = 0;
    this.world.sardisGateBarrier.position.y = 0;

    this.hp = this.maxHp;
    this.timeSinceDamage = 10;
    this.horseFatigue = 0;
    this.horseStamina = this.horseMaxStamina;
    this.horseWinded = false;
    this.arrows = this.maxArrows;
    this.hornBoostTimer = 0;
    this.hornCooldown = 0;
    this.scrollShowTimer = 0;
    this.elapsedTime = 0;
    this.daricCount = Math.max(0, this.checkpointIndex);
    this.kills = 0;
    this.relaysSwapped = this.checkpointIndex;
    this.canSwapHorse = false;
    this.activeCourtyardIdx = -1;
    this.dariusHandedOff = checkpointIdx > 0;
    this.world.darius.giftGroup.visible = checkpointIdx === 0;
    this.world.darius.rightArm.rotation.x = 0;
    this.world.satrap.rightArm.rotation.x = 0;
    this.announcedFork.clear();
    this.announcedNarration.clear();

    this.applyHorseCoat(this.checkpointIndex);

    // Reset Chaparkhaneh swap status & obstacles
    for (let i = 0; i < this.world.chaparkhanehs.length; i++) {
      const ch = this.world.chaparkhanehs[i];
      ch.swapped = i < this.checkpointIndex;
      const mat = ch.beaconRing.material as THREE.MeshBasicMaterial;
      mat.color.setHex(ch.swapped ? 0x4ade80 : 0xffd76a);
      mat.opacity = ch.swapped ? 0.25 : 0.65;
    }
    for (const obs of this.world.obstacles) {
      obs.cleared = false;
      obs.hit = false;
    }

    this.spawnAllEncounters();
  }

  /**
   * Populate mounted bandit/rebel squads & roadside archers along the entire continuous Royal Road.
   * Both Left (Storm Pass) & Right (Caravan Road) branches have enemies, with heavier ambushes on Right!
   */
  private spawnAllEncounters(): void {
    const addMounted = (
      spawnZ: number,
      x: number,
      role: RaiderRole,
      offsetX: number,
      _offsetZ: number,
      branch: RoyalBranch
    ) => {
      if (spawnZ > this.pz + 18) return; // Skip encounters already behind checkpoint
      const rig = createMountedRaiderRig(this.pal, role);
      rig.root.position.set(x, 0, spawnZ);
      rig.root.rotation.y = 0; // Faces +Z (straight toward the oncoming courier!)
      this.scene.add(rig.root);
      const maxHp = role === 'captain' ? 275 : role === 'lancer' ? 72 : 56;
      this.mountedEnemies.push({
        id: this.nextEnemyId++,
        role,
        rig,
        x,
        z: spawnZ,
        vx: 0,
        vz: 0,
        hp: maxHp,
        maxHp,
        alive: true,
        spawnZ,
        joustOffset: offsetX >= 0 ? 1.95 : -1.95,
        state: 'idle',
        attackCd: 0.65 + Math.random() * 0.6,
        rangedCd: 1.2 + Math.random() * 0.5,
        flashTimer: 0,
        fallTimer: 0,
        animPhase: Math.random() * Math.PI * 2,
        branch,
      });
    };

    const addRoadside = (x: number, y: number, z: number, branch: RoyalBranch) => {
      if (z > this.pz + 10) return;
      const rig = createRoadsideArcherRig(this.pal);
      rig.root.position.set(x, y, z);
      this.scene.add(rig.root);
      this.roadsideEnemies.push({
        id: this.nextEnemyId++,
        rig,
        x,
        y,
        z,
        hp: 44,
        maxHp: 44,
        alive: true,
        shootCd: 0.9 + Math.random() * 0.7,
        flashTimer: 0,
        fallTimer: 0,
        branch,
      });
    };

    // Main Susa Outskirts: vanguard scouting pair placed well clear of the Susa Palace Gate
    addMounted(-106, 3.0, 'lancer', 2.4, -7, 'main');
    addMounted(-120, -3.2, 'archer', -2.4, -10, 'main');

    // Fork 1 (Elamite Plains): Balanced trade-off!
    // Left Storm Pass (3 mounted + 3 cliff archers + heavy rockfalls) vs Right Imperial Caravan Road (faster paved road + supply bonus, 4 mounted + 2 archers)
    addMounted(-176, -13.6, 'lancer', -2.2, -6, 'weather');
    addMounted(-222, -10.2, 'archer', 2.4, -11, 'weather');
    addMounted(-262, -13.0, 'lancer', -2.1, -6, 'weather');
    addRoadside(-18.5, 0.9, -186, 'weather');
    addRoadside(-18.5, 1.0, -230, 'weather');
    addRoadside(-18.5, 0.8, -270, 'weather');

    addMounted(-164, 10.4, 'lancer', -2.2, -6, 'ambush');
    addMounted(-202, 14.2, 'archer', 2.4, -11, 'ambush');
    addMounted(-238, 10.6, 'lancer', -2.2, -5.5, 'ambush');
    addMounted(-272, 13.8, 'archer', 2.4, -10, 'ambush');
    addRoadside(18.6, 0.8, -190, 'ambush');
    addRoadside(18.6, 0.8, -252, 'ambush');

    // Zagros Main Approach & Tigris Bridge Raiders
    addMounted(-426, -2.8, 'lancer', -2.4, -6, 'main');
    addMounted(-446, 2.8, 'archer', 2.4, -11, 'main');
    addMounted(-492, -1.8, 'lancer', -2.2, -6, 'main');
    addRoadside(8.4, 0.9, -472, 'main');

    // Fork 2 (Zagros Rainstorm): Left Storm Pass (4 mounted + 3 cliff archers + landslides) vs Right Caravan Road (faster paved road + supply bonus, 4 mounted + 2 archers)
    addMounted(-580, -13.5, 'lancer', -2.3, -6, 'weather');
    addMounted(-628, -10.4, 'archer', 2.4, -11, 'weather');
    addMounted(-678, -13.2, 'lancer', -2.2, -6, 'weather');
    addMounted(-724, -10.6, 'archer', 2.3, -10, 'weather');
    addRoadside(-18.6, 1.3, -604, 'weather');
    addRoadside(-18.6, 1.4, -660, 'weather');
    addRoadside(-18.6, 1.2, -714, 'weather');

    addMounted(-582, 10.6, 'lancer', -2.3, -6, 'ambush');
    addMounted(-632, 14.2, 'archer', 2.4, -11, 'ambush');
    addMounted(-684, 10.6, 'lancer', -2.2, -5.5, 'ambush');
    addMounted(-734, 13.8, 'archer', 2.4, -10, 'ambush');
    addRoadside(18.6, 1.2, -616, 'ambush');
    addRoadside(18.6, 1.2, -708, 'ambush');

    // Euphrates Crossing Guard
    addMounted(-914, -2.5, 'lancer', -2.4, -6, 'main');
    addMounted(-930, 2.6, 'archer', 2.4, -10, 'main');

    // Fork 3 (Anatolian Night Fog): Left Storm Pass (4 mounted + 3 cliff archers + fog landslides) vs Right Caravan Road (faster paved road + supply bonus, 4 mounted + 2 archers)
    addMounted(-1008, -10.8, 'archer', 2.5, -11, 'weather');
    addMounted(-1056, -13.4, 'lancer', -2.3, -6, 'weather');
    addMounted(-1104, -10.6, 'lancer', 2.3, -6, 'weather');
    addMounted(-1148, -13.0, 'archer', -2.2, -10, 'weather');
    addRoadside(-18.6, 1.1, -1034, 'weather');
    addRoadside(-18.6, 1.0, -1090, 'weather');
    addRoadside(-18.6, 0.9, -1140, 'weather');

    addMounted(-1012, 10.8, 'lancer', -2.3, -6, 'ambush');
    addMounted(-1060, 14.2, 'archer', 2.4, -11, 'ambush');
    addMounted(-1108, 10.8, 'lancer', -2.2, -5.5, 'ambush');
    addMounted(-1156, 13.8, 'archer', 2.4, -10, 'ambush');
    addRoadside(18.6, 1.1, -1044, 'ambush');
    addRoadside(18.6, 1.1, -1132, 'ambush');

    // Final Dawn Sprint to the Satrapal Palace of Sardis: Rebel Captain + 4 Elite Armored Escorts + 2 Archers!
    addMounted(-1325, -3.2, 'lancer', -2.4, -6.5, 'main');
    addMounted(-1358, 3.2, 'archer', 2.4, -11, 'main');
    addMounted(-1398, -2.6, 'lancer', -2.3, -6, 'main');
    addMounted(-1436, 2.8, 'archer', 2.4, -10, 'main');
    addMounted(-1470, 0.0, 'captain', 2.0, -6.0, 'main');
    addRoadside(-8.2, 0.8, -1418, 'main');
    addRoadside(8.2, 0.8, -1458, 'main');
  }

  private clearDynamicEntities(): void {
    for (const e of this.mountedEnemies) this.scene.remove(e.rig.root);
    this.mountedEnemies = [];
    for (const a of this.roadsideEnemies) this.scene.remove(a.rig.root);
    this.roadsideEnemies = [];
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    this.projectiles = [];
    for (const d of this.bloodDrops) this.scene.remove(d.mesh);
    this.bloodDrops = [];
    for (const pool of this.bloodPools) this.scene.remove(pool);
    this.bloodPools = [];
  }

  private loop = (now: number): void => {
    this.animId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (this.mode === 'title') {
      this.updateTitleCamera(dt);
    } else if (this.mode === 'intro') {
      this.updateIntro(dt);
    } else if (this.mode === 'play') {
      this.updateGameplay(dt);
    } else if (this.mode === 'end') {
      this.updateEnding(dt);
    }

    this.updateAmbientWorld(dt);
    this.renderer.render(this.scene, this.camera);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  };

  private updateTitleCamera(dt: number): void {
    this.titleOrbitTime += dt;
    const zFocus = CHAPARKHANEH_Z[0];
    const ang = this.titleOrbitTime * 0.16;
    this.camera.position.set(Math.sin(ang) * 18, 9.5 + Math.sin(this.titleOrbitTime * 0.4) * 1.2, zFocus + 28 + Math.cos(ang) * 8);
    this.camera.lookAt(0, 4.2, zFocus - 2);
    this.updateBiomeAtmosphere(zFocus, 'clear', dt);
  }

  private updateIntro(dt: number): void {
    this.introTimer += dt;
    const caps = ROYAL_ROAD_STRINGS[this.language].introCaptions;
    while (this.introCaptionIdx < caps.length && this.introTimer >= caps[this.introCaptionIdx][0]) {
      this.showCaption(caps[this.introCaptionIdx][1], caps[this.introCaptionIdx][2] / 1000);
      this.introCaptionIdx++;
    }
    this.updateTimers(dt);
    this.updateBiomeAtmosphere(6, 'clear', dt);

    if (this.introTimer < 10.2) {
      // Phase 1 (0..10.2s): Real Achaemenid Empire Map overlay showing Susa -> Sardis Royal Road
      this.setMountVisibility(false);
      this.camera.position.set(3.2, 5.2, 13.5 - this.introTimer * 0.45);
      this.camera.lookAt(-4.8, 2.4, 6.2);
    } else {
      // Phase 2 (10.2..20.5s): 3D Susa Palace Royal Dispatch Ceremony with King Darius the Great!
      const t = this.introTimer - 10.2;
      this.mountGroup.visible = true;
      this.courierRig.swordRig.visible = false;
      this.courierRig.bowRig.visible = false;

      // Keep courier's Nisaean horse standing proudly at Susa Plaza (0, 6) facing down the Royal Road
      this.mountGroup.position.set(0, 2.42, ROYAL_ROAD_START_Z);
      this.mountGroup.rotation.set(0, 0, 0);
      this.courierRig.horseHeadPivot.rotation.set(Math.sin(t * 2.2) * 0.03, 0, 0);
      this.animateBannerCloth(t, 0.032, 5.5);

      // Animate King Darius gracefully extending his right arm holding the real Cylinder Seal & Gold Daric
      const reach = Math.min(1, t / 3.6);
      const easeReach = 1 - Math.pow(1 - reach, 3);
      this.world.darius.rightArm.rotation.x = -1.28 * easeReach;

      // At t = 4.4s (introTimer = 14.6s): Royal Handoff! Darius places the Seal & Daric into the courier's hand!
      if (!this.dariusHandedOff && t >= 4.4) {
        this.dariusHandedOff = true;
        this.world.darius.giftGroup.visible = false;
        this.daricCount = Math.max(1, this.daricCount);
        this.scrollShowTimer = 4.4;
        this.flashScreen(true, 0.65);
        this.audio.playChainsShatter();
        this.audio.playWarHorn();
      }

      // Display the courier proudly lifting the received Cylinder Seal & Gold Daric!
      if (this.scrollShowTimer > 0) {
        this.scrollShowTimer = Math.max(0, this.scrollShowTimer - dt);
        this.courierRig.scrollRig.visible = true;
        const p = Math.min(1, (4.4 - this.scrollShowTimer) / 0.65);
        this.courierRig.scrollRig.position.set(-0.08, -0.46 + p * 0.34, -0.58);
        this.courierRig.scrollRig.rotation.set(0.08, t * 0.6, 0.14);
      } else {
        this.courierRig.scrollRig.visible = false;
      }

      // Camera: Frame King Darius on Susa Dais (t 0..5.4s), then smoothly turn forward down the Royal Road (t 5.4..10.3s)
      this.camera.position.set(0, 2.42, ROYAL_ROAD_START_Z);
      if (t < 5.4) {
        const approach = Math.min(1, t / 4.2);
        this.camera.position.set(0.4 - approach * 0.9, 2.45, ROYAL_ROAD_START_Z + 0.35 - approach * 0.35);
        this.camera.lookAt(-5.15, 2.42, 6.2);
      } else {
        const turnP = Math.min(1, (t - 5.4) / 3.2);
        const s = turnP * turnP * (3 - 2 * turnP);
        const lookX = -5.15 * (1 - s);
        const lookY = 2.42 * (1 - s) + 2.1 * s;
        const lookZ = 6.2 * (1 - s) + -58 * s;
        this.camera.position.set(-0.5 * (1 - s), 2.42, ROYAL_ROAD_START_Z);
        this.camera.lookAt(lookX, lookY, lookZ);
      }
    }

    if (this.introTimer >= 20.5) {
      this.enterActiveGameplay();
      this.emitHud();
    }
  }

  private updateGameplay(dt: number): void {
    this.elapsedTime += dt;
    this.updateTimers(dt);

    const bounds = getRoadBoundsAt(this.pz, this.px);
    this.routeBranch = bounds.branch;
    this.forkAhead = bounds.forkAhead;
    this.activeCourtyardIdx = bounds.inCourtyardIndex;

    // Determine active biome weather (heavier on Left Storm Pass, lighter on Right Ambush Road)
    const activeWeather = this.computeWeatherAt(this.pz, this.routeBranch);
    this.weather = activeWeather;
    this.updateBiomeAtmosphere(this.pz, activeWeather, dt);

    // Check contextual narration & fork callouts
    this.checkRouteMilestones();

    // 1. Full 360-Degree Camera-Relative Manual Horse Control (Horse halts when no key is pressed)
    const fwdInput =
      (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) -
      (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) +
      (Math.abs(this.touchJoyY) > 0.16 ? -this.touchJoyY : 0);
    const strafeInput =
      (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) -
      (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) +
      (Math.abs(this.touchJoyX) > 0.12 ? this.touchJoyX : 0);
    const clampedFwd = Math.max(-1, Math.min(1, fwdInput));
    const clampedStrafe = Math.max(-1, Math.min(1, strafeInput));
    const wantsSprint =
      (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchSprint) &&
      !this.horseWinded;

    // Paved Right Caravan Road rewards couriers with faster highway gallop (+10%), whereas Left Storm Pass slows through wind & mud!
    const shortcutMult = this.routeBranch === 'ambush' ? 1.1 : this.routeBranch === 'weather' ? 0.96 : 1.0;
    const boostBonus = this.hornBoostTimer > 0 ? 7.2 : 0;
    const windPenalty =
      this.routeBranch === 'weather' && (activeWeather === 'sandstorm' || activeWeather === 'rainstorm')
        ? 0.91
        : 1.0;

    // Camera horizontal basis vectors so WASD always moves relative to where the player is looking!
    const fwdX = -Math.sin(this.camYaw);
    const fwdZ = -Math.cos(this.camYaw);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);

    let moveX = fwdX * clampedFwd + rightX * clampedStrafe;
    let moveZ = fwdZ * clampedFwd + rightZ * clampedStrafe;
    let inputMag = Math.hypot(moveX, moveZ);
    const hasInput = inputMag > 0.08;

    let targetVelX = 0;
    let targetVelZ = 0;

    if (hasInput) {
      if (inputMag > 1) {
        moveX /= inputMag;
        moveZ /= inputMag;
        inputMag = 1;
      }
      let maxTargetSpeed = (17.2 + boostBonus * 0.7) * shortcutMult * windPenalty;
      if (clampedFwd < -0.15) {
        // Backing up relative to camera view
        maxTargetSpeed = 9.5;
      } else if (clampedFwd <= 0.15) {
        // Pure lateral side-stepping
        maxTargetSpeed = (wantsSprint ? 15.2 : 11.8) * shortcutMult;
      } else if (wantsSprint) {
        // Full gallop in camera look direction
        maxTargetSpeed = (25.2 + boostBonus) * shortcutMult * windPenalty;
      }
      if (this.horseWinded && maxTargetSpeed > 8.4) {
        maxTargetSpeed = 8.4;
      }
      targetVelX = moveX * maxTargetSpeed * inputMag;
      targetVelZ = moveZ * maxTargetSpeed * inputMag;
    } else if (this.hornBoostTimer > 0) {
      const surgeSpd = Math.min(this.horseWinded ? 8.4 : 23.0 * shortcutMult, 23.0 * shortcutMult);
      targetVelX = fwdX * surgeSpd;
      targetVelZ = fwdZ * surgeSpd;
    }

    // Crosswind lateral push during Sandstorm / Rainstorm (only noticeable when moving)
    let crosswind = 0;
    const moveFactor = Math.min(1, this.speed / 8);
    if (activeWeather === 'sandstorm') {
      crosswind = Math.sin(this.elapsedTime * 1.3) * (this.routeBranch === 'weather' ? 3.2 : 1.2) * moveFactor;
    } else if (activeWeather === 'rainstorm') {
      crosswind = Math.cos(this.elapsedTime * 1.7) * (this.routeBranch === 'weather' ? 3.6 : 1.4) * moveFactor;
    }
    targetVelX += crosswind;

    const accelRate = hasInput ? 11.5 : 15.5;
    this.velX += (targetVelX - this.velX) * Math.min(1, accelRate * dt);
    this.velZ += (targetVelZ - this.velZ) * Math.min(1, accelRate * dt);

    this.speed = Math.hypot(this.velX, this.velZ);
    if (!hasInput && this.hornBoostTimer <= 0 && this.speed < 0.14) {
      this.velX = 0;
      this.velZ = 0;
      this.speed = 0;
    }
    this.lateralVel = this.velX;

    // Demanding Horse Stamina & Progressive Distance Fatigue (Right paved road saves horse stamina; Left rocky pass taxes horse!)
    if (this.speed > 5) {
      const fatigueRate = this.routeBranch === 'weather' ? 0.115 : this.routeBranch === 'ambush' ? 0.048 : 0.065;
      this.horseFatigue = Math.min(37, this.horseFatigue + this.speed * fatigueRate * dt);
    }
    const effectiveMaxStam = this.getEffectiveMaxStamina();
    const isGalloping = wantsSprint && this.speed > 17.5 && this.hornBoostTimer <= 0;
    const isFastCanter = !isGalloping && this.speed > 13.5 && this.hornBoostTimer <= 0;

    if (isGalloping) {
      const drainRate = this.routeBranch === 'weather' ? 34.0 : this.routeBranch === 'ambush' ? 18.5 : 23.0;
      this.horseStamina = Math.max(0, this.horseStamina - drainRate * dt);
      if (this.horseStamina <= 1) {
        this.horseWinded = true;
        this.showCallout(ROYAL_ROAD_STRINGS[this.language].callouts.horseWinded, 2.4);
      }
    } else if (isFastCanter) {
      const canterDrain =
        this.routeBranch === 'weather' && (activeWeather === 'sandstorm' || activeWeather === 'rainstorm')
          ? 7.2
          : 4.0;
      this.horseStamina = Math.max(0, this.horseStamina - canterDrain * dt);
      if (this.horseStamina <= 1) {
        this.horseWinded = true;
        this.showCallout(ROYAL_ROAD_STRINGS[this.language].callouts.horseWinded, 2.4);
      }
    } else {
      const regenRate = this.speed < 1.5 ? 13.5 : 4.2;
      this.horseStamina = Math.min(effectiveMaxStam, this.horseStamina + regenRate * dt);
      if (this.horseWinded && this.horseStamina >= effectiveMaxStam * 0.42) {
        this.horseWinded = false;
      }
    }
    if (this.horseStamina > effectiveMaxStam) {
      this.horseStamina = effectiveMaxStam;
    }

    // Gentle passive health regeneration after 3 seconds without taking a hit
    this.timeSinceDamage += dt;
    if (this.timeSinceDamage >= 3.0 && this.hp > 0 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + 2.5 * dt);
    }

    // Integrate 2D omnidirectional rider position
    this.px += this.velX * dt;
    this.pz += this.velZ * dt;
    // Prevent riding behind the Susa Palace Gate behind start
    if (this.pz > 17.5) {
      this.pz = 17.5;
      if (this.velZ > 0) this.velZ = 0;
    }

    // Sardis Gate Siege Portcullis: You MUST defeat the Rebel Captain to open the Gate of Sardis!
    if (this.gateLockedHintCd > 0) {
      this.gateLockedHintCd = Math.max(0, this.gateLockedHintCd - dt);
    }
    if (!this.captainDefeated && this.pz < -1539.5) {
      this.pz = -1539.5;
      if (this.velZ < 0) this.velZ = 0;
      if (this.gateLockedHintCd <= 0) {
        this.gateLockedHintCd = 2.6;
        this.showCallout(ROYAL_ROAD_STRINGS[this.language].callouts.sardisGateLocked, 2.5);
        this.audio.playChainsShatter();
      }
    }
    if (this.captainDefeated && this.sardisBarrierOpen < 1) {
      this.sardisBarrierOpen = Math.min(1, this.sardisBarrierOpen + dt * 0.68);
      this.world.sardisGateBarrier.position.y = this.sardisBarrierOpen * 8.4;
    }

    // Clamp cleanly to current road / fork / Chaparkhaneh courtyard bounds
    const nextBounds = getRoadBoundsAt(this.pz, this.px);
    if (this.px < nextBounds.minX) {
      this.px = nextBounds.minX;
      this.velX = Math.max(0, this.velX);
    } else if (this.px > nextBounds.maxX) {
      this.px = nextBounds.maxX;
      this.velX = Math.min(0, this.velX);
    }
    this.speed = Math.hypot(this.velX, this.velZ);
    this.lateralVel = this.velX;

    // Vertical parabolic jump physics
    if (this.jumpY > 0 || this.jumpVel > 0) {
      this.jumpY += this.jumpVel * dt;
      this.jumpVel -= 22.0 * dt;
      if (this.jumpY <= 0) {
        this.jumpY = 0;
        this.jumpVel = 0;
        this.audio.playStep(true, false, false);
      }
    }

    // Check Chaparkhaneh Courtyard Checkpoint & Swap Prompt
    if (nextBounds.inCourtyardIndex >= 0) {
      const idx = nextBounds.inCourtyardIndex;
      const ch = this.world.chaparkhanehs[idx];
      if (this.checkpointIndex < idx + 1) {
        this.checkpointIndex = idx + 1;
        this.showCallout(ROYAL_ROAD_STRINGS[this.language].callouts.checkpoint, 2.0);
      }
      this.canSwapHorse = !ch.swapped && Math.abs(this.pz - ch.zCenter) < 16.5;
    } else {
      this.canSwapHorse = false;
    }

    // Check Jumpable Road Obstacles
    this.checkObstacleCollisions();

    // Update Enemies, Projectiles & Blood
    this.updateMountedEnemies(dt);
    this.updateRoadsideEnemies(dt);
    this.updateProjectiles(dt);
    this.updateBloodDrops(dt);

    // Update Mounted Camera, Wide Dynamic FOV, Horse Head & Fluttering Achaemenid Flag
    this.updateRiderRigAndCamera(dt, clampedStrafe);

    // Hoofbeat rhythm (silent when horse is halted!)
    const absSpd = Math.abs(this.speed);
    if (this.jumpY <= 0.05 && absSpd > 1.2) {
      this.hoofTimer -= dt * Math.max(0.45, absSpd / 12);
      if (this.hoofTimer <= 0) {
        this.hoofTimer = 0.28;
        this.audio.playStep(true, absSpd > 18, false);
      }
    }

    // Ambience update
    const nearEnemy = this.mountedEnemies.some((e) => e.alive && Math.abs(e.z - this.pz) < 38);
    const dawnProgress = Math.max(0, Math.min(1, (-1240 - this.pz) / 300));
    this.audio.updateAmbience(dt, dawnProgress, nearEnemy, false);

    // Victory Condition: After defeating the Rebel Captain, thunder through the open Gate of Sardis!
    if (this.captainDefeated && this.pz <= ROYAL_ROAD_FINISH_Z) {
      this.triggerSardisVictory();
    }
  }

  private checkObstacleCollisions(): void {
    const str = ROYAL_ROAD_STRINGS[this.language];
    for (const obs of this.world.obstacles) {
      if (obs.hit) continue;
      const dz = this.pz - obs.z;
      if (Math.abs(dz) < 1.35 && Math.abs(this.px - obs.x) < obs.halfW) {
        if (this.jumpY >= obs.height * 0.72) {
          if (!obs.cleared) {
            obs.cleared = true;
            this.horseStamina = Math.min(this.horseMaxStamina, this.horseStamina + 5);
            this.showCallout(str.callouts.obstacleCleared, 1.1);
          }
        } else {
          // Rider clipped natural boulder/trunk — heavy stumble, sharp speed drop & steeper penalty on Storm Pass
          obs.hit = true;
          this.velX *= 0.28;
          this.velZ *= 0.28;
          this.speed = Math.hypot(this.velX, this.velZ);
          this.damagePlayer(this.routeBranch === 'weather' ? 24 : 16);
        }
      }
    }
  }

  private checkRouteMilestones(): void {
    const str = ROYAL_ROAD_STRINGS[this.language];

    // Fork entry notifications
    if (this.pz < -58 && !this.announcedNarration.has('fork1')) {
      this.announcedNarration.add('fork1');
      this.showCaption(str.narration.fork1Hint, 6.2);
    }
    if (this.pz < -328 && !this.announcedNarration.has('ch1')) {
      this.announcedNarration.add('ch1');
      this.showCaption(str.narration.chapar1Arrive, 5.5);
    }
    if (this.pz < -410 && !this.announcedNarration.has('zagros')) {
      this.announcedNarration.add('zagros');
      this.showCaption(str.narration.zagrosStorm, 5.8);
    }
    if (this.pz < -795 && !this.announcedNarration.has('ch2')) {
      this.announcedNarration.add('ch2');
      this.showCaption(str.narration.chapar2Arrive, 5.5);
    }
    if (this.pz < -905 && !this.announcedNarration.has('anatolia')) {
      this.announcedNarration.add('anatolia');
      this.showCaption(str.narration.anatoliaNight, 5.8);
    }
    if (this.pz < -1215 && !this.announcedNarration.has('ch3')) {
      this.announcedNarration.add('ch3');
      this.showCaption(str.narration.chapar3Arrive, 5.5);
    }
    if (this.pz < -1305 && !this.announcedNarration.has('sardis')) {
      this.announcedNarration.add('sardis');
      this.showCaption(str.narration.sardisSprint, 6.2);
    }

    // Callout & Caravan Road supply bonus when entering a chosen branch
    const forkIdx = this.pz < -940 ? 2 : this.pz < -510 ? 1 : 0;
    if ((this.routeBranch === 'weather' || this.routeBranch === 'ambush') && !this.announcedFork.has(forkIdx)) {
      this.announcedFork.add(forkIdx);
      if (this.routeBranch === 'ambush') {
        this.arrows = Math.min(this.maxArrows, this.arrows + 4);
        this.hp = Math.min(this.maxHp, this.hp + 18);
        this.daricCount += 1;
      }
      this.showCallout(
        this.routeBranch === 'weather' ? str.callouts.forkWeather : str.callouts.forkAmbush,
        3.0
      );
    }
  }

  private animateBannerCloth(time: number, windAmp: number, windFreq: number): void {
    const clothGeo = this.courierRig.bannerCloth.geometry;
    const posAttr = clothGeo.attributes.position as THREE.BufferAttribute;
    const base = this.courierRig.bannerBasePos;
    for (let i = 0; i < posAttr.count; i++) {
      const bx = base[i * 3];
      const by = base[i * 3 + 1];
      const factor = Math.max(0, bx / 0.72); // Normalized for 0.72 x 0.72 square Derafsh Shahbaz flag
      const wave =
        Math.sin(time * windFreq - bx * 8.2 + by * 2.1) * windAmp * factor +
        Math.cos(time * (windFreq * 1.45) - bx * 12.0) * (windAmp * 0.35) * factor;
      posAttr.setZ(i, wave);
    }
    posAttr.needsUpdate = true;
  }

  private updateRiderRigAndCamera(dt: number, steerInput: number): void {
    const absSpd = Math.abs(this.speed);
    // Dynamic wider FOV: 76° standstill/trot -> 85° full gallop / Karna horn surge
    const speedNorm = Math.max(0, Math.min(1, (absSpd - 8) / 20));
    const targetFov = 76 + speedNorm * 8.5 + (this.hornBoostTimer > 0 ? 2.5 : 0);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, 6 * dt);
      this.camera.updateProjectionMatrix();
    }

    // Calm horse breathing when halted vs rhythmic gallop bob when riding
    const movingRatio = Math.min(1, absSpd / 6);
    this.gallopPhase += dt * (2.2 + absSpd * 0.44);
    const idleBreath = Math.sin(this.elapsedTime * 2.1) * 0.012;
    const bobY =
      this.jumpY > 0.05
        ? 0
        : idleBreath * (1 - movingRatio) + Math.sin(this.gallopPhase * 2) * (0.032 + speedNorm * 0.055) * movingRatio;
    const bobX = this.jumpY > 0.05 ? 0 : Math.cos(this.gallopPhase) * 0.03 * movingRatio;

    // Smooth lateral steering input so A/D sidestepping feels calm and rock-steady (no wild head whip!)
    this.smoothedSteer += (steerInput - this.smoothedSteer) * Math.min(1, 6.5 * dt);

    // Orient horse heading smoothly across full 360° with the player's camera view + subtle A/D lean
    const desiredHorseYaw = this.camYaw - this.smoothedSteer * (0.05 + movingRatio * 0.04);
    let yawDiff = desiredHorseYaw - this.horseYaw;
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
    this.horseYaw += yawDiff * Math.min(1, (absSpd > 0.8 ? 9.0 : 6.0) * dt);

    // Position camera at rider eye height (2.42m atop Nisaean charger)
    this.camera.position.set(this.px + bobX, 2.42 + this.jumpY + bobY, this.pz);
    const euler = new THREE.Euler(this.camPitch, this.camYaw, -this.smoothedSteer * 0.012 * movingRatio, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);

    // Anchor horse body & Achaemenid saddle flag to mountGroup so it tracks 360° heading calmly!
    this.mountGroup.position.set(this.px, 2.42 + this.jumpY + bobY * 0.8, this.pz);
    this.mountGroup.rotation.set(this.jumpVel * 0.022, this.horseYaw, -this.smoothedSteer * 0.024 * movingRatio);

    // Sculpted horse head nodding gently when breathing or rhythmically with gallop (restrained yaw on A/D)
    this.courierRig.horseHeadPivot.rotation.x =
      idleBreath * 1.8 * (1 - movingRatio) + Math.sin(this.gallopPhase * 2 - 0.6) * (0.042 + speedNorm * 0.055) * movingRatio;
    this.courierRig.horseHeadPivot.rotation.y = -this.smoothedSteer * 0.055;

    // Animate fluttering authentic Square Derafsh Shahbaz flag cloth!
    const windFreq = 4.6 + absSpd * 0.52;
    const windAmp =
      0.024 + speedNorm * 0.072 + (this.weather === 'sandstorm' || this.weather === 'rainstorm' ? 0.038 : 0);
    this.animateBannerCloth(this.elapsedTime, windAmp, windFreq);

    // Right-hand Ornate Royal Akinakes Sword (Chapter I-caliber resting pose + diagonal cavalry cleave)
    if (this.swordTimer > 0) {
      this.swordTimer = Math.max(0, this.swordTimer - dt);
      const t = 1 - this.swordTimer / 0.32;
      const arc = Math.sin(t * Math.PI);
      this.courierRig.swordRig.position.set(
        0.5 - arc * 0.62 * this.swordSwingDir,
        -0.36 + arc * 0.16,
        -0.62 - arc * 0.24
      );
      this.courierRig.swordRig.rotation.set(
        -arc * 0.65,
        -0.18 + arc * 1.15 * this.swordSwingDir,
        0.1 + arc * 0.85 * this.swordSwingDir
      );
    } else {
      this.courierRig.swordRig.position.set(0.5, -0.36 + bobY * 0.4, -0.62);
      this.courierRig.swordRig.rotation.set(0, -0.18, 0.1);
    }

    // Persian Bow quick draw & release visual
    if (this.bowDrawTimer > 0) {
      this.bowDrawTimer = Math.max(0, this.bowDrawTimer - dt);
      this.courierRig.bowRig.visible = true;
      this.courierRig.swordRig.visible = false;
      const p = this.bowDrawTimer / 0.38;
      this.courierRig.bowRig.position.set(0.06, -0.18 - (1 - p) * 0.12, -0.68);
      this.courierRig.bowArrow.visible = p > 0.72;
    } else {
      this.courierRig.bowRig.visible = false;
      this.courierRig.swordRig.visible = true;
    }

    // Held Real Darius Cylinder Seal + Gold Daric display briefly after swapping horses
    if (this.scrollShowTimer > 0) {
      this.scrollShowTimer = Math.max(0, this.scrollShowTimer - dt);
      this.courierRig.scrollRig.visible = true;
      const lift = Math.sin(Math.min(1, this.scrollShowTimer / 1.45) * Math.PI);
      this.courierRig.scrollRig.position.set(-0.26, -0.5 + lift * 0.34, -0.66);
      this.courierRig.scrollRig.rotation.z = lift * 0.25;
    } else {
      this.courierRig.scrollRig.visible = false;
    }

    // Keep shadow-casting directional sun centered around the courier
    this.sunLight.position.set(this.px + 42, 68, this.pz + 32);
    this.sunLight.target.position.set(this.px, 0, this.pz - 18);
    this.sunLight.target.updateMatrixWorld();
  }

  private performCavalryCleave(): void {
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    let hitAny = false;

    for (const e of this.mountedEnemies) {
      if (!e.alive) continue;
      const toE = new THREE.Vector3(e.x - this.px, 0, e.z - this.pz);
      const dist = toE.length();
      if (dist <= 4.7) {
        toE.normalize();
        // Generous mounted cleave arc (can slash bandits riding beside your stirrups!)
        if (toE.dot(forward) > -0.15 || dist < 2.8) {
          hitAny = true;
          this.damageMountedEnemy(e, 28, false, new THREE.Vector3(e.x, 2.0, e.z));
        }
      }
    }

    for (const a of this.roadsideEnemies) {
      if (!a.alive) continue;
      const dist = Math.hypot(a.x - this.px, a.z - this.pz);
      if (dist <= 4.6) {
        hitAny = true;
        this.damageRoadsideEnemy(a, 32, false, new THREE.Vector3(a.x, a.y + 1.3, a.z));
      }
    }

    if (hitAny) {
      this.audio.playFleshHit();
    }
  }

  private damageMountedEnemy(e: MountedEnemy, dmg: number, isHeadshot: boolean, hitPos: THREE.Vector3): void {
    e.hp -= dmg;
    e.flashTimer = 0.16;
    this.spawnBloodSpray(hitPos, isHeadshot ? 8 : 5);
    this.addWoundMark(e.rig.riderTorso);
    this.setHitMarker(isHeadshot ? 'crit' : 'hit');
    this.audio.playFleshHit();

    if (e.hp <= 0) {
      e.alive = false;
      e.fallTimer = 0.01;
      e.rig.hpBarGroup.visible = false;
      this.kills++;
      this.spawnGroundBloodPool(e.x, e.z, 0.85);

      const str = ROYAL_ROAD_STRINGS[this.language];
      if (e.role === 'captain') {
        this.captainDefeated = true;
        this.daricCount += 2;
        this.showCallout(str.callouts.captainDefeated, 3.2);
        this.flashScreen(true, 0.72);
        this.audio.playChainsShatter();
        this.audio.playWarHorn();
      } else {
        this.showCallout(isHeadshot ? str.callouts.headshot : str.callouts.riderDown, 1.4);
      }
    } else {
      const ratio = Math.max(0, e.hp / e.maxHp);
      e.rig.hpFill.scale.x = ratio;
    }
  }

  private damageRoadsideEnemy(a: RoadsideEnemy, dmg: number, isHeadshot: boolean, hitPos: THREE.Vector3): void {
    a.hp -= dmg;
    a.flashTimer = 0.16;
    this.spawnBloodSpray(hitPos, isHeadshot ? 7 : 4);
    this.addWoundMark(a.rig.torso);
    this.setHitMarker(isHeadshot ? 'crit' : 'hit');
    this.audio.playFleshHit();

    if (a.hp <= 0) {
      a.alive = false;
      a.fallTimer = 0.01;
      a.rig.hpBarGroup.visible = false;
      this.kills++;
      this.spawnGroundBloodPool(a.x, a.z, 0.7);
      const str = ROYAL_ROAD_STRINGS[this.language];
      this.showCallout(isHeadshot ? str.callouts.headshot : str.callouts.riderDown, 1.3);
    } else {
      a.rig.hpFill.scale.x = Math.max(0, a.hp / a.maxHp);
    }
  }

  private isEnemyInPlayerBranchAndSight(
    enemyBranch: RoyalBranch,
    ex: number,
    _ez: number
  ): boolean {
    // Strictly block enemies on the opposite parallel fork branch from seeing or shooting across the ridge
    if (enemyBranch !== 'main') {
      if (this.routeBranch !== 'main' && this.routeBranch !== enemyBranch) return false;
      if (enemyBranch === 'weather' && this.px > 1.5) return false;
      if (enemyBranch === 'ambush' && this.px < -1.5) return false;
      if (Math.abs(ex - this.px) > 13.5) return false;
    } else if (Math.abs(ex - this.px) > 16.0) {
      return false;
    }
    return true;
  }

  private updateMountedEnemies(dt: number): void {
    const lowVis = this.weather === 'fog' || this.weather === 'sandstorm' || this.weather === 'rainstorm';
    const detectRange = lowVis ? 42 : 52;
    const archerRange = lowVis ? 32 : 38;

    for (const e of this.mountedEnemies) {
      if (!e.alive) {
        if (e.fallTimer > 0 && e.fallTimer < 1.1) {
          e.fallTimer += dt * 2.4;
          const t = Math.min(1, e.fallTimer);
          e.rig.riderTorso.rotation.z = t * 1.45;
          e.rig.riderTorso.position.y = 1.72 - t * 1.15;
          e.rig.horseBody.position.x += dt * 4.5 * (e.joustOffset >= 0 ? 1 : -1);
          e.rig.root.position.set(e.x, 0, e.z);
        }
        continue;
      }

      if (e.flashTimer > 0) {
        e.flashTimer = Math.max(0, e.flashTimer - dt);
        for (const m of e.rig.hitMaterials) {
          m.emissive.setHex(e.flashTimer > 0 ? 0x6b1414 : 0x000000);
        }
      }

      // Strictly skip enemies in the other parallel fork branch or across the ridge
      if (!this.isEnemyInPlayerBranchAndSight(e.branch, e.x, e.z)) continue;

      const dz = e.z - this.pz; // Negative = ahead of courier, Positive = behind courier
      if (e.state === 'idle') {
        // Wait facing +Z (looking down the road) until the courier actually rides within sight range
        e.rig.root.rotation.y = 0;
        e.rig.hpBarGroup.lookAt(this.camera.position);
        const capDetect = e.role === 'captain' ? 70 : detectRange;
        if (dz < 14 && dz > -capDetect) {
          e.state = 'charge';
        }
        continue;
      }

      // Regular raiders disengage if left far behind — but the Rebel Captain NEVER disengages!
      if (e.role !== 'captain' && dz > 34) continue;

      const bounds = getRoadBoundsAt(e.z, e.x);
      let targetVx = 0;
      let targetVz = 0;

      if (e.role === 'captain') {
        // FORMIDABLE BOSS AI: Strong relentless pursuit & cutting off the courier in front of Sardis Gate
        if (e.state === 'charge') {
          targetVz = 17.5;
          const desiredX = Math.max(
            bounds.minX + 1.0,
            Math.min(bounds.maxX - 1.0, this.px + e.joustOffset * 0.85)
          );
          targetVx = Math.max(-7.6, Math.min(7.6, (desiredX - e.x) * 2.5));
          if (dz > 11) {
            e.state = 'wheel';
            e.joustOffset = -e.joustOffset;
          }
        } else {
          // High-speed pursuit at 21.0 m/s to wheel back and intercept the courier
          targetVz = -21.0;
          const desiredX = Math.max(
            bounds.minX + 1.0,
            Math.min(bounds.maxX - 1.0, this.px + e.joustOffset * 1.1)
          );
          targetVx = Math.max(-7.4, Math.min(7.4, (desiredX - e.x) * 2.25));
          // Keep Captain cleanly in front of the Sardis Gate portcullis
          if (dz < -20 || e.z < -1536) {
            e.state = 'charge';
          }
        }
      } else if (e.state === 'charge') {
        // HEAD-ON CHARGE straight toward the courier (+Z)!
        const chargeSpeed = e.role === 'lancer' ? 13.8 : 11.2;
        targetVz = chargeSpeed;
        const desiredX = Math.max(
          bounds.minX + 1.0,
          Math.min(bounds.maxX - 1.0, this.px + e.joustOffset)
        );
        targetVx = Math.max(-7.5, Math.min(7.5, (desiredX - e.x) * 2.4));

        // Once the raider thunders past the courier (14m behind), switch to wheel-around state
        if (dz > 14) {
          e.state = 'wheel';
          e.joustOffset = -e.joustOffset;
        }
      } else {
        // WHEEL-AROUND: If the courier slowed down, stopped, or turned back, wheel around to charge again!
        if (-this.velZ < 9.5 && dz < 36) {
          targetVz = -14.5;
          const desiredX = Math.max(
            bounds.minX + 1.1,
            Math.min(bounds.maxX - 1.1, this.px + e.joustOffset * 1.45)
          );
          targetVx = Math.max(-6.5, Math.min(6.5, (desiredX - e.x) * 2.0));
          if (dz < -24) {
            e.state = 'charge';
          }
        } else {
          // Courier galloped past at full speed — raider slows down behind
          targetVz = 3.5;
          targetVx = 0;
        }
      }

      const accel = e.role === 'captain' ? 6.1 : 5.5;
      e.vx += (targetVx - e.vx) * Math.min(1, accel * dt);
      e.vz += (targetVz - e.vz) * Math.min(1, accel * dt);
      e.x += e.vx * dt;
      e.z += e.vz * dt;
      if (e.role === 'captain' && e.z < -1538) {
        e.z = -1538;
        if (e.vz < 0) e.vz = 0;
      }

      const nextB = getRoadBoundsAt(e.z, e.x);
      e.x = Math.max(nextB.minX + 0.9, Math.min(nextB.maxX - 0.9, e.x));
      e.rig.root.position.set(e.x, 0, e.z);

      // Smoothly orient horse & rider directly in their travel direction (facing +Z head-on during charge!)
      const spd = Math.hypot(e.vx, e.vz);
      if (spd > 0.6) {
        const desiredYaw = Math.atan2(e.vx, e.vz);
        let diff = desiredYaw - e.rig.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        e.rig.root.rotation.y += diff * Math.min(1, 7.5 * dt);
      }

      e.rig.hpBarGroup.lookAt(this.camera.position);

      // Multi-segment sculpted horse legs gallop animation
      e.animPhase += dt * (6.5 + spd * 0.42);
      e.rig.legs[0].rotation.x = Math.sin(e.animPhase) * 0.62;
      e.rig.legs[1].rotation.x = Math.sin(e.animPhase + 0.85) * 0.62;
      e.rig.legs[2].rotation.x = -Math.sin(e.animPhase) * 0.62;
      e.rig.legs[3].rotation.x = -Math.sin(e.animPhase + 0.85) * 0.62;
      e.rig.horseBody.position.y = Math.abs(Math.sin(e.animPhase)) * 0.14;

      // Turn rider upper torso slightly toward courier while charging
      const worldToPlayer = Math.atan2(this.px - e.x, this.pz - e.z);
      let relTorso = worldToPlayer - e.rig.root.rotation.y;
      while (relTorso > Math.PI) relTorso -= Math.PI * 2;
      while (relTorso < -Math.PI) relTorso += Math.PI * 2;
      e.rig.riderTorso.rotation.y = Math.max(-0.85, Math.min(0.85, relTorso * 0.55));

      // Combat attacks while charging head-on (balanced damage & formidable dual-weapon Captain boss)
      e.attackCd -= dt;
      e.rangedCd -= dt;
      const dist = Math.hypot(e.x - this.px, e.z - this.pz);
      if (e.role === 'archer') {
        if (e.attackCd <= 0 && dist < archerRange && dist > 6 && dz < 6) {
          e.attackCd = 1.85 + Math.random() * 0.6;
          this.fireEnemyArrow(new THREE.Vector3(e.x, 2.35, e.z));
        }
      } else if (e.role === 'captain') {
        // Boss Couched Gilded Lance Strike (strong impact + slight horse stagger)
        if (dist < 4.5 && e.attackCd <= 0) {
          e.attackCd = 1.25;
          e.rig.weaponArm.rotation.x = -0.95;
          this.velZ *= 0.68;
          this.velX *= 0.68;
          this.damagePlayer(20);
        } else {
          e.rig.weaponArm.rotation.x += (0 - e.rig.weaponArm.rotation.x) * Math.min(1, 6 * dt);
        }
        // Boss War-Bow Volleys at medium-long range
        if (e.rangedCd <= 0 && dist >= 9 && dist < 42) {
          e.rangedCd = 1.85 + Math.random() * 0.45;
          this.fireEnemyArrow(new THREE.Vector3(e.x, 2.6, e.z));
        }
      } else {
        // Lancer thrusts couched lance as they thunder past your stirrups!
        if (dist < 4.2 && e.attackCd <= 0) {
          e.attackCd = 1.65;
          e.rig.weaponArm.rotation.x = -0.88;
          this.damagePlayer(14);
        } else {
          e.rig.weaponArm.rotation.x += (0 - e.rig.weaponArm.rotation.x) * Math.min(1, 6 * dt);
        }
      }
    }
  }

  private updateRoadsideEnemies(dt: number): void {
    const lowVis = this.weather === 'fog' || this.weather === 'sandstorm' || this.weather === 'rainstorm';
    const awarenessRange = lowVis ? 36 : 44;
    const shootRange = lowVis ? 30 : 36;

    for (const a of this.roadsideEnemies) {
      if (!a.alive) {
        if (a.fallTimer > 0 && a.fallTimer < 1.0) {
          a.fallTimer += dt * 2.8;
          a.rig.root.rotation.x = Math.min(1, a.fallTimer) * 1.48;
        }
        continue;
      }

      if (a.flashTimer > 0) {
        a.flashTimer = Math.max(0, a.flashTimer - dt);
        for (const m of a.rig.hitMaterials) {
          m.emissive.setHex(a.flashTimer > 0 ? 0x6b1414 : 0x000000);
        }
      }

      // Never allow roadside archers on the opposite fork branch to detect or shoot across the ridge!
      if (!this.isEnemyInPlayerBranchAndSight(a.branch, a.x, a.z)) continue;

      const dist = Math.hypot(a.x - this.px, a.z - this.pz);
      if (dist > awarenessRange) continue;
      a.rig.root.lookAt(this.px, a.y, this.pz);
      a.rig.hpBarGroup.lookAt(this.camera.position);

      a.shootCd -= dt;
      if (a.shootCd <= 0 && dist < shootRange && a.z < this.pz + 6) {
        a.shootCd = 1.95 + Math.random() * 0.65;
        this.fireEnemyArrow(new THREE.Vector3(a.x, a.y + 1.55, a.z));
      }
    }
  }

  private fireEnemyArrow(origin: THREE.Vector3): void {
    // Fair predictive lead & arrow velocity so skilled dodging/counter-archery is rewarded
    const dist = Math.hypot(origin.x - this.px, origin.z - this.pz);
    const flightT = Math.min(0.8, dist / 46);
    const target = new THREE.Vector3(
      this.px + this.velX * flightT * 0.55 + (Math.random() - 0.5) * 1.15,
      2.1 + this.jumpY,
      this.pz + this.velZ * flightT * 0.65
    );
    const dir = target.sub(origin).normalize();
    const mesh = createArrowMesh(this.pal, true);
    mesh.position.copy(origin);
    mesh.lookAt(origin.clone().add(dir));
    this.scene.add(mesh);

    this.projectiles.push({
      mesh,
      pos: origin.clone(),
      vel: dir.multiplyScalar(46),
      fromEnemy: true,
      life: 2.2,
    });
    this.audio.playBowShoot();
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.vel.y -= 5.2 * dt;
      p.pos.addScaledVector(p.vel, dt);
      p.mesh.position.copy(p.pos);
      p.mesh.lookAt(p.pos.clone().add(p.vel));

      let remove = p.life <= 0 || p.pos.y <= 0.05;

      if (!remove && p.fromEnemy) {
        const dx = p.pos.x - this.px;
        const dy = p.pos.y - (2.15 + this.jumpY);
        const dz = p.pos.z - this.pz;
        if (dx * dx + dy * dy + dz * dz < 1.25 * 1.25) {
          // Balanced arrow damage (11 HP per hit)
          this.damagePlayer(11);
          remove = true;
        }
      } else if (!remove && !p.fromEnemy) {
        // Check hit on mounted raiders
        for (const e of this.mountedEnemies) {
          if (!e.alive) continue;
          const horiz = Math.hypot(p.pos.x - e.x, p.pos.z - e.z);
          if (horiz < 1.45 && p.pos.y > 0.7 && p.pos.y < 3.1) {
            const isHead = p.pos.y > 2.35;
            this.damageMountedEnemy(e, isHead ? 56 : 26, isHead, p.pos.clone());
            remove = true;
            break;
          }
        }
        // Check hit on roadside archers
        if (!remove) {
          for (const a of this.roadsideEnemies) {
            if (!a.alive) continue;
            const horiz = Math.hypot(p.pos.x - a.x, p.pos.z - a.z);
            if (horiz < 1.1 && p.pos.y > a.y && p.pos.y < a.y + 2.15) {
              const isHead = p.pos.y > a.y + 1.45;
              this.damageRoadsideEnemy(a, isHead ? 45 : 30, isHead, p.pos.clone());
              remove = true;
              break;
            }
          }
        }
      }

      if (remove) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private damagePlayer(amount: number): void {
    if (this.mode !== 'play') return;
    this.hp = Math.max(0, this.hp - amount);
    this.timeSinceDamage = 0;
    this.flashScreen(false, 0.78);
    this.audio.playPlayerHurt();

    if (this.hp <= 0) {
      this.mode = 'dead';
      this.exitPointerLock();
      this.emitHud();
    }
  }

  private spawnBloodSpray(origin: THREE.Vector3, count: number): void {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.bloodDropGeo, this.bloodDropMat);
      m.position.copy(origin);
      this.scene.add(m);
      this.bloodDrops.push({
        mesh: m,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 4.5,
          1.2 + Math.random() * 2.8,
          (Math.random() - 0.5) * 4.5
        ),
        life: 0.42 + Math.random() * 0.2,
        maxLife: 0.6,
      });
    }
  }

  private addWoundMark(target: THREE.Group): void {
    if (target.children.length > 12) return;
    const mark = new THREE.Mesh(new THREE.SphereGeometry(0.055, 5, 5), this.woundMat);
    mark.scale.set(1.3, 0.7, 0.5);
    mark.position.set((Math.random() - 0.5) * 0.24, 0.35 + Math.random() * 0.28, -0.18);
    target.add(mark);
  }

  private spawnGroundBloodPool(x: number, z: number, radius: number): void {
    if (this.bloodPools.length > 26) {
      const oldest = this.bloodPools.shift();
      if (oldest) this.scene.remove(oldest);
    }
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), this.bloodPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.rotation.z = Math.random() * Math.PI * 2;
    pool.position.set(x, 0.06, z);
    this.scene.add(pool);
    this.bloodPools.push(pool);
  }

  private updateBloodDrops(dt: number): void {
    for (let i = this.bloodDrops.length - 1; i >= 0; i--) {
      const d = this.bloodDrops[i];
      d.life -= dt;
      d.vel.y -= 12.5 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      if (d.life <= 0 || d.mesh.position.y <= 0.04) {
        this.scene.remove(d.mesh);
        this.bloodDrops.splice(i, 1);
      }
    }
  }

  private computeWeatherAt(z: number, branch: RoyalBranch): RoyalWeather {
    if (z < -120 && z > -310) {
      return branch === 'weather' || z < -165 ? 'sandstorm' : 'clear';
    }
    if (z < -515 && z > -790) {
      return 'rainstorm';
    }
    if (z < -940 && z > -1210) {
      return 'fog';
    }
    return 'clear';
  }

  private updateBiomeAtmosphere(z: number, weather: RoyalWeather, dt: number): void {
    // Target sky, fog, sun color & fog density by biome + weather
    const targetSky = new THREE.Color();
    const targetFog = new THREE.Color();
    let targetDensity = 0.0046;
    let sunInt = 2.2;

    if (z > -390) {
      // Sunlit Elamite Plains -> Golden Sandstorm
      if (weather === 'sandstorm') {
        targetSky.setHex(0xc99352);
        targetFog.setHex(0xc48c4c);
        targetDensity = this.routeBranch === 'weather' ? 0.0155 : 0.0092;
        sunInt = 1.65;
      } else {
        targetSky.setHex(0x88b7df);
        targetFog.setHex(0xdcb984);
        targetDensity = 0.0044;
        sunInt = 2.3;
      }
    } else if (z > -860) {
      // Zagros Mountains -> Storm Rain Dusk
      if (weather === 'rainstorm') {
        targetSky.setHex(0x303c4e);
        targetFog.setHex(0x3a4659);
        targetDensity = this.routeBranch === 'weather' ? 0.015 : 0.0095;
        sunInt = 1.05;
      } else {
        targetSky.setHex(0x647996);
        targetFog.setHex(0x7c8696);
        targetDensity = 0.006;
        sunInt = 1.5;
      }
    } else if (z > -1260) {
      // Euphrates & Anatolian Night Fog
      targetSky.setHex(0x111a33);
      targetFog.setHex(weather === 'fog' ? 0x1e2c48 : 0x16213b);
      targetDensity = weather === 'fog' ? (this.routeBranch === 'weather' ? 0.0185 : 0.0125) : 0.0085;
      sunInt = 0.72;
    } else {
      // Radiant Lydian Dawn over Sardis!
      targetSky.setHex(0xe89c62);
      targetFog.setHex(0xe6ac74);
      targetDensity = 0.0042;
      sunInt = 2.45;
    }

    this.skyColor.lerp(targetSky, Math.min(1, 2.2 * dt));
    this.fogColor.lerp(targetFog, Math.min(1, 2.2 * dt));
    (this.scene.background as THREE.Color).copy(this.skyColor);
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color.copy(this.fogColor);
    fog.density += (targetDensity - fog.density) * Math.min(1, 2.5 * dt);
    this.sunLight.intensity += (sunInt - this.sunLight.intensity) * Math.min(1, 2.5 * dt);

    // Update weather particle curtain around camera
    const posAttr = this.weatherPoints.geometry.attributes.position as THREE.BufferAttribute;
    const isStorm = weather === 'sandstorm' || weather === 'rainstorm' || weather === 'fog';
    const targetOp =
      weather === 'rainstorm'
        ? this.routeBranch === 'weather'
          ? 0.78
          : 0.45
        : weather === 'sandstorm'
          ? this.routeBranch === 'weather'
            ? 0.65
            : 0.35
          : weather === 'fog'
            ? 0.38
            : 0.0;
    this.weatherMat.opacity += (targetOp - this.weatherMat.opacity) * Math.min(1, 3 * dt);

    if (weather === 'rainstorm') {
      this.weatherMat.color.setHex(0xbcd2eb);
      this.weatherMat.size = 0.2;
    } else if (weather === 'sandstorm') {
      this.weatherMat.color.setHex(0xddb06d);
      this.weatherMat.size = 0.32;
    } else {
      this.weatherMat.color.setHex(0xa8bdd6);
      this.weatherMat.size = 0.55;
    }

    if (isStorm || this.weatherMat.opacity > 0.03) {
      const cx = this.camera.position.x;
      const cz = this.camera.position.z;
      const vx = weather === 'sandstorm' ? 18 : weather === 'rainstorm' ? 6 : 2.2;
      const vy = weather === 'rainstorm' ? -26 : weather === 'sandstorm' ? -2.2 : -0.6;
      const vz = 10 + this.speed * 0.5;

      for (let i = 0; i < this.weatherCount; i++) {
        let wx = posAttr.getX(i) + vx * dt;
        let wy = posAttr.getY(i) + vy * dt;
        let wz = posAttr.getZ(i) + vz * dt;

        if (wx - cx > 24) wx -= 48;
        if (wx - cx < -24) wx += 48;
        if (wy < 0.2) wy += 13.5;
        if (wz - cz > 16) wz -= 56;
        if (wz - cz < -40) wz += 56;

        posAttr.setXYZ(i, wx, wy, wz);
      }
      posAttr.needsUpdate = true;
    }
  }

  private updateAmbientWorld(dt: number): void {
    const t = performance.now() * 0.001;
    // Shimmering Tigris & Euphrates rivers
    this.tx.riverWater.offset.x += dt * 0.08;

    // Gentle pulse on Chaparkhaneh relay beacons & courtyard lanterns
    for (const ch of this.world.chaparkhanehs) {
      if (!ch.swapped) {
        const s = 1 + Math.sin(t * 4.2 + ch.stationIndex) * 0.07;
        ch.beaconRing.scale.set(s, s, 1);
      }
      for (const lg of ch.lanternGlows) {
        const sc = 2.4 + Math.sin(t * 7.5 + lg.position.z) * 0.22;
        lg.scale.set(sc, sc, 1);
      }
    }

    // Subtle sway on world banners (wall-mounted banners billow strictly outward away from masonry!)
    for (let i = 0; i < this.world.worldBanners.length; i++) {
      const b = this.world.worldBanners[i];
      if (b.userData.wallMounted) {
        b.rotation.x = -(0.02 + Math.abs(Math.sin(t * 2.5 + i)) * 0.075);
      } else {
        b.rotation.y = Math.sin(t * 3.2 + i) * 0.14;
      }
    }
  }

  private triggerSardisVictory(): void {
    this.mode = 'end';
    this.endTimer = 0;
    this.endCaptionIdx = 0;
    this.exitPointerLock();
    this.setMountVisibility(false);
    this.clearDynamicEntities();
    this.world.showcase.group.visible = false; // Appears once presented atop the Satrap's marble altar!
    this.world.satrap.rightArm.rotation.x = 0;
    this.audio.playWarHorn();
    this.flashScreen(true, 0.85);
    this.showCaption(ROYAL_ROAD_STRINGS[this.language].narration.sardisDelivered, 4.5);
    this.emitHud();
  }

  private updateEnding(dt: number): void {
    this.endTimer += dt;
    this.updateTimers(dt);

    const caps = ROYAL_ROAD_STRINGS[this.language].endingCaptions;
    while (this.endCaptionIdx < caps.length && this.endTimer >= caps[this.endCaptionIdx][0]) {
      this.showCaption(caps[this.endCaptionIdx][1], caps[this.endCaptionIdx][2] / 1000);
      this.endCaptionIdx++;
    }

    this.updateBiomeAtmosphere(-1550, 'clear', dt);
    this.audio.updateAmbience(dt, 1, false, true);

    // Phase 1 (0..6.8s): Ride triumphantly through the Gate of Sardis down the crimson-carpeted Apadana
    // Courtyard past Double-Bull Columns, blazing fire-altars & Persian Immortals to Satrap Artaphernes!
    // Phase 2 (6.8..21.5s): Present the Royal Cylinder Seal & Gold Daric atop the Satrap's marble altar
    // framed cleanly against Satrap Artaphernes, Winged Sun-Disc Relief & Square Derafsh Shahbaz banners!
    const sc = this.world.showcase;
    const satrapReach = Math.min(1, Math.max(0, (this.endTimer - 2.6) / 3.0));
    this.world.satrap.rightArm.rotation.x = -1.18 * (1 - Math.pow(1 - satrapReach, 3));

    if (this.endTimer >= 5.2 && !sc.group.visible) {
      sc.group.visible = true;
      this.flashScreen(true, 0.55);
      this.audio.playChainsShatter();
    }

    if (sc.group.visible) {
      sc.coinGroup.rotation.y += dt * 1.05;
      sc.sealGroup.rotation.y -= dt * 0.82;
      sc.coinGroup.position.y = 0.25 + Math.sin(this.endTimer * 2.1) * 0.1;
      sc.sealGroup.position.y = 0.25 + Math.cos(this.endTimer * 1.9) * 0.1;
    }

    if (this.endTimer < 6.8) {
      const p = this.endTimer / 6.8;
      const ease = p * p * (3 - 2 * p);
      this.camera.position.set(
        Math.sin(p * Math.PI) * 2.8,
        4.4 - ease * 0.5,
        -1536 - ease * 26.5
      );
      this.camera.lookAt(0, 4.6 + ease * 0.4, -1580);
    } else {
      const orbit = (this.endTimer - 6.8) * 0.2;
      this.camera.position.set(Math.sin(orbit) * 2.4, 4.35, -1562.2);
      this.camera.lookAt(0, 4.65, -1575.5);
    }

    if (this.endTimer >= 21.5) {
      this.mode = 'fin';
      this.emitHud();
    }
  }

  private updateTimers(dt: number): void {
    if (this.swordCd > 0) this.swordCd = Math.max(0, this.swordCd - dt);
    if (this.bowCd > 0) this.bowCd = Math.max(0, this.bowCd - dt);
    if (this.hornBoostTimer > 0) this.hornBoostTimer = Math.max(0, this.hornBoostTimer - dt);
    if (this.hornCooldown > 0) this.hornCooldown = Math.max(0, this.hornCooldown - dt);
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 2.4);
    if (this.hitMarkerTimer > 0) {
      this.hitMarkerTimer -= dt;
      if (this.hitMarkerTimer <= 0) this.hitMarker = 'none';
    }
    if (this.captionTimer > 0) {
      this.captionTimer -= dt;
      if (this.captionTimer <= 0) this.caption = '';
    }
    if (this.calloutTimer > 0) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) this.callout = '';
    }
  }

  private showCaption(text: string, sec: number): void {
    this.caption = text;
    this.captionTimer = sec;
  }

  private showCallout(text: string, sec: number): void {
    this.callout = text;
    this.calloutTimer = sec;
  }

  private flashScreen(gold: boolean, intensity: number): void {
    this.hitFlashGold = gold;
    this.hitFlash = intensity;
  }

  private setHitMarker(type: HitMarkerType): void {
    this.hitMarker = type;
    this.hitMarkerTimer = 0.22;
  }

  private getObjectiveIndex(): number {
    if (this.pz > CHAPARKHANEH_Z[0]) return 0;
    if (this.pz > CHAPARKHANEH_Z[1]) return 1;
    if (this.pz > CHAPARKHANEH_Z[2]) return 2;
    return 3;
  }

  private emitHud(): void {
    const distDone = Math.max(0, Math.min(ROYAL_ROAD_TOTAL_DIST, Math.round(ROYAL_ROAD_START_Z - this.pz)));
    const speedKmh = Math.round(Math.abs(this.speed) * 3.6);

    this.onHudUpdate({
      chapter: 4,
      mode: this.mode,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      stamina: Math.round(this.horseStamina),
      maxStamina: this.horseMaxStamina,
      horseStamina: Math.round(this.horseStamina),
      horseMaxStamina: this.horseMaxStamina,
      speedKmh,
      distanceDone: distDone,
      totalDistance: ROYAL_ROAD_TOTAL_DIST,
      relayIndex: this.relaysSwapped,
      relaysTotal: 3,
      canSwapHorse: this.canSwapHorse,
      weather: this.weather,
      routeBranch: this.routeBranch,
      forkAhead: this.forkAhead,
      daricCount: this.daricCount,
      hornReady: this.hornCooldown <= 0,
      royalMapVisible: this.mode === 'intro' && this.introTimer < 10.2,
      royalMapTime: this.introTimer,
      daricShowcase: this.mode === 'end' && this.endTimer >= 6.5,
      elapsedTime: Math.round(this.elapsedTime),
      detection: 0,
      alerted: false,
      sneaking: false,
      sprinting: this.speed > 18,
      mounted: true,
      spears: 0,
      maxSpears: 0,
      arrows: this.arrows,
      maxArrows: this.maxArrows,
      alliesAlive: 0,
      alliesTotal: 0,
      kills: this.kills,
      stealthKills: 0,
      objectiveIndex: this.getObjectiveIndex(),
      checkpointIndex: this.checkpointIndex,
      bossVisible: false,
      bossHp: 0,
      bossMaxHp: 1,
      bossPhase: 1,
      bossGuarding: false,
      bossBroken: false,
      bossTelegraph: '',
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
      behistunShowcase: false,
      muted: this.audio.isMuted(),
    });
  }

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
      // ignore in restricted environments
    }
  }

  private exitPointerLock(): void {
    try {
      if (document.pointerLockElement && document.exitPointerLock) {
        document.exitPointerLock();
      }
    } catch {
      // ignore
    }
  }

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handlePointerLockChange = (): void => {
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    this.emitHud();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.keys.add(e.code);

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

    if (e.code === 'Space') {
      e.preventDefault();
      this.triggerJump();
    } else if (e.code === 'KeyQ') {
      this.triggerBowShot();
    } else if (e.code === 'KeyE') {
      this.triggerHorseSwap();
    } else if (e.code === 'KeyF') {
      this.triggerHorn();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleMouseMove = (e: MouseEvent): void => {
    if (this.mode !== 'play' || !this.pointerLocked) return;
    this.camYaw -= e.movementX * 0.0022;
    this.camPitch = Math.max(-0.48, Math.min(0.42, this.camPitch - e.movementY * 0.0019));
  };

  private handleMouseDown = (e: MouseEvent): void => {
    if (this.mode !== 'play') return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button')) return;

    if (!this.pointerLocked) {
      this.requestPointerLock();
      return;
    }

    if (e.button === 0) {
      this.triggerSwordAttack();
    } else if (e.button === 2) {
      this.triggerBowShot();
    }
  };

  private handleContextMenu = (e: MouseEvent): void => {
    if (this.mode === 'play') e.preventDefault();
  };

  public dispose(): void {
    cancelAnimationFrame(this.animId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mousedown', this.handleMouseDown);
    window.removeEventListener('contextmenu', this.handleContextMenu);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
    this.exitPointerLock();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });

    this.bloodDropGeo.dispose();
    this.bloodDropMat.dispose();
    this.bloodPoolMat.dispose();
    this.woundMat.dispose();
    this.weatherPoints.geometry.dispose();
    this.weatherMat.dispose();
    this.pal.dispose();
    this.tx.dispose();
    this.audio.dispose();
    this.envRT.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
