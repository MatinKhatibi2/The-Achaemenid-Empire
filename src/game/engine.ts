import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AncientAudioEngine } from './audio';
import { STRINGS } from './i18n';
import { buildBabylonWorld, getCorridorBound, type BabylonWorld } from './level';
import {
  createBossBelshazzar,
  createFirstPersonHorse,
  createFirstPersonSword,
  createMaterialPalette,
  createRoyalStandard,
  createSpearMesh,
  createWarrior,
  type ArticulatedHuman,
  type MaterialPalette,
} from './models';
import { createGameTextures, type GameTextures } from './textures';
import type { GameMode, HitMarkerType, HudState, Language } from './types';

const PI = Math.PI;
const TAU = PI * 2;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const smooth = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Checkpoints along Z: Dry Euphrates -> Water-Gate / Processional Way -> Inner Avenue -> Palace Courtyard
const CHECKPOINTS = [-6, -152, -270, -346];

interface GuardSpec {
  x: number;
  z: number;
  patrolAmp: number;
  isBoss?: boolean;
}

interface GuardEntity {
  human: ArticulatedHuman;
  z0: number;
  patrolAmp: number;
  phase: number;
  hp: number;
  maxHp: number;
  det: number;
  alerted: boolean;
  dead: number; // 0 = alive, >0 = death timer
  isBoss: boolean;
  attackCd: number;
  windup: number;
  windupType: 'none' | 'slash' | 'cleave' | 'whirlwind' | 'shockwave' | 'charge';
  windupMax: number;
  flashTimer: number;
  staggerTimer: number;
  bleedTimer: number;
  bleedTick: number;
  woundCount: number;
  // Boss-specific state
  bossPhase: 1 | 2 | 3;
  guarding: boolean;
  guardBrokenTimer: number;
  summonedPhase2: boolean;
  announcedPhase3: boolean;
  chargeDirX: number;
  chargeDirZ: number;
  shockwaveRadius: number;
}

interface AllyEntity {
  slotIndex: number;
  human: ArticulatedHuman;
  offsetX: number;
  offsetZ: number;
  phase: number;
  hp: number;
  maxHp: number;
  dead: number;
  attackCd: number;
  flashTimer: number;
  hasBanner: boolean;
}

interface SpearProjectile {
  mesh: THREE.Group;
  vel: THREE.Vector3;
  active: boolean;
  stuck: boolean;
  stuckTimer: number;
  recoverable: boolean;
  fromPlayer: boolean;
}

interface Particle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  color: THREE.Color;
}

// Reusable math temporaries (Zero GC inside render loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _lookMat = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _colorTmp = new THREE.Color();
const _raycaster = new THREE.Raycaster();
const _ndcCenter = new THREE.Vector2(0, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildGuardSpecs(): GuardSpec[] {
  const specs: GuardSpec[] = [];
  const add = (x: number, z: number, amp = 4.5, isBoss = false) =>
    specs.push({ x, z, patrolAmp: amp, isBoss });

  // Act I: Dry Euphrates Sentries
  for (let z = -26; z > -144; z -= 15) {
    add(rnd(-9, 9), z - rnd(0, 3), 4.5);
  }
  // Act II: Processional Way Guards (Lions & Dragons Corridor)
  for (let z = -164; z > -246; z -= 13) {
    add((Math.random() < 0.5 ? -1 : 1) * rnd(0.8, 4.2), z, 3.8);
  }
  // Ishtar Gate Garrison
  const gatePositions: Array<[number, number]> = [
    [-3.2, -248],
    [3.2, -248],
    [0, -258],
    [-2.4, -274],
    [2.4, -274],
    [0, -286],
  ];
  gatePositions.forEach(([x, z]) => add(x, z, 2.5));

  // Inner Avenue Patrols
  for (let z = -298; z > -334; z -= 11) {
    add(rnd(-4.5, 4.5), z, 3.5);
  }
  // Act III: Royal Palace Courtyard
  for (let z = -354; z > -396; z -= 10) {
    add(rnd(-8.5, 8.5), z, 4.0);
  }
  // Throne Room Elite & Boss Belshazzar
  add(-5.2, -412, 2.6);
  add(5.2, -412, 2.6);
  add(-7.5, -420, 2.2);
  add(7.5, -420, 2.2);
  add(0, -426, 2.8, true); // Belshazzar!

  return specs;
}

export class BabylonGameEngine {
  private container: HTMLElement;
  private onHudUpdate: (hud: HudState) => void;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: GameTextures;
  private pal: MaterialPalette;
  private world: BabylonWorld;
  private audio = new AncientAudioEngine();

  private hemiLight: THREE.HemisphereLight;
  private sunLight: THREE.DirectionalLight;
  private torchLights: THREE.PointLight[] = [];
  private nightColor = new THREE.Color(0x090f28);
  private dawnColor = new THREE.Color(0xebb674);

  // First-person rigs
  private horseRig: THREE.Group;
  private swordRig: THREE.Group;
  private slashArc: THREE.Mesh;
  private readySpearRig: THREE.Group;

  // Dynamic entities
  private guardSpecs: GuardSpec[] = buildGuardSpecs();
  private guards: GuardEntity[] = [];
  private alliesGroup = new THREE.Group();
  private allies: AllyEntity[] = [];
  private aliveAllySlots: boolean[] = [true, true, true, true, true, true];
  private allyBannerCloth: THREE.Mesh | null = null;
  private spears: SpearProjectile[] = [];
  private bloodDecals: THREE.Mesh[] = [];
  private bloodDecalCursor = 0;
  private woundGeo: THREE.BoxGeometry;
  private woundMat: THREE.MeshStandardMaterial;

  // Pooled 3D particle system (zero GC!)
  private readonly maxParticles = 180;
  private particles: Particle[] = [];
  private particlePoints: THREE.Points;
  private particlePositions: Float32Array;
  private particleColors: Float32Array;

  // Player & simulation state
  private mode: GameMode = 'title';
  private language: Language = 'en';
  private checkpointIndex = 0;
  private objectiveIndex = 0;
  private player = {
    x: 0,
    z: -6,
    yaw: 0,
    pitch: 0,
    hp: 100,
    maxHp: 100,
    stamina: 100,
    maxStamina: 100,
    attackCd: 0,
    spearCd: 0,
    spears: 5,
    maxSpears: 5,
    spearRegenTimer: 0,
    comboStep: 0,
    stepTimer: 0,
    kills: 0,
    stealthKills: 0,
  };

  // Input state (continuous held vs edge-triggered)
  private keys: Record<string, boolean> = {};
  private sneakToggled = false;
  private touchJoyX = 0;
  private touchJoyY = 0;
  private pointerLocked = false;
  private draggingLook = false;
  private lastDragX = 0;
  private lastDragY = 0;

  // Game feel & Juice timers
  private swingAnim = 0;
  private spearThrowAnim = 0;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private hitFlash = 0;
  private hitFlashGold = false;
  private hitMarker: HitMarkerType = 'none';
  private hitMarkerTimer = 0;
  private dawnProgress = 0;
  private killSlowTimer = 0;
  private endingTimer = 0;
  private bossEntity: GuardEntity | null = null;
  private flagsTriggered: Record<string, boolean> = {};

  // Captions & Callouts queue
  private captionQueue: Array<{ text: string; duration: number }> = [];
  private activeCaption = '';
  private activeCaptionTimer = 0;
  private calloutText = '';
  private calloutTimer = 0;

  // Frame loop management
  private clock = new THREE.Clock();
  private frameId = 0;
  private destroyed = false;
  private hudSyncAccum = 0;
  private resizeHandler: () => void;
  private keyDownHandler: (e: KeyboardEvent) => void;
  private keyUpHandler: (e: KeyboardEvent) => void;
  private blurHandler: () => void;
  private mouseMoveHandler: (e: MouseEvent) => void;
  private mouseDownHandler: (e: MouseEvent) => void;
  private mouseUpHandler: () => void;
  private contextMenuHandler: (e: MouseEvent) => void;
  private pointerLockHandler: () => void;

  constructor(container: HTMLElement, onHudUpdate: (hud: HudState) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.isSoftwareGl = detectSoftwareWebGL();

    // Renderer configured to Three.js studio PBR standards
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    // WebGL context loss resilience
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Scene, Camera & Studio Environment Reflections (RoomEnvironment)
    this.scene = new THREE.Scene();
    this.scene.background = this.nightColor.clone();
    this.scene.fog = new THREE.FogExp2(0x090f28, 0.0155);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 680);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    // Balanced Warm/Cool Three-Point & Dynamic Torch Lighting
    this.hemiLight = new THREE.HemisphereLight(0x6d82bd, 0x2c1e12, 0.65);
    this.sunLight = new THREE.DirectionalLight(0x9cb4ff, 0.58);
    this.sunLight.position.set(-34, 68, 42);
    if (!this.isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.normalBias = 0.025;
      this.sunLight.shadow.camera.near = 1;
      this.sunLight.shadow.camera.far = 220;
      const d = 55;
      this.sunLight.shadow.camera.left = -d;
      this.sunLight.shadow.camera.right = d;
      this.sunLight.shadow.camera.top = d;
      this.sunLight.shadow.camera.bottom = -d;
    }
    this.scene.add(this.hemiLight, this.sunLight);

    for (let i = 0; i < 6; i++) {
      const pl = new THREE.PointLight(0xff9c3e, 2.2, 26, 2);
      this.scene.add(pl);
      this.torchLights.push(pl);
    }

    // Textures, Materials & World
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createGameTextures(maxAniso);
    this.pal = createMaterialPalette(this.textures);
    this.world = buildBabylonWorld(this.scene, this.textures, this.pal);
    this.scene.add(this.alliesGroup);

    // First-person Warhorse, Akinakes Sword, Slash Arc & Off-Hand Spear
    this.horseRig = createFirstPersonHorse(this.pal);
    this.camera.add(this.horseRig);

    const { sword, slashArc } = createFirstPersonSword(this.pal);
    this.swordRig = sword;
    this.slashArc = slashArc;
    this.camera.add(this.swordRig, this.slashArc);

    this.readySpearRig = createSpearMesh(this.pal);
    this.readySpearRig.scale.setScalar(0.55);
    this.readySpearRig.position.set(-0.46, -0.34, -0.58);
    this.readySpearRig.rotation.set(0.14, 0.16, 0.12);
    this.camera.add(this.readySpearRig);

    // Pooled Ground Blood Splatter Decals (subtle, grounded stains beneath fallen enemies)
    const bloodGeo = new THREE.PlaneGeometry(0.85, 0.85);
    for (let i = 0; i < 48; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.textures.scorchDecal,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const m = new THREE.Mesh(bloodGeo, mat);
      m.rotation.x = -PI / 2;
      m.visible = false;
      this.scene.add(m);
      this.bloodDecals.push(m);
    }

    // Shared 3D Crimson Wound Slash Geometry & Material attached directly to struck enemy torsos
    this.woundGeo = new THREE.BoxGeometry(0.36, 0.055, 0.035);
    this.woundMat = new THREE.MeshStandardMaterial({
      color: 0x6e0608,
      emissive: 0x2a0203,
      roughness: 0.28,
      metalness: 0.08,
    });

    // Pooled 3D Spark / Ember / Dust / Chain Particle Cloud
    this.particlePositions = new Float32Array(this.maxParticles * 3);
    this.particleColors = new Float32Array(this.maxParticles * 3);
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        pos: new THREE.Vector3(0, -100, 0),
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        color: new THREE.Color(1, 0.8, 0.4),
      });
      this.particlePositions[i * 3 + 1] = -100;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(this.particleColors, 3));
    this.particlePoints = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        size: 0.16,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.particlePoints.frustumCulled = false;
    this.scene.add(this.particlePoints);

    // Pre-compile shaders on hardware GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind event listeners
    this.resizeHandler = () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    };

    this.keyDownHandler = (e: KeyboardEvent) => {
      if (e.repeat && (e.code === 'Space' || e.code === 'KeyC' || e.code === 'KeyQ' || e.code === 'KeyF')) {
        return;
      }
      this.keys[e.code] = true;

      if (e.code === 'KeyM') {
        this.toggleMute();
        return;
      }
      if (e.code === 'Escape') {
        if (this.mode === 'play') {
          this.pauseGame();
        } else if (this.mode === 'paused') {
          this.resumeGame();
        } else if (this.mode === 'kill' || this.mode === 'end' || this.mode === 'dead' || this.mode === 'fin') {
          this.returnToTitle();
        }
        return;
      }
      if (this.mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        this.startCampaign(0);
        return;
      }
      if (this.mode === 'play') {
        if (e.code === 'Space') {
          e.preventDefault();
          this.triggerSwordAttack();
        } else if (e.code === 'KeyQ' || e.code === 'KeyF') {
          e.preventDefault();
          this.triggerSpearThrow();
        } else if (e.code === 'KeyE') {
          this.tryRecoverNearbySpear(3.4);
        } else if (e.code === 'KeyC') {
          this.sneakToggled = !this.sneakToggled;
        } else if (e.code === 'KeyR') {
          this.startCampaign(this.checkpointIndex, true);
        }
      } else if (this.mode === 'dead' && e.code === 'KeyR') {
        this.startCampaign(this.checkpointIndex, true);
      } else if (this.mode === 'fin' && e.code === 'KeyR') {
        this.startCampaign(0, false);
      }
    };

    this.keyUpHandler = (e: KeyboardEvent) => {
      this.keys[e.code] = false;
    };

    this.blurHandler = () => {
      for (const k of Object.keys(this.keys)) this.keys[k] = false;
      this.draggingLook = false;
    };

    this.pointerLockHandler = () => {
      const locked = document.pointerLockElement === this.renderer.domElement;
      this.pointerLocked = locked;
      this.emitHud();
    };

    this.mouseDownHandler = (e: MouseEvent) => {
      if (this.mode !== 'play') return;
      if (e.target !== this.renderer.domElement) return;
      this.audio.init();
      if (e.button === 2) {
        e.preventDefault();
        this.triggerSpearThrow();
        return;
      }
      if (e.button === 0) {
        if (this.pointerLocked) {
          this.triggerSwordAttack();
        } else {
          this.requestLock();
          this.draggingLook = true;
          this.lastDragX = e.clientX;
          this.lastDragY = e.clientY;
          this.triggerSwordAttack();
        }
      }
    };

    this.mouseUpHandler = () => {
      this.draggingLook = false;
    };

    this.mouseMoveHandler = (e: MouseEvent) => {
      if (this.mode !== 'play') return;
      if (this.pointerLocked) {
        this.player.yaw -= e.movementX * 0.0022;
        this.player.pitch = clamp(this.player.pitch - e.movementY * 0.002, -1.15, 1.15);
      } else if (this.draggingLook) {
        const dx = e.clientX - this.lastDragX;
        const dy = e.clientY - this.lastDragY;
        this.lastDragX = e.clientX;
        this.lastDragY = e.clientY;
        this.player.yaw -= dx * 0.0045;
        this.player.pitch = clamp(this.player.pitch - dy * 0.004, -1.15, 1.15);
      }
    };

    this.contextMenuHandler = (e: MouseEvent) => {
      if (this.mode === 'play') e.preventDefault();
    };

    window.addEventListener('resize', this.resizeHandler);
    window.addEventListener('keydown', this.keyDownHandler);
    window.addEventListener('keyup', this.keyUpHandler);
    window.addEventListener('blur', this.blurHandler);
    window.addEventListener('mousemove', this.mouseMoveHandler);
    window.addEventListener('mousedown', this.mouseDownHandler);
    window.addEventListener('mouseup', this.mouseUpHandler);
    window.addEventListener('contextmenu', this.contextMenuHandler);
    document.addEventListener('pointerlockchange', this.pointerLockHandler);

    // Spawn initial title showcase squad
    this.spawnAllies(0);
    this.emitHud();
    this.scheduleNextFrame();
  }

  public getFlagDataUrl(): string {
    return this.textures.flagDataUrl;
  }

  public getCuneiformDataUrl(): string {
    return this.textures.cuneiformDataUrl;
  }

  public setLanguage(lang: Language): void {
    this.language = lang;
    this.emitHud();
  }

  public toggleMute(): boolean {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    this.emitHud();
    return next;
  }

  public setTouchJoystick(x: number, y: number): void {
    this.touchJoyX = clamp(x, -1, 1);
    this.touchJoyY = clamp(y, -1, 1);
  }

  public addTouchLook(dx: number, dy: number): void {
    if (this.mode !== 'play') return;
    this.player.yaw -= dx * 0.0052;
    this.player.pitch = clamp(this.player.pitch - dy * 0.0042, -1.15, 1.15);
  }

  public toggleTouchSneak(): void {
    this.sneakToggled = !this.sneakToggled;
    this.emitHud();
  }

  public setTouchSprint(active: boolean): void {
    this.keys.ShiftLeft = active;
  }

  private requestLock(): void {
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
      // Fallback drag look remains active
    }
  }

  private releaseLock(): void {
    try {
      if (document.pointerLockElement && document.exitPointerLock) {
        document.exitPointerLock();
      }
    } catch {
      // Ignore
    }
  }

  public pauseGame(): void {
    if (this.mode !== 'play') return;
    this.mode = 'paused';
    this.releaseLock();
    this.emitHud();
  }

  public resumeGame(): void {
    if (this.mode !== 'paused') return;
    this.mode = 'play';
    this.clock.getDelta(); // prevent delta jump
    this.requestLock();
    this.emitHud();
  }

  public returnToTitle(): void {
    this.mode = 'title';
    this.releaseLock();
    for (const k of Object.keys(this.keys)) this.keys[k] = false;
    this.draggingLook = false;
    this.touchJoyX = 0;
    this.touchJoyY = 0;
    this.sneakToggled = false;

    this.checkpointIndex = 0;
    this.objectiveIndex = 0;
    this.dawnProgress = 0;
    this.endingTimer = 0;
    this.killSlowTimer = 0;
    this.hitFlash = 0;
    this.hitFlashGold = false;
    this.shakeIntensity = 0;
    this.hitstopTimer = 0;
    this.hitMarker = 'none';
    this.hitMarkerTimer = 0;
    this.flagsTriggered = {};
    this.captionQueue = [];
    this.activeCaption = '';
    this.activeCaptionTimer = 0;
    this.calloutText = '';
    this.calloutTimer = 0;

    // Clear active combat entities & decals
    this.guards.forEach((g) => this.scene.remove(g.human.group));
    this.guards = [];
    this.bossEntity = null;

    this.spears.forEach((s) => this.scene.remove(s.mesh));
    this.spears = [];

    this.bloodDecals.forEach((d) => {
      d.visible = false;
    });

    // Reset ending props & exiles
    this.world.endingGroup.visible = false;
    this.world.cylinderShowcase.visible = false;
    this.world.petals.visible = false;
    this.alliesGroup.visible = true;
    this.world.exiles.forEach((ex) => {
      if (ex.human.chains) ex.human.chains.visible = true;
      ex.walking = false;
      ex.human.group.position.copy(ex.startPos);
      ex.human.group.rotation.y = PI;
    });

    // Reset first-person rigs & camera FOV
    this.horseRig.visible = false;
    this.swordRig.visible = false;
    this.readySpearRig.visible = false;
    this.slashArc.visible = true;
    (this.slashArc.material as THREE.MeshBasicMaterial).opacity = 0;
    if (Math.abs(this.camera.fov - 70) > 0.05) {
      this.camera.fov = 70;
      this.camera.updateProjectionMatrix();
    }

    this.aliveAllySlots.fill(true);
    this.spawnAllies(0);
    this.clock.getDelta();
    this.emitHud();
  }

  public startCampaign(checkpointIdx: number, preserveAllies = false): void {
    this.audio.init();
    this.checkpointIndex = clamp(checkpointIdx, 0, CHECKPOINTS.length - 1);
    this.objectiveIndex = Math.min(this.checkpointIndex, 2);

    this.player.x = 0;
    this.player.z = CHECKPOINTS[this.checkpointIndex];
    this.player.yaw = 0;
    this.player.pitch = 0;
    this.player.hp = this.player.maxHp;
    this.player.stamina = this.player.maxStamina;
    this.player.attackCd = 0;
    this.player.spearCd = 0;
    this.player.spears = this.player.maxSpears;
    this.player.spearRegenTimer = 0;
    if (checkpointIdx === 0) {
      this.player.kills = 0;
      this.player.stealthKills = 0;
    }

    this.sneakToggled = false;
    this.dawnProgress = 0;
    this.endingTimer = 0;
    this.killSlowTimer = 0;
    this.hitFlash = 0;
    this.hitFlashGold = false;
    this.shakeIntensity = 0;
    this.hitstopTimer = 0;
    this.flagsTriggered = {};
    this.captionQueue = [];
    this.activeCaption = '';
    this.activeCaptionTimer = 0;
    this.calloutText = '';
    this.calloutTimer = 0;

    // Clear previous guards & thrown spears & slash marks
    this.guards.forEach((g) => this.scene.remove(g.human.group));
    this.guards = [];
    this.bossEntity = null;

    this.spears.forEach((s) => this.scene.remove(s.mesh));
    this.spears = [];

    this.bloodDecals.forEach((d) => {
      d.visible = false;
    });

    // Spawn Babylonian guards ahead of checkpoint
    this.guardSpecs
      .filter((s) => s.z < CHECKPOINTS[this.checkpointIndex] - 8)
      .forEach((spec) => this.spawnGuard(spec));

    // Spawn surviving Crimson Persian Immortals (reset to full 6 only on a fresh campaign)
    if (!preserveAllies) {
      this.aliveAllySlots.fill(true);
    }
    this.spawnAllies(CHECKPOINTS[this.checkpointIndex]);

    // Reset ending props
    this.world.endingGroup.visible = false;
    this.world.cylinderShowcase.visible = false;
    this.world.petals.visible = false;
    this.alliesGroup.visible = true;
    this.slashArc.visible = true;
    this.world.exiles.forEach((ex) => {
      if (ex.human.chains) ex.human.chains.visible = true;
      ex.walking = false;
      ex.human.group.position.copy(ex.startPos);
      ex.human.group.rotation.y = PI;
    });

    this.mode = 'play';
    this.clock.getDelta();

    const s = STRINGS[this.language];
    if (this.checkpointIndex === 0) {
      this.enqueueCaption(s.narration.intro1, 7800);
      this.enqueueCaption(s.narration.intro2, 7200);
      this.audio.playWarHorn(0.85);
    }

    this.requestLock();
    this.emitHud();
  }

  private spawnGuard(spec: GuardSpec): GuardEntity {
    const isBoss = !!spec.isBoss;
    const human = isBoss
      ? createBossBelshazzar(this.pal)
      : createWarrior('babylonian', this.pal);
    human.group.position.set(spec.x, 0, spec.z);
    this.scene.add(human.group);

    const maxHp = isBoss ? 28 : 3;
    const entity: GuardEntity = {
      human,
      z0: spec.z,
      patrolAmp: spec.patrolAmp,
      phase: rnd(0, TAU),
      hp: maxHp,
      maxHp,
      det: 0,
      alerted: false,
      dead: 0,
      isBoss,
      attackCd: isBoss ? 1.2 : 0.6,
      windup: 0,
      windupType: 'none',
      windupMax: 0.6,
      flashTimer: 0,
      staggerTimer: 0,
      bleedTimer: 0,
      bleedTick: 0,
      woundCount: 0,
      bossPhase: 1,
      guarding: isBoss,
      guardBrokenTimer: 0,
      summonedPhase2: false,
      announcedPhase3: false,
      chargeDirX: 0,
      chargeDirZ: 1,
      shockwaveRadius: 0,
    };
    this.guards.push(entity);
    if (isBoss) this.bossEntity = entity;
    return entity;
  }

  private spawnAllies(startZ: number): void {
    if (this.allyBannerCloth) {
      const idx = this.world.flagCloths.indexOf(this.allyBannerCloth);
      if (idx !== -1) this.world.flagCloths.splice(idx, 1);
      this.allyBannerCloth = null;
    }
    this.allies.forEach((a) => this.alliesGroup.remove(a.human.group));
    this.allies = [];

    const formation: Array<[number, number, boolean]> = [
      [-2.8, 1.5, true], // Royal Standard-Bearer!
      [2.8, 1.5, false],
      [-5.0, 4.2, false],
      [5.0, 4.2, false],
      [-1.8, 5.8, false],
      [1.8, 5.8, false],
    ];

    for (let slotIndex = 0; slotIndex < formation.length; slotIndex++) {
      if (!this.aliveAllySlots[slotIndex]) continue;
      const [ox, oz, hasBanner] = formation[slotIndex];
      const human = createWarrior('persian', this.pal, undefined, { withHpBar: true });
      if (hasBanner) {
        const st = createRoyalStandard(6.4, this.pal, this.textures);
        st.group.position.set(0.42, 0.1, -0.05);
        human.group.add(st.group);
        this.world.flagCloths.push(st.cloth);
        this.allyBannerCloth = st.cloth;
      }
      human.group.position.set(ox, 0, startZ + oz);
      human.group.rotation.y = PI;
      this.alliesGroup.add(human.group);
      this.allies.push({
        slotIndex,
        human,
        offsetX: ox,
        offsetZ: oz,
        phase: rnd(0, TAU),
        hp: 78,
        maxHp: 78,
        dead: 0,
        attackCd: rnd(0.3, 0.9),
        flashTimer: 0,
        hasBanner,
      });
    }
  }

  private enqueueCaption(text: string, duration = 6400): void {
    this.captionQueue.push({ text, duration: duration / 1000 });
    if (this.activeCaptionTimer <= 0) {
      this.advanceCaption();
    }
  }

  private advanceCaption(): void {
    const next = this.captionQueue.shift();
    if (!next) {
      this.activeCaption = '';
      this.activeCaptionTimer = 0;
      return;
    }
    this.activeCaption = next.text;
    this.activeCaptionTimer = next.duration;
  }

  private showCallout(text: string, duration = 1.8): void {
    this.calloutText = text;
    this.calloutTimer = duration;
  }

  private showHitMarker(type: HitMarkerType): void {
    this.hitMarker = type;
    this.hitMarkerTimer = 0.24;
  }

  private once(key: string, fn: () => void): void {
    if (!this.flagsTriggered[key]) {
      this.flagsTriggered[key] = true;
      fn();
    }
  }

  // =========================================================================
  // COMBAT: SWORD SLASH + PERSISTENT SLASH MARKS + THROWN PERSIAN SPEARS
  // =========================================================================
  public triggerSwordAttack(): void {
    if (this.mode !== 'play' || this.player.attackCd > 0) return;

    this.player.attackCd = 0.48;
    this.player.comboStep = (this.player.comboStep + 1) % 2;
    this.swingAnim = 1.0;
    this.audio.playSwordSwing(this.player.comboStep);

    const fx = -Math.sin(this.player.yaw);
    const fz = -Math.cos(this.player.yaw);
    const str = STRINGS[this.language];

    let struckEnemy = false;

    for (const g of this.guards) {
      if (g.dead > 0) continue;
      const m = g.human.group;
      const dx = m.position.x - this.player.x;
      const dz = m.position.z - this.player.z;
      const dist = Math.hypot(dx, dz) || 1;
      const reach = g.isBoss ? 3.5 : 3.0;
      if (dist > reach) continue;
      const aimDot = (dx * fx + dz * fz) / dist;
      if (aimDot < 0.35) continue;

      struckEnemy = true;
      const guardFacingX = Math.sin(m.rotation.y);
      const guardFacingZ = Math.cos(m.rotation.y);
      // True when Cyrus is striking from behind the enemy
      const fromBehind = guardFacingX * -dx + guardFacingZ * -dz < 0;

      if (!g.alerted && fromBehind && !g.isBoss) {
        // Silent Backstab Instant Kill with arterial blood spray & wound!
        this.player.stealthKills++;
        this.addWoundToGuard(g, true);
        g.bleedTimer = 2.0;
        this.killGuard(g, true);
        this.audio.playStealthKill();
        this.showCallout(str.callouts.stealthKill, 2.0);
        this.showHitMarker('stealth');
        this.hitstopTimer = 0.055;
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.25);
        this.spawnBloodSpray(m.position.x, 1.38, m.position.z, fx, fz, 18);
        this.stampBloodPool(m.position.x, m.position.z, 0.82);
        continue;
      }

      // Boss frontal shield block check!
      if (g.isBoss && g.guarding && g.guardBrokenTimer <= 0 && !fromBehind && g.windup <= 0) {
        this.audio.playSteelClash(true);
        this.showCallout(str.callouts.blocked, 1.4);
        this.showHitMarker('blocked');
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.16);
        this.spawnBurst(m.position.x - fx * 0.4, 1.8, m.position.z - fz * 0.4, 16, 0xffe08a, 5.2);
        // Tiny chip damage
        g.hp -= 0.35;
        if (g.hp <= 0) this.killGuard(g, false);
        continue;
      }

      // Direct melee damage — visible slash wound & restrained blood spray
      const isCrit = g.isBoss && (g.guardBrokenTimer > 0 || fromBehind);
      const dmg = isCrit ? 2.4 : 1.15;
      g.hp -= dmg;
      g.flashTimer = 0.16;
      g.staggerTimer = g.isBoss ? 0.12 : 0.28;
      g.bleedTimer = Math.max(g.bleedTimer, isCrit ? 2.8 : 2.0);
      this.addWoundToGuard(g, fromBehind);
      if (!g.alerted) this.alertGuardArea(g);

      m.position.x += fx * (g.isBoss ? 0.35 : 0.8);
      m.position.z += fz * (g.isBoss ? 0.35 : 0.8);

      this.audio.playFleshHit(isCrit);
      this.showHitMarker(isCrit ? 'crit' : 'hit');
      this.hitstopTimer = isCrit ? 0.048 : 0.024;
      this.shakeIntensity = Math.max(this.shakeIntensity, isCrit ? 0.24 : 0.14);
      this.spawnBloodSpray(m.position.x, 1.32, m.position.z, fx, fz, isCrit ? 18 : 11);

      if (g.hp <= 0) {
        this.killGuard(g, false);
        this.stampBloodPool(m.position.x, m.position.z, g.isBoss ? 1.05 : 0.78);
      }
    }

    // Metallic stone sparks only when clipping a wall/pillar — never stamp floating slash marks in air!
    if (!struckEnemy) {
      _raycaster.setFromCamera(_ndcCenter, this.camera);
      _raycaster.far = 3.2;
      const hits = _raycaster.intersectObjects(this.world.surfaceTargets, false);
      if (hits.length > 0) {
        const hit = hits[0];
        this.audio.playSteelClash(false);
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.08);
        this.spawnBurst(hit.point.x, hit.point.y, hit.point.z, 12, 0xffd97d, 4.4);
      }
    }
  }

  private addWoundToGuard(g: GuardEntity, fromBehind: boolean): void {
    if (g.woundCount >= 3) return;
    g.woundCount++;
    const wound = new THREE.Mesh(this.woundGeo, this.woundMat);
    const zSide = fromBehind ? -0.19 : 0.19;
    const yOff = 0.28 + (g.woundCount - 2) * 0.11 + rnd(-0.04, 0.04);
    const xOff = rnd(-0.08, 0.08);
    wound.position.set(xOff, yOff, zSide);
    const slashTilt = this.player.comboStep === 0 ? -0.52 : 0.52;
    wound.rotation.z = slashTilt + rnd(-0.18, 0.18);
    if (g.isBoss) wound.scale.setScalar(1.28);
    g.human.torso.add(wound);
  }

  private spawnBloodSpray(
    x: number,
    y: number,
    z: number,
    dirX: number,
    dirZ: number,
    count: number,
  ): void {
    // Sideways sweep perpendicular to blade cut for dramatic realistic arterial spray
    const sweep = this.player.comboStep === 0 ? 1 : -1;
    const perpX = -dirZ * sweep;
    const perpZ = dirX * sweep;
    let spawned = 0;
    for (let i = 0; i < this.maxParticles && spawned < count; i++) {
      const p = this.particles[i];
      if (p.life > 0) continue;
      const hex = spawned % 3 === 0 ? 0xc41414 : spawned % 3 === 1 ? 0x8c080a : 0x5c0406;
      _colorTmp.setHex(hex);
      p.pos.set(x + rnd(-0.18, 0.18), y + rnd(-0.22, 0.22), z + rnd(-0.18, 0.18));
      const spd = rnd(2.2, 5.4);
      p.vel.set(
        (dirX * 0.65 + perpX * rnd(0.25, 0.85) + rnd(-0.35, 0.35)) * spd,
        rnd(0.5, 2.4),
        (dirZ * 0.65 + perpZ * rnd(0.25, 0.85) + rnd(-0.35, 0.35)) * spd,
      );
      p.maxLife = rnd(0.35, 0.72);
      p.life = p.maxLife;
      p.color.copy(_colorTmp);
      spawned++;
    }
  }

  private stampBloodPool(x: number, z: number, scale = 1.0): void {
    const decal = this.bloodDecals[this.bloodDecalCursor];
    this.bloodDecalCursor = (this.bloodDecalCursor + 1) % this.bloodDecals.length;
    decal.position.set(x + rnd(-0.18, 0.18), 0.028, z + rnd(-0.18, 0.18));
    decal.rotation.set(-PI / 2, 0, rnd(0, TAU));
    const s = scale * rnd(0.85, 1.2);
    decal.scale.set(s, s, 1);
    decal.visible = true;
  }

  public triggerSpearThrow(): void {
    if (this.mode !== 'play' || this.player.spearCd > 0 || this.player.spears <= 0) return;

    this.player.spears--;
    this.player.spearCd = 0.55;
    this.spearThrowAnim = 1.0;
    this.audio.playSpearThrow();

    const spearMesh = createSpearMesh(this.pal);
    this.camera.getWorldPosition(_v1);
    this.camera.getWorldDirection(_dir);

    // Slight right/down launch offset for natural first-person throw
    spearMesh.position.copy(_v1).addScaledVector(_dir, 1.0);
    spearMesh.position.y -= 0.14;
    _v2.copy(spearMesh.position).add(_dir);
    spearMesh.lookAt(_v2);
    this.scene.add(spearMesh);

    const speed = 34;
    this.spears.push({
      mesh: spearMesh,
      vel: _dir.clone().multiplyScalar(speed),
      active: true,
      stuck: false,
      stuckTimer: 0,
      recoverable: false,
      fromPlayer: true,
    });

    // Cap total stuck spears in world to keep perf pristine
    if (this.spears.length > 24) {
      const oldest = this.spears.shift();
      if (oldest) this.scene.remove(oldest.mesh);
    }

    this.emitHud();
  }

  private tryRecoverNearbySpear(maxRadius: number): boolean {
    if (this.mode !== 'play' || this.player.spears >= this.player.maxSpears) return false;
    const str = STRINGS[this.language];

    for (let i = this.spears.length - 1; i >= 0; i--) {
      const sp = this.spears[i];
      if (!sp.stuck || sp.stuckTimer < 0.25) continue;
      const dx = sp.mesh.position.x - this.player.x;
      const dz = sp.mesh.position.z - this.player.z;
      if (dx * dx + dz * dz <= maxRadius * maxRadius && sp.mesh.position.y <= 3.2) {
        this.scene.remove(sp.mesh);
        this.spears.splice(i, 1);
        this.player.spears = Math.min(this.player.maxSpears, this.player.spears + 1);
        this.audio.playSpearImpact(false);
        this.showCallout(str.callouts.spearRecovered, 1.35);
        this.emitHud();
        return true;
      }
    }
    return false;
  }

  private updateSpears(dt: number): void {
    const str = STRINGS[this.language];

    for (let i = this.spears.length - 1; i >= 0; i--) {
      const sp = this.spears[i];

      if (sp.stuck) {
        sp.stuckTimer += dt;
        // Walk-over spear recovery once settled (or pull from slightly further with [E])
        if (sp.stuckTimer >= 0.35 && this.player.spears < this.player.maxSpears) {
          const dx = sp.mesh.position.x - this.player.x;
          const dz = sp.mesh.position.z - this.player.z;
          if (dx * dx + dz * dz <= 2.15 * 2.15 && sp.mesh.position.y <= 2.6) {
            this.scene.remove(sp.mesh);
            this.spears.splice(i, 1);
            this.player.spears = Math.min(this.player.maxSpears, this.player.spears + 1);
            this.audio.playSpearImpact(false);
            this.showCallout(str.callouts.spearRecovered, 1.35);
            this.emitHud();
          }
        }
        continue;
      }

      if (!sp.active) continue;

      // Gravity + flight step
      sp.vel.y -= 13.5 * dt;
      const stepDist = sp.vel.length() * dt;
      _dir.copy(sp.vel).normalize();

      // Check collision against Babylonian Guards & Belshazzar
      let hitSomething = false;
      for (const g of this.guards) {
        if (g.dead > 0) continue;
        const m = g.human.group;
        const height = g.isBoss ? 2.8 : 2.1;
        const radius = g.isBoss ? 1.1 : 0.72;
        const dx = sp.mesh.position.x - m.position.x;
        const dz = sp.mesh.position.z - m.position.z;
        const dy = sp.mesh.position.y;
        if (dx * dx + dz * dz < radius * radius && dy > 0.1 && dy < height) {
          hitSomething = true;
          const isHeadshot = dy > height * 0.72;

          // Special Boss Mechanic: Thrown Spear SHATTERS Belshazzar's raised shield!
          if (g.isBoss && g.guarding && g.guardBrokenTimer <= 0) {
            g.guarding = false;
            g.guardBrokenTimer = 3.6;
            g.staggerTimer = 0.75;
            g.hp -= 3.2;
            g.flashTimer = 0.25;
            this.audio.playGuardBreak();
            this.showCallout(str.callouts.guardBreak, 2.2);
            this.showHitMarker('guardBreak');
            this.hitstopTimer = 0.065;
            this.shakeIntensity = Math.max(this.shakeIntensity, 0.34);
            this.spawnBurst(sp.mesh.position.x, sp.mesh.position.y, sp.mesh.position.z, 28, 0xffe47a, 6.2);
          } else {
            const dmg = isHeadshot ? 4.8 : 2.4;
            g.hp -= dmg;
            g.flashTimer = 0.2;
            g.staggerTimer = g.isBoss ? 0.25 : 0.45;
            if (!g.alerted) this.alertGuardArea(g);
            this.audio.playSpearImpact(true);
            this.showHitMarker(isHeadshot ? 'crit' : 'hit');
            if (isHeadshot) {
              this.showCallout(str.callouts.headshot, 1.5);
              this.hitstopTimer = 0.045;
            }
            this.shakeIntensity = Math.max(this.shakeIntensity, 0.18);
            g.bleedTimer = Math.max(g.bleedTimer, 2.2);
            this.addWoundToGuard(g, false);
            this.spawnBloodSpray(
              sp.mesh.position.x,
              sp.mesh.position.y,
              sp.mesh.position.z,
              _dir.x,
              _dir.z,
              isHeadshot ? 18 : 12,
            );
          }

          if (g.hp <= 0) {
            this.killGuard(g, !g.alerted);
            this.stampBloodPool(m.position.x, m.position.z, g.isBoss ? 1.05 : 0.78);
          }
          // Spear drops near struck enemy so Cyrus can recover it
          sp.active = false;
          sp.stuck = true;
          sp.mesh.position.y = 0.16;
          sp.mesh.rotation.x = 0.08;
          break;
        }
      }

      if (hitSomething) continue;

      // Raycast against level walls & floors
      _raycaster.set(sp.mesh.position, _dir);
      _raycaster.far = stepDist + 0.5;
      const wallHits = _raycaster.intersectObjects(this.world.surfaceTargets, false);
      if (wallHits.length > 0 || sp.mesh.position.y <= 0.12) {
        if (wallHits.length > 0) {
          sp.mesh.position.copy(wallHits[0].point);
          this.spawnBurst(wallHits[0].point.x, wallHits[0].point.y, wallHits[0].point.z, 10, 0xffe09a, 3.2);
        } else {
          sp.mesh.position.y = 0.12;
        }
        sp.active = false;
        sp.stuck = true;
        this.audio.playSpearImpact(false);
        continue;
      }

      // Advance position and pitch nose along trajectory
      sp.mesh.position.addScaledVector(sp.vel, dt);
      _v2.copy(sp.mesh.position).add(sp.vel);
      sp.mesh.lookAt(_v2);
    }
  }

  // =========================================================================
  // PARTICLES & JUICE
  // =========================================================================
  private spawnBurst(
    x: number,
    y: number,
    z: number,
    count: number,
    hexColor: number,
    speed: number,
  ): void {
    _colorTmp.setHex(hexColor);
    let spawned = 0;
    for (let i = 0; i < this.maxParticles && spawned < count; i++) {
      const p = this.particles[i];
      if (p.life > 0) continue;
      p.pos.set(x + rnd(-0.2, 0.2), y + rnd(-0.2, 0.2), z + rnd(-0.2, 0.2));
      p.vel.set(rnd(-1, 1) * speed, rnd(0.4, 1.5) * speed, rnd(-1, 1) * speed);
      p.maxLife = rnd(0.35, 0.8);
      p.life = p.maxLife;
      p.color.copy(_colorTmp);
      spawned++;
    }
  }

  private updateParticles(dt: number): void {
    let anyActive = false;
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      const idx = i * 3;
      if (p.life <= 0) {
        this.particlePositions[idx + 1] = -100;
        continue;
      }
      anyActive = true;
      p.life -= dt;
      p.vel.y -= 9.5 * dt;
      p.pos.addScaledVector(p.vel, dt);
      if (p.pos.y < 0.06) {
        p.pos.y = 0.06;
        p.vel.y *= -0.35;
        p.vel.x *= 0.6;
        p.vel.z *= 0.6;
      }
      const fade = clamp(p.life / p.maxLife, 0, 1);
      this.particlePositions[idx] = p.pos.x;
      this.particlePositions[idx + 1] = p.pos.y;
      this.particlePositions[idx + 2] = p.pos.z;
      this.particleColors[idx] = p.color.r * fade;
      this.particleColors[idx + 1] = p.color.g * fade;
      this.particleColors[idx + 2] = p.color.b * fade;
    }
    if (anyActive) {
      this.particlePoints.geometry.attributes.position.needsUpdate = true;
      this.particlePoints.geometry.attributes.color.needsUpdate = true;
    }
  }

  // =========================================================================
  // GUARD, BOSS & ALLY AI
  // =========================================================================
  private hurtPlayer(amount: number): void {
    if (this.mode !== 'play') return;
    this.player.hp = Math.max(0, this.player.hp - amount);
    this.hitFlash = 0.95;
    this.hitFlashGold = false;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.38);
    this.audio.playPlayerHurt();
    if (this.player.hp <= 0) {
      this.mode = 'dead';
      this.releaseLock();
      this.emitHud();
    }
  }

  private alertGuardArea(source: GuardEntity): void {
    const wasAnyAlerted = this.guards.some((g) => g.alerted && g.dead === 0);
    source.alerted = true;
    const sx = source.human.group.position.x;
    const sz = source.human.group.position.z;
    for (const o of this.guards) {
      if (o.dead > 0 || o.alerted) continue;
      if (Math.hypot(o.human.group.position.x - sx, o.human.group.position.z - sz) < 26) {
        o.alerted = true;
      }
    }
    if (!wasAnyAlerted) {
      this.audio.playWarHorn(1.1);
    }
  }

  private killGuard(g: GuardEntity, wasStealth: boolean): void {
    if (g.dead > 0) return;
    g.dead = 0.01;
    this.player.kills++;
    if (g.human.telegraphRing) {
      (g.human.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
    }
    if (g.isBoss) {
      this.mode = 'kill';
      this.killSlowTimer = 0;
      this.captionQueue = [];
      this.activeCaptionTimer = 0;
      this.enqueueCaption(STRINGS[this.language].narration.belshazzarFalls, 4000);
      this.audio.playShockwave();
      this.audio.playWarHorn(0.72);
      this.hitstopTimer = 0.08;
      this.emitHud();
    } else if (!wasStealth) {
      this.audio.playFleshHit(false);
    }
  }

  private updateHitFlash(human: ArticulatedHuman, flashTimer: number): void {
    const intensity = flashTimer > 0 ? 0.9 : 0;
    for (const m of human.flashMaterials) {
      m.emissive.setHex(flashTimer > 0 ? 0xff7744 : 0x000000);
      m.emissiveIntensity = intensity;
    }
  }

  private resolveWorldObstacles(x: number, z: number, radius: number): [number, number] {
    let rx = x;
    let rz = z;
    // Solid cylindrical pillars, Palace of Nebuchadnezzar columns & standing braziers
    for (const c of this.world.circleColliders) {
      const dx = rx - c.x;
      const dz = rz - c.z;
      const minD = c.r + radius;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD) {
        if (dSq > 0.00001) {
          const d = Math.sqrt(dSq);
          rx = c.x + (dx / d) * minD;
          rz = c.z + (dz / d) * minD;
        } else {
          rx = c.x + minD;
        }
      }
    }
    // Solid box obstacles (Palace transition piers & Ishtar Gate Lamassu plinths)
    for (const b of this.world.boxColliders) {
      const closestX = clamp(rx, b.x - b.hx, b.x + b.hx);
      const closestZ = clamp(rz, b.z - b.hz, b.z + b.hz);
      const dx = rx - closestX;
      const dz = rz - closestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        if (dSq > 0.00001) {
          const d = Math.sqrt(dSq);
          rx = closestX + (dx / d) * radius;
          rz = closestZ + (dz / d) * radius;
        } else {
          // Center inside box: push out along shallowest axis
          const penX = b.hx - Math.abs(rx - b.x);
          const penZ = b.hz - Math.abs(rz - b.z);
          if (penX < penZ) {
            rx = b.x + (rx >= b.x ? b.hx + radius : -(b.hx + radius));
          } else {
            rz = b.z + (rz >= b.z ? b.hz + radius : -(b.hz + radius));
          }
        }
      }
    }
    const bnd = Math.max(2.2, getCorridorBound(rz) - Math.min(radius, 0.9));
    rx = clamp(rx, -bnd, bnd);
    return [rx, rz];
  }

  private updateGuard(g: GuardEntity, dt: number, t: number, sneaking: boolean, sprinting: boolean): void {
    const h = g.human;
    const m = h.group;

    if (g.flashTimer > 0) {
      g.flashTimer = Math.max(0, g.flashTimer - dt);
      this.updateHitFlash(h, g.flashTimer);
    }

    // Subtle bleeding droplets from wounded or freshly fallen enemies
    if (g.bleedTimer > 0) {
      g.bleedTimer = Math.max(0, g.bleedTimer - dt);
      g.bleedTick -= dt;
      if (g.bleedTick <= 0) {
        g.bleedTick = g.dead > 0 ? 0.45 : 0.32;
        const dropY = g.dead > 0 ? 0.25 : 1.15;
        this.spawnBurst(m.position.x, dropY, m.position.z, 2, 0x9c0a0c, 1.15);
      }
    }

    if (g.dead > 0) {
      g.dead += dt;
      const fallP = Math.min(1, g.dead * 2.3);
      m.rotation.x = fallP * (PI / 2 - 0.04);
      m.position.y = fallP * (g.isBoss ? 0.28 : 0.22);
      if (g.dead > 7.5 && !g.isBoss) m.visible = false;
      return;
    }

    if (g.staggerTimer > 0) {
      g.staggerTimer -= dt;
      h.torso.rotation.x = -0.25 * (g.staggerTimer / 0.4);
      return;
    }
    h.torso.rotation.x = lerp(h.torso.rotation.x, 0, Math.min(1, dt * 8));

    const dx = this.player.x - m.position.x;
    const dz = this.player.z - m.position.z;
    const dist = Math.hypot(dx, dz) || 1;

    // =========================================================================
    // BELSHAZZAR 3-PHASE BOSS AI
    // =========================================================================
    if (g.isBoss) {
      const hpRatio = g.hp / g.maxHp;
      const str = STRINGS[this.language];

      // Phase transitions
      if (hpRatio <= 0.65 && g.bossPhase < 2) {
        g.bossPhase = 2;
        if (!g.summonedPhase2) {
          g.summonedPhase2 = true;
          this.audio.playWarHorn(1.25);
          this.enqueueCaption(str.narration.belshazzarPhase2, 5200);
          // Summon 2 cobalt Babylonian Palace Guard reinforcements!
          const g1 = this.spawnGuard({ x: -8.5, z: -416, patrolAmp: 2 });
          const g2 = this.spawnGuard({ x: 8.5, z: -416, patrolAmp: 2 });
          g1.alerted = true;
          g2.alerted = true;
          this.spawnBurst(-8.5, 1.2, -416, 18, 0x6ea8ff, 4);
          this.spawnBurst(8.5, 1.2, -416, 18, 0x6ea8ff, 4);
        }
      }
      if (hpRatio <= 0.3 && g.bossPhase < 3) {
        g.bossPhase = 3;
        if (!g.announcedPhase3) {
          g.announcedPhase3 = true;
          this.audio.playWarHorn(0.95);
          this.enqueueCaption(str.narration.belshazzarPhase3, 5200);
          this.shakeIntensity = Math.max(this.shakeIntensity, 0.35);
        }
      }

      if (g.guardBrokenTimer > 0) {
        g.guardBrokenTimer = Math.max(0, g.guardBrokenTimer - dt);
        g.guarding = false;
        // Staggered open posture while guard is shattered!
        h.leftArm.rotation.set(0.2, 0, -0.75);
        h.rightArm.rotation.set(0.25, 0, 0.55);
        if (h.telegraphRing) (h.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
        return;
      }

      // Engage boss once player enters Throne Room
      if (!g.alerted && this.player.z < -398) {
        g.alerted = true;
      }
      if (!g.alerted) {
        h.rightArm.rotation.x = -0.35;
        return;
      }

      // Active windup & telegraphed attack execution
      if (g.windup > 0) {
        g.windup -= dt;
        const prog = 1 - clamp(g.windup / g.windupMax, 0, 1);

        if (h.bladeGlow) {
          h.bladeGlow.emissive.setHex(g.windupType === 'shockwave' ? 0xff4422 : 0xffaa22);
          h.bladeGlow.emissiveIntensity = 0.8 + prog * 2.2;
        }

        if (g.windupType === 'cleave') {
          m.rotation.y = Math.atan2(dx, dz);
          h.rightArm.rotation.x = lerp(-0.5, -2.75, prog);
          h.leftArm.rotation.x = -0.5;
        } else if (g.windupType === 'whirlwind') {
          h.rightArm.rotation.z = -1.25;
          h.rightArm.rotation.x = -1.2;
          if (h.telegraphRing) {
            const rm = h.telegraphRing.material as THREE.MeshBasicMaterial;
            rm.color.setHex(0xffb43a);
            rm.opacity = 0.25 + prog * 0.55;
            const sc = lerp(1.2, 3.6, prog);
            h.telegraphRing.scale.setScalar(sc);
          }
        } else if (g.windupType === 'shockwave') {
          m.rotation.y = Math.atan2(dx, dz);
          h.rightArm.rotation.x = -2.95;
          h.leftArm.rotation.x = -2.2;
          if (h.telegraphRing) {
            const rm = h.telegraphRing.material as THREE.MeshBasicMaterial;
            rm.color.setHex(0xff4a2a);
            rm.opacity = 0.3 + prog * 0.65;
            const sc = lerp(1.5, 5.0, prog);
            h.telegraphRing.scale.setScalar(sc);
          }
        } else if (g.windupType === 'charge') {
          h.leftArm.rotation.x = -1.35;
          m.position.x += g.chargeDirX * 8.5 * dt;
          m.position.z += g.chargeDirZ * 8.5 * dt;
        }

        // Execute strike at windup completion!
        if (g.windup <= 0) {
          if (h.bladeGlow) {
            h.bladeGlow.emissive.setHex(0x5c3600);
            h.bladeGlow.emissiveIntensity = 0.5;
          }
          if (h.telegraphRing) {
            (h.telegraphRing.material as THREE.MeshBasicMaterial).opacity = 0;
          }

          if (g.windupType === 'cleave') {
            h.rightArm.rotation.x = 0.85;
            this.audio.playSwordSwing(0);
            if (dist < 3.6) this.hurtPlayer(20);
            this.damageNearbyAllies(m.position.x, m.position.z, 3.4, 28);
            this.spawnBurst(m.position.x, 1.0, m.position.z, 14, 0xffc65c, 4.5);
          } else if (g.windupType === 'whirlwind') {
            m.rotation.y += PI * 1.8;
            this.audio.playSwordSwing(1);
            this.audio.playSteelClash(true);
            this.shakeIntensity = Math.max(this.shakeIntensity, 0.3);
            if (dist < 4.5) this.hurtPlayer(22);
            this.damageNearbyAllies(m.position.x, m.position.z, 4.6, 34);
            this.spawnBurst(m.position.x, 1.4, m.position.z, 26, 0xffd268, 6.2);
          } else if (g.windupType === 'shockwave') {
            h.rightArm.rotation.x = 0.9;
            this.audio.playShockwave();
            this.shakeIntensity = Math.max(this.shakeIntensity, 0.58);
            if (dist < 6.4) this.hurtPlayer(26);
            this.damageNearbyAllies(m.position.x, m.position.z, 6.4, 42);
            this.spawnBurst(m.position.x, 0.35, m.position.z, 36, 0xff8a36, 7.8);
          } else if (g.windupType === 'charge') {
            if (dist < 2.8) this.hurtPlayer(18);
          }

          g.windupType = 'none';
          g.attackCd = g.bossPhase === 3 ? 1.15 : g.bossPhase === 2 ? 1.45 : 1.75;
          // Drop guard briefly during recovery so player can punish!
          g.guarding = false;
        }
        m.position.z = clamp(m.position.z, -434, 4);
        const [bx, bz] = this.resolveWorldObstacles(m.position.x, m.position.z, 0.85);
        m.position.x = bx;
        m.position.z = bz;
        return;
      }

      // Boss movement & attack decision — Belshazzar can freely pursue Cyrus out of the Throne Room and Palace!
      let goalX = this.player.x;
      let goalZ = this.player.z;
      // Smoothly funnel Belshazzar through narrow arches if player retreated past a doorway
      const arches: Array<{ z: number; halfW: number }> = [
        { z: -401, halfW: 8.2 },
        { z: -340, halfW: 5.5 },
        { z: -263, halfW: 2.8 },
      ];
      for (const arch of arches) {
        const across =
          (m.position.z < arch.z - 2 && this.player.z > arch.z + 1) ||
          (m.position.z > arch.z + 2 && this.player.z < arch.z - 1);
        if (across && Math.abs(m.position.x) > arch.halfW) {
          goalX = clamp(this.player.x, -arch.halfW * 0.65, arch.halfW * 0.65);
          goalZ = arch.z;
          break;
        }
      }
      const gdx = goalX - m.position.x;
      const gdz = goalZ - m.position.z;
      const gDist = Math.hypot(gdx, gdz) || 1;
      m.rotation.y = Math.atan2(gdx, gdz);

      const speed = g.bossPhase === 3 ? 5.2 : g.bossPhase === 2 ? 4.7 : 4.2;
      if (dist > 2.6) {
        m.position.x += (gdx / gDist) * speed * dt;
        m.position.z += (gdz / gDist) * speed * dt;
        const walk = Math.sin(t * 7.5 + g.phase);
        h.leftLeg.rotation.x = walk * 0.5;
        h.rightLeg.rotation.x = -walk * 0.5;
      }

      g.attackCd -= dt;
      // Raise golden sun-shield while closing distance (unless in brief post-attack vulnerability)
      g.guarding = g.attackCd < 0.9;
      h.leftArm.rotation.set(g.guarding ? -1.15 : -0.35, g.guarding ? 0.55 : 0, 0);
      h.rightArm.rotation.set(-0.45 + Math.sin(t * 3) * 0.12, 0, 0);

      if (g.attackCd <= 0) {
        const roll = Math.random();
        if (g.bossPhase === 3 && roll < 0.42 && dist < 8.0) {
          g.windupType = 'shockwave';
          g.windupMax = 1.05;
          g.windup = g.windupMax;
          this.audio.playWarHorn(1.3);
        } else if (g.bossPhase >= 2 && roll < 0.72 && dist < 5.2) {
          g.windupType = 'whirlwind';
          g.windupMax = 0.85;
          g.windup = g.windupMax;
          this.audio.playSteelClash(false);
        } else if (dist > 5.0 && dist < 11.0 && g.bossPhase >= 2) {
          g.windupType = 'charge';
          g.windupMax = 0.62;
          g.windup = g.windupMax;
          g.chargeDirX = gdx / gDist;
          g.chargeDirZ = gdz / gDist;
        } else if (dist < 4.0) {
          g.windupType = 'cleave';
          g.windupMax = 0.72;
          g.windup = g.windupMax;
        }
      }

      m.position.z = clamp(m.position.z, -434, 4);
      const [bx, bz] = this.resolveWorldObstacles(m.position.x, m.position.z, 0.85);
      m.position.x = bx;
      m.position.z = bz;
      return;
    }

    // =========================================================================
    // STANDARD BABYLONIAN GUARD AI
    // =========================================================================
    if (g.alerted) {
      // Pick closest target: player OR a nearby living Persian Immortal!
      let targetX = this.player.x;
      let targetZ = this.player.z;
      let targetDist = dist;
      let targetAlly: AllyEntity | null = null;

      for (const a of this.allies) {
        if (a.dead > 0) continue;
        const ad = Math.hypot(
          a.human.group.position.x - m.position.x,
          a.human.group.position.z - m.position.z,
        );
        if (ad < targetDist * 0.85 && ad < 12) {
          targetDist = ad;
          targetX = a.human.group.position.x;
          targetZ = a.human.group.position.z;
          targetAlly = a;
        }
      }

      const tdx = targetX - m.position.x;
      const tdz = targetZ - m.position.z;
      const td = Math.hypot(tdx, tdz) || 1;
      m.rotation.y = Math.atan2(tdx, tdz);

      if (td > 2.0) {
        const s = 4.9 * dt;
        m.position.x += (tdx / td) * s;
        m.position.z += (tdz / td) * s;
        const walk = Math.sin(t * 8.5 + g.phase);
        h.leftLeg.rotation.x = walk * 0.55;
        h.rightLeg.rotation.x = -walk * 0.55;
      }

      g.attackCd -= dt;
      if (td < 2.5 && g.attackCd <= 0) {
        g.attackCd = 0.95;
        h.rightArm.rotation.x = -1.75;
        if (targetAlly) {
          this.damageAlly(targetAlly, 16);
        } else {
          this.hurtPlayer(13);
        }
      } else {
        h.rightArm.rotation.x = lerp(h.rightArm.rotation.x, -0.8 + Math.sin(t * 6 + g.phase) * 0.25, dt * 8);
        h.leftArm.rotation.x = -0.65;
      }
    } else {
      // Patrol along corridor & watch/listen for Cyrus
      g.phase += dt * 0.8;
      m.position.z = g.z0 + Math.sin(g.phase) * g.patrolAmp;
      m.rotation.y = Math.cos(g.phase) > 0 ? 0 : PI;
      const walk = Math.sin(t * 5.2 + g.phase);
      h.leftLeg.rotation.x = walk * 0.35;
      h.rightLeg.rotation.x = -walk * 0.35;
      h.rightArm.rotation.x = -0.3;

      const fx = Math.sin(m.rotation.y);
      const fz = Math.cos(m.rotation.y);
      const facingDot = (dx * fx + dz * fz) / dist;
      const detectRange = sneaking ? 6.2 : sprinting ? 26.5 : 19.5;
      const closeHear = sneaking ? 2.1 : sprinting ? 7.5 : 3.6;
      const spotted = dist < closeHear || (dist < detectRange && facingDot > 0.22);

      g.det = clamp(
        g.det + (spotted ? dt * (2.5 - dist / detectRange) : -dt * 0.42),
        0,
        1,
      );
      if (g.det >= 1) {
        this.alertGuardArea(g);
      }
    }

    // Keep living guards separated from each other and solid against Palace columns & statues
    for (const other of this.guards) {
      if (other === g || other.dead > 0) continue;
      const odx = m.position.x - other.human.group.position.x;
      const odz = m.position.z - other.human.group.position.z;
      const minD = other.isBoss ? 1.2 : 0.85;
      const odSq = odx * odx + odz * odz;
      if (odSq < minD * minD && odSq > 0.0001) {
        const od = Math.sqrt(odSq);
        m.position.x += (odx / od) * (minD - od) * 0.5;
        m.position.z += (odz / od) * (minD - od) * 0.5;
      }
    }
    m.position.z = clamp(m.position.z, -434, 4);
    const [gx, gz] = this.resolveWorldObstacles(m.position.x, m.position.z, 0.56);
    m.position.x = gx;
    m.position.z = gz;
  }

  private damageAlly(ally: AllyEntity, dmg: number): void {
    if (ally.dead > 0) return;
    ally.hp = Math.max(0, ally.hp - dmg);
    ally.flashTimer = 0.16;
    this.spawnBurst(
      ally.human.group.position.x,
      1.3,
      ally.human.group.position.z,
      8,
      0xc92a2a,
      3.4,
    );
    if (ally.hp <= 0) {
      ally.dead = 0.01;
      this.aliveAllySlots[ally.slotIndex] = false;
      if (ally.human.hpBarGroup) ally.human.hpBarGroup.visible = false;
      this.audio.playFleshHit(false);
      this.showCallout(STRINGS[this.language].callouts.allyFallen, 2.2);
      this.stampBloodPool(ally.human.group.position.x, ally.human.group.position.z, 0.72);
      this.emitHud();
    }
  }

  private damageNearbyAllies(x: number, z: number, radius: number, dmg: number): void {
    for (const a of this.allies) {
      if (a.dead > 0) continue;
      if (Math.hypot(a.human.group.position.x - x, a.human.group.position.z - z) < radius) {
        this.damageAlly(a, dmg);
      }
    }
  }

  private updateAllies(dt: number, t: number, playerMoving: boolean): void {
    for (const a of this.allies) {
      const h = a.human;
      const m = h.group;

      if (a.flashTimer > 0) {
        a.flashTimer = Math.max(0, a.flashTimer - dt);
        this.updateHitFlash(h, a.flashTimer);
      }

      if (a.dead > 0) {
        a.dead += dt;
        const fallP = Math.min(1, a.dead * 2.2);
        m.rotation.x = fallP * (PI / 2 - 0.04);
        m.position.y = fallP * 0.22;
        if (a.dead > 8.5) m.visible = false;
        continue;
      }

      // Update floating diegetic HP bar (shown only when wounded!)
      if (h.hpBarGroup && h.hpBarFill) {
        const wounded = a.hp < a.maxHp;
        h.hpBarGroup.visible = wounded;
        if (wounded) {
          h.hpBarGroup.lookAt(this.camera.position);
          const ratio = clamp(a.hp / a.maxHp, 0, 1);
          h.hpBarFill.scale.x = Math.max(0.001, ratio);
          h.hpBarFill.position.x = -(1 - ratio) * 0.33;
        }
      }

      // Find nearest alerted Babylonian enemy
      let target: GuardEntity | null = null;
      let bestDist = 16;
      for (const g of this.guards) {
        if (g.dead > 0 || !g.alerted) continue;
        const d = Math.hypot(
          g.human.group.position.x - m.position.x,
          g.human.group.position.z - m.position.z,
        );
        if (d < bestDist) {
          bestDist = d;
          target = g;
        }
      }

      const bnd = getCorridorBound(this.player.z) - 0.9;
      let tx = clamp(this.player.x + a.offsetX, -bnd, bnd);
      let tz = this.player.z + a.offsetZ;
      let fighting = false;

      if (target) {
        tx = target.human.group.position.x;
        tz = target.human.group.position.z + 1.5;
        fighting = bestDist < 3.2;
      }

      const dx = tx - m.position.x;
      const dz = tz - m.position.z;
      const moveDist = Math.hypot(dx, dz);
      const speed = target ? 4.8 : 4.2;
      if (moveDist > 0.2) {
        const k = Math.min(1, (speed * dt) / moveDist);
        m.position.x += dx * k;
        m.position.z += dz * k;
        m.rotation.y = Math.atan2(dx, dz);
      } else {
        m.rotation.y = PI;
      }
      const [ax, az] = this.resolveWorldObstacles(m.position.x, m.position.z, 0.52);
      m.position.x = ax;
      m.position.z = az;

      const isWalking = moveDist > 0.25 || playerMoving || fighting;
      const walk = isWalking ? Math.sin(t * 8 + a.phase) : 0;
      h.leftLeg.rotation.x = walk * 0.45;
      h.rightLeg.rotation.x = -walk * 0.45;
      h.leftArm.rotation.x = fighting ? -0.95 : -0.3;

      if (fighting && target) {
        h.rightArm.rotation.x = -1.4 + Math.sin(t * 9 + a.phase) * 0.85;
        a.attackCd -= dt;
        if (a.attackCd <= 0) {
          a.attackCd = 1.75;
          target.hp -= target.isBoss ? 0.24 : 0.5;
          target.flashTimer = 0.1;
          this.audio.playSteelClash(false);
          this.spawnBurst(
            target.human.group.position.x,
            1.4,
            target.human.group.position.z,
            6,
            0xffd470,
            3.2,
          );
          if (target.hp <= 0) {
            this.killGuard(target, false);
          }
        }
      } else {
        h.rightArm.rotation.x = lerp(h.rightArm.rotation.x, -0.35, dt * 6);
      }
    }
  }

  // =========================================================================
  // MAIN GAMEPLAY UPDATE
  // =========================================================================
  private updateGameplay(dt: number, t: number): void {
    const p = this.player;
    p.attackCd = Math.max(0, p.attackCd - dt);
    p.spearCd = Math.max(0, p.spearCd - dt);
    p.spearRegenTimer = 0;

    const mounted = p.z > -149;
    const sneaking = !mounted && !!(this.sneakToggled || this.keys.ControlLeft || this.keys.ControlRight);
    const wantsSprint = !!(this.keys.ShiftLeft || this.keys.ShiftRight);

    // Turning with arrow keys
    const turnInput = (this.keys.ArrowLeft ? 1 : 0) - (this.keys.ArrowRight ? 1 : 0);
    p.yaw += turnInput * 2.0 * dt;

    // Movement vector
    let forward = (this.keys.KeyW || this.keys.ArrowUp ? 1 : 0) - (this.keys.KeyS || this.keys.ArrowDown ? 1 : 0) - this.touchJoyY;
    let strafe = (this.keys.KeyD ? 1 : 0) - (this.keys.KeyA ? 1 : 0) + this.touchJoyX;
    const mag = Math.hypot(forward, strafe);
    if (mag > 1) {
      forward /= mag;
      strafe /= mag;
    }
    const moving = mag > 0.1;

    // Sprinting & Stamina system ("امکان دویدن هم اضافه بشه")
    const sprinting = wantsSprint && moving && !sneaking && p.stamina > 4;
    if (sprinting) {
      p.stamina = Math.max(0, p.stamina - 24 * dt);
    } else {
      p.stamina = Math.min(p.maxStamina, p.stamina + (moving ? 14 : 24) * dt);
    }

    const baseSpeed = mounted ? 9.6 : 5.6;
    const speed = baseSpeed * (sneaking ? 0.46 : sprinting ? 1.56 : 1.0);

    p.x += (Math.cos(p.yaw) * strafe - Math.sin(p.yaw) * forward) * speed * dt;
    p.z += (-Math.sin(p.yaw) * strafe - Math.cos(p.yaw) * forward) * speed * dt;

    // Guard & Ally body pushout collision (cannot walk through soldiers!)
    for (const g of this.guards) {
      if (g.dead > 0) continue;
      const dx = p.x - g.human.group.position.x;
      const dz = p.z - g.human.group.position.z;
      const d = Math.hypot(dx, dz);
      const minD = g.isBoss ? 1.42 : 0.96;
      if (d < minD && d > 0.001) {
        p.x += (dx / d) * (minD - d);
        p.z += (dz / d) * (minD - d);
      }
    }
    for (const a of this.allies) {
      if (a.dead > 0) continue;
      const dx = p.x - a.human.group.position.x;
      const dz = p.z - a.human.group.position.z;
      const d = Math.hypot(dx, dz);
      const minD = 0.78;
      if (d < minD && d > 0.001) {
        p.x += (dx / d) * (minD - d);
        p.z += (dz / d) * (minD - d);
      }
    }

    p.z = clamp(p.z, -434.5, 6);
    const [px, pz] = this.resolveWorldObstacles(p.x, p.z, 0.58);
    p.x = px;
    p.z = clamp(pz, -434.5, 6);

    // Smooth FOV widening on Sprint / Gallop + Head bob + Footsteps
    const targetFov = sprinting ? 79 : sneaking ? 66 : mounted ? 73 : 70;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    const bobFreq = mounted ? (sprinting ? 13 : 9.5) : sprinting ? 13 : sneaking ? 5.5 : 8.5;
    const bobAmp = moving ? (mounted ? 0.065 : sprinting ? 0.075 : sneaking ? 0.025 : 0.045) : 0;
    const targetCamY = (mounted ? 2.65 : sneaking ? 1.06 : 1.74) + Math.sin(t * bobFreq) * bobAmp;

    // Decaying camera shake
    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 1.9);
    const sx = (Math.random() - 0.5) * this.shakeIntensity * 0.22;
    const sy = (Math.random() - 0.5) * this.shakeIntensity * 0.22;

    this.camera.position.set(
      p.x + sx,
      THREE.MathUtils.damp(this.camera.position.y, targetCamY, 12, dt) + sy,
      p.z,
    );
    this.camera.rotation.set(p.pitch, p.yaw, -strafe * (sprinting ? 0.025 : 0.01));

    // Step foley & sprint dust puffs
    if (moving) {
      p.stepTimer -= dt;
      if (p.stepTimer <= 0) {
        p.stepTimer = mounted ? (sprinting ? 0.24 : 0.34) : sprinting ? 0.28 : sneaking ? 0.54 : 0.42;
        this.audio.playStep(mounted, sprinting, sneaking);
        if (sprinting || mounted) {
          this.spawnBurst(p.x, 0.1, p.z + 0.4, 3, 0xb89c72, 1.4);
        }
      }
    }

    // First-person weapon & horse animations
    this.horseRig.visible = mounted;
    if (mounted) {
      this.horseRig.position.y = Math.sin(t * bobFreq) * (moving ? 0.04 : 0.01);
    }

    this.swingAnim = Math.max(0, this.swingAnim - dt * 4.4);
    const sw = this.swingAnim;
    const swDir = p.comboStep === 0 ? 1 : -1;
    this.swordRig.visible = !mounted || sw > 0.01;
    this.swordRig.rotation.set(
      0.34 - sw * 1.45,
      0.18 - sw * 0.72 * swDir,
      -0.32 + sw * 1.05 * swDir,
    );
    this.swordRig.position.set(
      0.42 - sw * 0.26 * swDir,
      -0.39 + Math.sin(t * bobFreq) * bobAmp * 0.4,
      -0.56 - sw * 0.14,
    );

    // Brief subtle blade glint only during the fastest peak of the swing (never lingers in air)
    const arcMat = this.slashArc.material as THREE.MeshBasicMaterial;
    arcMat.opacity = sw > 0.42 ? Math.sin(((sw - 0.42) / 0.58) * PI) * 0.32 : 0;
    this.slashArc.rotation.z = swDir * (-0.6 + (1 - sw) * 1.4);

    // Off-hand ready spear visibility & throw animation
    this.spearThrowAnim = Math.max(0, this.spearThrowAnim - dt * 4.0);
    this.readySpearRig.visible = !mounted && p.spears > 0;
    this.readySpearRig.position.set(
      -0.48,
      -0.34 + Math.sin(t * bobFreq + 1) * bobAmp * 0.35 - this.spearThrowAnim * 0.25,
      -0.58 - this.spearThrowAnim * 0.45,
    );

    // Story & Checkpoint Triggers
    const str = STRINGS[this.language];
    if (p.z < -148) {
      this.once('wg', () => {
        this.checkpointIndex = Math.max(this.checkpointIndex, 1);
        this.objectiveIndex = 1;
        p.spears = p.maxSpears;
        this.enqueueCaption(str.narration.waterGate, 7800);
        this.showCallout(str.callouts.checkpoint, 1.8);
      });
    }
    if (p.z < -226) {
      this.once('ig', () => {
        this.enqueueCaption(str.narration.ishtarGate, 7800);
        this.audio.playWarHorn(0.95);
      });
    }
    if (p.z < -269) {
      this.once('pa', () => {
        this.checkpointIndex = Math.max(this.checkpointIndex, 2);
        this.objectiveIndex = 2;
        p.spears = p.maxSpears;
        this.enqueueCaption(str.narration.palaceApproach, 7200);
        this.showCallout(str.callouts.checkpoint, 1.8);
      });
    }
    if (p.z < -345) {
      this.once('pl', () => {
        this.checkpointIndex = 3;
        p.spears = p.maxSpears;
        this.enqueueCaption(str.narration.palaceEnter, 6800);
        this.showCallout(str.callouts.checkpoint, 1.8);
      });
    }
    if (p.z < -398) {
      this.once('bs', () => {
        this.enqueueCaption(str.narration.belshazzarIntro, 6500);
        this.audio.playWarHorn(0.8);
      });
    }

    // Update all Guards, Boss, Allies & Thrown Spears
    let anyAlerted = false;
    for (const g of this.guards) {
      this.updateGuard(g, dt, t, sneaking, sprinting);
      if (g.dead === 0 && g.alerted) anyAlerted = true;
    }
    this.updateAllies(dt, t, moving);
    this.updateSpears(dt);

    // Slow out-of-combat health regeneration
    if (!anyAlerted) {
      p.hp = Math.min(p.maxHp, p.hp + 1.2 * dt);
    }

    this.audio.updateAmbience(dt, 0, anyAlerted, false);
  }

  // =========================================================================
  // CINEMATIC SLOW-MO BOSS KILL & LIBERATION FINALE
  // =========================================================================
  private updateBossKillSlowmo(dt: number, t: number): void {
    this.killSlowTimer += dt;
    if (this.bossEntity) {
      this.updateGuard(this.bossEntity, dt * 0.28, t, false, false);
      const bm = this.bossEntity.human.group;
      const angle = 0.8 + this.killSlowTimer * 0.85;
      const rad = lerp(5.8, 3.4, clamp(this.killSlowTimer / 3.8, 0, 1));
      this.swordRig.visible = false;
      this.horseRig.visible = false;
      this.readySpearRig.visible = false;
      this.camera.position.set(
        bm.position.x + Math.sin(angle) * rad,
        1.7 + Math.sin(this.killSlowTimer * 1.4) * 0.3,
        bm.position.z + Math.cos(angle) * rad,
      );
      this.camera.lookAt(bm.position.x, 1.15, bm.position.z);
    }
    if (this.killSlowTimer >= 4.0) {
      this.beginLiberationEnding();
    }
  }

  private beginLiberationEnding(): void {
    this.mode = 'end';
    this.endingTimer = 0;
    this.flagsTriggered = {};
    this.captionQueue = [];
    this.activeCaption = '';
    this.activeCaptionTimer = 0;

    this.world.endingGroup.visible = true;
    this.world.cylinderShowcase.visible = false;
    this.world.cyrus.cylinder.visible = true;
    this.alliesGroup.visible = false;
    this.guards.forEach((g) => {
      g.human.group.visible = false;
    });
    this.bloodDecals.forEach((d) => {
      d.visible = false;
    });
    this.spears.forEach((s) => this.scene.remove(s.mesh));
    this.spears = [];
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].life = 0;
      this.particlePositions[i * 3 + 1] = -999;
    }
    this.particlePoints.geometry.attributes.position.needsUpdate = true;
    this.horseRig.visible = false;
    this.swordRig.visible = false;
    this.readySpearRig.visible = false;
    this.slashArc.visible = false;
    this.releaseLock();
    this.audio.playWarHorn(1.0);
    this.emitHud();
  }

  private updateEnding(dt: number, t: number): void {
    this.endingTimer += dt;
    const et = this.endingTimer;
    this.dawnProgress = clamp((et - 2) / 34, 0, 1);

    // 4 Cinematic Camera Shots celebrating Cyrus, the Cylinder, the Freed Judean Exiles & Sunlit Ishtar Gate
    const shots: Array<[number, number, [number, number, number], [number, number, number], [number, number, number], [number, number, number]]> = [
      // Shot 1: Cyrus raising the Cyrus Cylinder on the sunlit dais
      [0, 18, [0, 2.0, -422], [0, 3.6, -437], [0, 3.2, -429], [0, 4.4, -436]],
      // Shot 2: Persian Immortals shattering the chains of the Judean exiles
      [18, 34, [4.2, 2.2, -408], [0, 1.7, -388], [-3.8, 2.6, -396], [0, 2.1, -380]],
      // Shot 3: Sweeping dolly down the Processional Way with exiles, Temple vessels & crimson banners
      [34, 52, [0, 3.5, -382], [0, 3.2, -325], [0, 5.2, -290], [0, 8.2, -248]],
      // Shot 4: Golden sunrise crowning the glazed lapis Ishtar Gate
      [52, 62, [0, 5.2, -290], [0, 8.2, -248], [0, 7.2, -276], [0, 10.5, -140]],
    ];

    const shot = shots.find((s) => et < s[1]) ?? shots[shots.length - 1];
    const k = smooth(clamp((et - shot[0]) / (shot[1] - shot[0]), 0, 1));
    this.camera.position.set(
      lerp(shot[2][0], shot[4][0], k),
      lerp(shot[2][1], shot[4][1], k),
      lerp(shot[2][2], shot[4][2], k),
    );
    this.camera.lookAt(
      lerp(shot[3][0], shot[5][0], k),
      lerp(shot[3][1], shot[5][1], k),
      lerp(shot[3][2], shot[5][2], k),
    );

    // Timed Bilingual Liberation Captions
    const captions = STRINGS[this.language].endingCaptions;
    captions.forEach((c, idx) => {
      if (et >= c[0]) {
        this.once(`endCap_${idx}`, () => this.enqueueCaption(c[1], c[2]));
      }
    });

    // Cyrus raises the Cylinder + Monumental 3D Cylinder rotates in golden sunbeam
    this.world.cyrus.rightArm.rotation.z = lerp(0.45, 2.88, smooth(clamp((et - 1.2) / 4.2, 0, 1)));
    const beamMat = this.world.sunBeam.material as THREE.MeshBasicMaterial;
    beamMat.opacity = 0.22 * smooth(clamp((et - 4) / 3.5, 0, 1));
    this.world.cyrusLight.intensity = 3.8 + Math.sin(t * 3.2) * 0.5;

    // Cyrus raises the Cylinder; once the monumental floating showcase rises, hide the hand-held copy so only one exists
    const showFloatingCyl = et >= 5.5;
    this.world.cyrus.cylinder.visible = !showFloatingCyl;
    this.world.cylinderShowcase.visible = showFloatingCyl;
    this.world.cylinderShowcase.rotation.y = t * 0.55;
    this.world.cylinderShowcase.position.y = 4.95 + Math.sin(t * 1.4) * 0.14;
    const cylScale = smooth(clamp((et - 5.5) / 2.5, 0, 1));
    this.world.cylinderShowcase.scale.setScalar(Math.max(0.001, cylScale));

    // Immortals cut the chains -> Chains burst apart in golden sparks at et = 23s!
    this.world.cutters.forEach((c, idx) => {
      c.rightArm.rotation.x = et > 18 && et < 24.5 ? -1.5 + Math.sin(et * 10 + idx) * 0.95 : -0.3;
    });

    if (et >= 23.0) {
      this.once('chainsBroken', () => {
        this.audio.playChainsShatter();
        this.hitFlash = 0.9;
        this.hitFlashGold = true;
        this.world.exiles.forEach((ex) => {
          if (ex.human.chains) ex.human.chains.visible = false;
          ex.walking = true;
          ex.human.group.rotation.y = 0;
          this.spawnBurst(
            ex.human.group.position.x,
            1.2,
            ex.human.group.position.z,
            5,
            0xffe38f,
            4.2,
          );
        });
      });
    }

    // Animate liberated Judean exiles & cheering Babylonians/Persians
    for (const ex of this.world.exiles) {
      const h = ex.human;
      if (ex.walking) {
        h.group.position.z += ex.speed * dt;
        const walk = Math.sin(t * 5.8 + ex.phase);
        h.leftLeg.rotation.x = walk * 0.45;
        h.rightLeg.rotation.x = -walk * 0.45;
        h.leftArm.rotation.z = -2.45 - Math.sin(t * 5.2 + ex.phase) * 0.25;
        h.rightArm.rotation.z = 2.45 + Math.sin(t * 5.2 + ex.phase + 1) * 0.25;
      } else {
        h.leftArm.rotation.z = 0;
        h.rightArm.rotation.z = 0;
      }
    }

    const cheering = et > 23.5;
    for (const c of this.world.crowd) {
      const v = 2.45 + Math.sin(t * 6.2 + c.phase) * 0.35;
      c.human.leftArm.rotation.z = cheering ? -v : 0;
      c.human.rightArm.rotation.z = cheering ? v : 0;
      c.human.group.position.y = cheering ? Math.abs(Math.sin(t * 5 + c.phase)) * 0.1 : 0;
    }

    // Falling golden rose petals
    if (et > 22) {
      this.world.petals.visible = true;
      const pp = this.world.petalPositions;
      const count = pp.length / 3;
      for (let i = 0; i < count; i++) {
        const j = i * 3;
        pp[j + 1] -= 1.25 * dt;
        pp[j] += Math.sin(t * 0.8 + i) * dt * 0.9;
        pp[j] = this.camera.position.x + ((((pp[j] - this.camera.position.x + 22) % 44) + 44) % 44) - 22;
        pp[j + 2] = this.camera.position.z + ((((pp[j + 2] - this.camera.position.z + 22) % 44) + 44) % 44) - 22;
        if (pp[j + 1] < 0) pp[j + 1] += 15;
      }
      this.world.petals.geometry.attributes.position.needsUpdate = true;
    }

    // Transition to Victory Screen after Animated Historical Empire Map completes
    if (et >= 81.5 && this.mode === 'end') {
      this.mode = 'fin';
      this.emitHud();
    }

    this.audio.updateAmbience(dt, this.dawnProgress, false, true);
  }

  // =========================================================================
  // SHARED ATMOSPHERE, TORCHES, FLAGS & BACKGROUND SKIRMISHES
  // =========================================================================
  private updateAtmosphere(dt: number, t: number): void {
    const d = smooth(this.dawnProgress);
    (this.scene.background as THREE.Color).copy(this.nightColor).lerp(this.dawnColor, d);
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color.copy(this.scene.background as THREE.Color);
    fog.density = lerp(0.0155, 0.0068, d);

    this.hemiLight.intensity = 0.65 + 0.65 * d;
    this.sunLight.intensity = 0.58 + 1.2 * d;
    this.sunLight.color.setHex(0x9cb4ff).lerp(_colorTmp.setHex(0xffc985), d);
    (this.world.stars.material as THREE.PointsMaterial).opacity = 1 - d;
    (this.world.moon.material as THREE.SpriteMaterial).opacity = 1 - d;
    (this.world.sunSprite.material as THREE.SpriteMaterial).opacity = d;
    this.world.skyGroup.position.copy(this.camera.position);

    // Torch flickering & nearest-6 dynamic PointLight assignment (zero array allocations!)
    const torches = this.world.torches;
    for (let i = 0; i < torches.length; i++) {
      const tr = torches[i];
      const fl = 1 + Math.sin(t * 9.2 + tr.phase) * 0.14 + Math.sin(t * 23 + tr.phase * 2) * 0.07;
      tr.flame.scale.setScalar(fl);
      (tr.glow.material as THREE.SpriteMaterial).opacity = 0.78 + (fl - 1);
      tr.distSq = tr.pos.distanceToSquared(this.camera.position);
    }

    // Pick 6 closest torches without allocating new arrays
    for (let slot = 0; slot < this.torchLights.length; slot++) {
      let bestIdx = slot;
      for (let j = slot + 1; j < torches.length; j++) {
        if (torches[j].distSq < torches[bestIdx].distSq) bestIdx = j;
      }
      if (bestIdx !== slot) {
        const tmp = torches[slot];
        torches[slot] = torches[bestIdx];
        torches[bestIdx] = tmp;
      }
      const chosen = torches[slot];
      if (chosen) {
        this.torchLights[slot].position.copy(chosen.pos);
        this.torchLights[slot].intensity = 2.1 * chosen.flame.scale.x * (1 - 0.45 * d);
      }
    }

    // Waving Achaemenid Falcon Royal Standards
    for (let fIdx = 0; fIdx < this.world.flagCloths.length; fIdx++) {
      const cloth = this.world.flagCloths[fIdx];
      if (!cloth.visible) continue;
      const posAttr = cloth.geometry.attributes.position as THREE.BufferAttribute;
      const orig = cloth.userData.origPos as Float32Array;
      for (let i = 0; i < posAttr.count; i++) {
        const u = (orig[i * 3] + 1.3) / 2.6;
        posAttr.array[i * 3 + 2] = Math.sin(u * 5.0 - t * 4.8 + fIdx) * 0.2 * u;
        posAttr.array[i * 3 + 1] = orig[i * 3 + 1] + Math.sin(u * 4.0 - t * 4.2) * 0.04 * u;
      }
      posAttr.needsUpdate = true;
    }

    // Drifting ambient desert dust motes around player
    const dp = this.world.dustPositions;
    const dCount = dp.length / 3;
    const cx = this.camera.position.x;
    const cz = this.camera.position.z;
    for (let i = 0; i < dCount; i++) {
      const j = i * 3;
      dp[j] += Math.sin(t * 0.32 + i) * dt * 0.42 + 0.28 * dt;
      dp[j + 1] += Math.sin(t * 0.52 + i * 2) * dt * 0.16;
      dp[j + 2] += Math.cos(t * 0.32 + i) * dt * 0.3;
      if (dp[j] < cx - 16) dp[j] += 32;
      if (dp[j] > cx + 16) dp[j] -= 32;
      if (dp[j + 2] < cz - 16) dp[j + 2] += 32;
      if (dp[j + 2] > cz + 16) dp[j + 2] -= 32;
      if (dp[j + 1] < 0.1) dp[j + 1] += 9.8;
      if (dp[j + 1] > 10) dp[j + 1] -= 9.8;
    }
    this.world.dustPoints.geometry.attributes.position.needsUpdate = true;

    // Background flank skirmishes (Crimson Persians vs Cobalt Babylonians)
    for (const pair of this.world.backgroundDuels) {
      const active =
        !this.world.endingGroup.visible && Math.abs(pair.z - cz) < 88;
      pair.persian.group.visible = active;
      pair.babylonian.group.visible = active;
      if (!active) continue;
      const cycle = (t + pair.phase * 3) % pair.fallPeriod;
      const falling = cycle > pair.fallPeriod - 3 ? cycle - (pair.fallPeriod - 3) : 0;
      const w = Math.sin(t * 6.2 + pair.phase);
      pair.persian.group.position.set(pair.x, 0, pair.z + 0.8 + w * 0.14);
      pair.persian.group.rotation.y = PI;
      pair.persian.rightArm.rotation.x = -1.45 + w * 0.82;
      pair.persian.leftArm.rotation.x = -0.45;

      pair.babylonian.group.position.set(
        pair.x,
        -Math.min(0.35, falling * 0.45),
        pair.z - 0.8 + (falling ? 0 : Math.sin(t * 6.2 + pair.phase + 3) * 0.14),
      );
      pair.babylonian.group.rotation.set(Math.min(PI / 2 - 0.1, falling * 2.6), 0, 0);
      pair.babylonian.rightArm.rotation.x = falling ? 0 : -1.45 + Math.sin(t * 6.2 + pair.phase + 3) * 0.82;
    }
  }

  // =========================================================================
  // MAIN RENDER LOOP (with GPU rAF & Software-WebGL afterDraw pacing)
  // =========================================================================
  private scheduleNextFrame(): void {
    if (this.destroyed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.destroyed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick(): void {
    if (this.destroyed) return;
    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    const t = this.clock.elapsedTime;

    // Timers for captions, callouts, hit flash, hitmarker
    if (this.activeCaptionTimer > 0) {
      this.activeCaptionTimer -= dt;
      if (this.activeCaptionTimer <= 0) this.advanceCaption();
    }
    if (this.calloutTimer > 0) {
      this.calloutTimer = Math.max(0, this.calloutTimer - dt);
      if (this.calloutTimer <= 0) this.calloutText = '';
    }
    if (this.hitMarkerTimer > 0) {
      this.hitMarkerTimer = Math.max(0, this.hitMarkerTimer - dt);
      if (this.hitMarkerTimer <= 0) this.hitMarker = 'none';
    }
    this.hitFlash = Math.max(0, this.hitFlash - dt * 1.9);

    // Hitstop freeze frame for visceral heavy impacts!
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
    } else if (this.mode === 'play') {
      this.updateGameplay(dt, t);
    } else if (this.mode === 'kill') {
      this.updateBossKillSlowmo(dt, t);
    } else if (this.mode === 'end' || this.mode === 'fin') {
      this.updateEnding(dt, t);
    } else if (this.mode === 'title') {
      // Atmospheric live-world title camera sweeping along the Processional Way & Ishtar Gate!
      this.horseRig.visible = false;
      this.swordRig.visible = false;
      this.readySpearRig.visible = false;
      this.camera.position.set(Math.sin(t * 0.16) * 2.6, 4.8 + Math.sin(t * 0.25) * 0.45, -214 + Math.cos(t * 0.12) * 14);
      this.camera.lookAt(0, 7.2, -263);
      this.audio.updateAmbience(dt, 0, false, false);
    }

    this.updateParticles(dt);
    this.updateAtmosphere(dt, t);
    this.renderer.render(this.scene, this.camera);

    // Throttled HUD sync (~20Hz) so React stays silky light while canvas runs at 60fps
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.05) {
      this.hudSyncAccum = 0;
      this.emitHud();
    }

    this.scheduleNextFrame();
  }

  private emitHud(): void {
    let maxDet = 0;
    let alerted = false;
    for (const g of this.guards) {
      if (g.dead === 0) {
        if (g.det > maxDet) maxDet = g.det;
        if (g.alerted) alerted = true;
      }
    }

    const alliesAlive = this.allies.filter((a) => a.dead === 0).length;
    const boss = this.bossEntity;
    const bossVisible = !!(boss && boss.dead === 0 && this.player.z < -392 && this.mode === 'play');
    const str = STRINGS[this.language];

    let bossTelegraph = '';
    if (boss && boss.windup > 0) {
      if (boss.windupType === 'cleave') bossTelegraph = str.bossTelegraphs.cleave;
      else if (boss.windupType === 'whirlwind') bossTelegraph = str.bossTelegraphs.whirlwind;
      else if (boss.windupType === 'shockwave') bossTelegraph = str.bossTelegraphs.shockwave;
      else if (boss.windupType === 'charge') bossTelegraph = str.bossTelegraphs.charge;
    }

    const mounted = this.player.z > -149;
    const sneaking = !mounted && !!(this.sneakToggled || this.keys.ControlLeft || this.keys.ControlRight);
    const sprinting = !!(this.keys.ShiftLeft || this.keys.ShiftRight) && !sneaking && this.player.stamina > 4;

    const mapVisible = (this.mode === 'end' || this.mode === 'fin') && this.endingTimer >= 58;
    const mapTime = Math.max(0, this.endingTimer - 59.2);

    this.onHudUpdate({
      mode: this.mode,
      hp: Math.round(this.player.hp),
      maxHp: this.player.maxHp,
      stamina: Math.round(this.player.stamina),
      maxStamina: this.player.maxStamina,
      detection: maxDet,
      alerted,
      sneaking,
      sprinting,
      mounted,
      spears: this.player.spears,
      maxSpears: this.player.maxSpears,
      alliesAlive,
      alliesTotal: 6,
      kills: this.player.kills,
      stealthKills: this.player.stealthKills,
      objectiveIndex: this.objectiveIndex,
      checkpointIndex: this.checkpointIndex,
      bossVisible,
      bossHp: boss ? Math.max(0, boss.hp) : 0,
      bossMaxHp: boss ? boss.maxHp : 28,
      bossPhase: boss ? boss.bossPhase : 1,
      bossGuarding: !!(boss && boss.guarding && boss.guardBrokenTimer <= 0),
      bossBroken: !!(boss && boss.guardBrokenTimer > 0),
      bossTelegraph,
      caption: this.activeCaption,
      captionVisible: this.activeCaptionTimer > 0,
      callout: this.calloutText,
      calloutVisible: this.calloutTimer > 0,
      hitFlash: this.hitFlash,
      hitFlashGold: this.hitFlashGold,
      hitMarker: this.hitMarker,
      pointerLocked: this.pointerLocked,
      mapVisible,
      mapTime,
      cylinderShowcase: this.mode === 'end' && this.endingTimer > 6 && this.endingTimer < 22,
      muted: this.audio.isMuted(),
    });
  }

  public dispose(): void {
    this.destroyed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.resizeHandler);
    window.removeEventListener('keydown', this.keyDownHandler);
    window.removeEventListener('keyup', this.keyUpHandler);
    window.removeEventListener('blur', this.blurHandler);
    window.removeEventListener('mousemove', this.mouseMoveHandler);
    window.removeEventListener('mousedown', this.mouseDownHandler);
    window.removeEventListener('mouseup', this.mouseUpHandler);
    window.removeEventListener('contextmenu', this.contextMenuHandler);
    document.removeEventListener('pointerlockchange', this.pointerLockHandler);
    this.releaseLock();
    this.audio.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
