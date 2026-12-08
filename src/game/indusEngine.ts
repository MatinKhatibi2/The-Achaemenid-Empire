import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AncientAudioEngine } from './audio';
import { INDUS_STRINGS } from './indusI18n';
import {
  buildIndusLevel,
  updateBackgroundArmies,
  type IndusLevelData,
} from './indusLevel';
import {
  createIndianWarriorRig,
  createIndusImmortalRig,
  createWarElephantRig,
  type ElephantRig,
  type IndianWarriorRig,
  type IndusImmortalRig,
} from './indusModels';
import { createIndusTextures, type IndusTextures } from './indusTextures';
import type { GameMode, HitMarkerType, HudState, IndusFormation, Language } from './types';

interface IndianSoldier {
  id: number;
  role: 'spearman' | 'archer';
  rig: IndianWarriorRig;
  x: number;
  y: number;
  z: number;
  rotY: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  deathT: number;
  act: 1 | 2 | 3 | 4;
  towerId?: number;
  attackCd: number;
  swingT: number;
  walkPhase: number;
  hitFlash: number;
  damage: number;
  fallingFromTower?: boolean;
  fallVx?: number;
  fallVy?: number;
  fallVz?: number;
}

interface WarElephantEntity {
  id: number;
  isRoyalBoss: boolean;
  rig: ElephantRig;
  x: number;
  z: number;
  rotY: number;
  hp: number;
  maxHp: number;
  panic: number; // 0..100
  lastPanicT: number;
  state: 'idle' | 'advance' | 'telegraphCharge' | 'charging' | 'slamming' | 'stampeding' | 'routed';
  stateT: number;
  chargeDirX: number;
  chargeDirZ: number;
  shootCd: number;
  stompCd: number;
  walkPhase: number;
  act: 2 | 3 | 4;
  hitFlash: number;
}

interface RajaBossEntity {
  rig: IndianWarriorRig;
  active: boolean;
  alive: boolean;
  x: number;
  z: number;
  rotY: number;
  hp: number;
  maxHp: number;
  attackCd: number;
  attackKind: 'none' | 'slash' | 'leap';
  attackT: number;
  attackHitDone: boolean;
  deathT: number;
  walkPhase: number;
}

interface VanguardImmortal {
  id: number;
  rig: IndusImmortalRig;
  x: number;
  z: number;
  rotY: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  attackCd: number;
  swingT: number;
  walkPhase: number;
}

interface Projectile {
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fromPlayer: boolean;
  isFire: boolean;
  life: number;
  damage: number;
}

interface FlameBurst {
  sprite: THREE.Sprite;
  life: number;
  maxLife: number;
  maxScale: number;
}

export class IndusGameEngine {
  private container: HTMLElement;
  private onHudUpdate: (hud: HudState) => void;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private tex: IndusTextures;
  private level: IndusLevelData;
  private audio = new AncientAudioEngine();

  private isSoftwareGL = false;
  private rafId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudEmitAccum = 0;
  private disposed = false;

  private language: Language = 'en';
  private mode: GameMode = 'title';
  private introT = 0;
  private endT = 0;
  private killT = 0;
  private captionIdxIntro = -1;
  private captionIdxEnd = -1;

  // Player state (Darius the Great on foot)
  private px = 0;
  private pz = 12;
  private py = 0;
  private yaw = 0; // 0 looks along -Z (north toward Gandhara -> Indus -> Temple)
  private pitch = 0;
  private hp = 100;
  private maxHp = 100;
  private stamina = 100;
  private maxStamina = 100;
  private lastHurtT = -10;
  private arrows = 22;
  private maxArrows = 24;
  private fireArrows = 3;
  private maxFireArrows = 5;
  private blocking = false;
  private swordCd = 0;
  private swordSwingT = 0;
  private comboStep = 0;
  private bowCd = 0;
  private hornCd = 0;
  private bobPhase = 0;
  private stepAccum = 0;
  private shake = 0;

  // Wolf-Circling Target Lock-On
  private lockedTarget: { type: 'elephant' | 'soldier' | 'raja'; id: number } | null = null;

  // Tactical Immortals Formation (1: Shield Wall, 2: Split Gap, 3: Charge)
  private formation: IndusFormation = 'shield';

  // First-person viewmodel (Akinakes Sword + Notched Achaemenid Shield + Bow flash)
  private vmGroup: THREE.Group;
  private vmSword: THREE.Group;
  private vmShield: THREE.Group;
  private vmBow: THREE.Group;
  private vmBowFlame: THREE.Sprite;
  private bowShowT = 0;

  // Entities
  private soldiers: IndianSoldier[] = [];
  private elephants: WarElephantEntity[] = [];
  private raja!: RajaBossEntity;
  private immortals: VanguardImmortal[] = [];
  private projectiles: Projectile[] = [];
  private flameBursts: FlameBurst[] = [];

  // Progression & Stats
  private checkpointIndex = 0;
  private objectiveIndex = 0;
  private kills = 0;
  private elephantsRouted = 0;
  private towersBurned = 0;
  private narratedActs = new Set<string>();
  private bossActive = false;
  private bossPhase: 1 | 2 | 3 = 1;
  private bossTelegraph = '';
  private rajaReinforcementsSpawned = false;

  // HUD feedback
  private caption = '';
  private captionUntil = 0;
  private callout = '';
  private calloutUntil = 0;
  private hitFlash = 0;
  private hitFlashGold = false;
  private hitMarker: HitMarkerType = 'none';
  private hitMarkerT = 0;
  private pointerLocked = false;
  private canIgniteBrazier = false;

  // Input state
  private keys = new Set<string>();
  private mouseDownL = false;
  private mouseDownR = false;
  private touchJoyX = 0;
  private touchJoyY = 0;
  private touchSprint = false;
  private touchBlock = false;

  // Bound event listeners
  private onResizeBound: () => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onMouseMoveBound: (e: MouseEvent) => void;
  private onMouseDownBound: (e: MouseEvent) => void;
  private onMouseUpBound: (e: MouseEvent) => void;
  private onContextMenuBound: (e: MouseEvent) => void;
  private onPointerLockChangeBound: () => void;

  constructor(container: HTMLElement, onHudUpdate: (hud: HudState) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    // Renderer setup with software WebGL detection
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    try {
      const gl = this.renderer.getContext();
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
      this.isSoftwareGL = /swiftshader|llvmpipe|software|basic render/i.test(rStr);
      if (this.isSoftwareGL) {
        this.renderer.setPixelRatio(1);
        this.renderer.shadowMap.enabled = false;
      }
    } catch {
      // ignore
    }

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xcfa672);
    this.scene.fog = new THREE.FogExp2(0xc49c6e, 0.0068);

    this.camera = new THREE.PerspectiveCamera(
      66,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.12,
      460,
    );
    this.scene.add(this.camera);

    // Subtle PBR environment reflections via RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Warm Golden Monsoon Sunlight + Sky/Earth Hemisphere Fill
    const hemi = new THREE.HemisphereLight(0xffe7bd, 0x624d34, 0.92);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffe1a8, 1.85);
    sun.position.set(68, 95, 34);
    sun.castShadow = !this.isSoftwareGL;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 340;
    const d = 120;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x7fb4c4, 0.42);
    rim.position.set(-70, 38, -140);
    this.scene.add(rim);

    // Textures & Continuous 3-Act Indus Battlefield
    this.tex = createIndusTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.level = buildIndusLevel(this.tex);
    this.scene.add(this.level.root);

    // First-person Viewmodel (Akinakes Sword + Notched Achaemenid Shield + Persian Bow)
    const vm = this.buildFirstPersonViewmodel();
    this.vmGroup = vm.group;
    this.vmSword = vm.sword;
    this.vmShield = vm.shield;
    this.vmBow = vm.bow;
    this.vmBowFlame = vm.bowFlame;
    this.camera.add(this.vmGroup);
    this.vmGroup.visible = false;

    // Build initial combat entities
    this.spawnAllEntities();

    // Bind listeners
    this.onResizeBound = this.handleResize.bind(this);
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onMouseMoveBound = this.handleMouseMove.bind(this);
    this.onMouseDownBound = this.handleMouseDown.bind(this);
    this.onMouseUpBound = this.handleMouseUp.bind(this);
    this.onContextMenuBound = (e: MouseEvent) => e.preventDefault();
    this.onPointerLockChangeBound = () => {
      this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
      this.emitHud();
    };

    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('mousemove', this.onMouseMoveBound);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDownBound);
    window.addEventListener('mouseup', this.onMouseUpBound);
    this.renderer.domElement.addEventListener('contextmenu', this.onContextMenuBound);
    document.addEventListener('pointerlockchange', this.onPointerLockChangeBound);

    this.lastTime = performance.now();
    this.emitHud();
    this.loop(this.lastTime);
  }

  private buildFirstPersonViewmodel(): {
    group: THREE.Group;
    sword: THREE.Group;
    shield: THREE.Group;
    bow: THREE.Group;
    bowFlame: THREE.Sprite;
  } {
    const group = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6bc4e, roughness: 0.28, metalness: 0.88 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xd8dfe6, roughness: 0.26, metalness: 0.9 });
    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xa21e22, roughness: 0.58 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3718, roughness: 0.78 });

    // Right hand: Gilded Persian Akinakes Sword
    const sword = new THREE.Group();
    sword.position.set(0.42, -0.34, -0.58);
    sword.rotation.set(0.18, -0.22, 0.14);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.22, 8), woodMat);
    sword.add(grip);
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), goldMat);
    pommel.position.y = -0.12;
    sword.add(pommel);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.036, 0.05), goldMat);
    guard.position.y = 0.11;
    sword.add(guard);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.68, 0.014), steelMat);
    blade.position.y = 0.46;
    sword.add(blade);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.14, 4), steelMat);
    tip.position.y = 0.86;
    tip.rotation.y = Math.PI / 4;
    sword.add(tip);
    group.add(sword);

    // Left hand: Crescent-Notched Achaemenid Shield
    const shield = new THREE.Group();
    shield.position.set(-0.48, -0.42, -0.54);
    shield.rotation.set(0.1, 0.42, -0.06);
    const sFace = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.038), crimsonMat);
    shield.add(sFace);
    const sRim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.026), goldMat);
    sRim.position.z = -0.008;
    shield.add(sRim);
    const sBoss = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), goldMat);
    sBoss.position.z = 0.024;
    shield.add(sBoss);
    group.add(shield);

    // Recurve Persian Bow (pops forward smoothly when shooting Q)
    const bow = new THREE.Group();
    bow.position.set(-0.14, -0.22, -0.52);
    bow.visible = false;
    const bowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.45, -0.08),
      new THREE.Vector3(0, -0.18, 0.1),
      new THREE.Vector3(0, 0.18, 0.1),
      new THREE.Vector3(0, 0.45, -0.08),
    ]);
    const bowArc = new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 12, 0.018, 6, false), goldMat);
    bow.add(bowArc);
    const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.66, 6), woodMat);
    arrowShaft.rotation.x = Math.PI / 2;
    arrowShaft.position.set(0.03, 0, -0.08);
    bow.add(arrowShaft);
    const bowFlame = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.tex.glow,
        color: 0xff8c24,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    bowFlame.scale.set(0.24, 0.24, 1);
    bowFlame.position.set(0.03, 0, -0.42);
    bow.add(bowFlame);
    group.add(bow);

    return { group, sword, shield, bow, bowFlame };
  }

  private clearEntities(): void {
    for (const s of this.soldiers) this.scene.remove(s.rig.root);
    for (const e of this.elephants) this.scene.remove(e.rig.root);
    if (this.raja) this.scene.remove(this.raja.rig.root);
    for (const im of this.immortals) this.scene.remove(im.rig.root);
    for (const p of this.projectiles) this.scene.remove(p.mesh);
    for (const fb of this.flameBursts) this.scene.remove(fb.sprite);
    this.soldiers = [];
    this.elephants = [];
    this.immortals = [];
    this.projectiles = [];
    this.flameBursts = [];
  }

  private spawnAllEntities(): void {
    this.clearEntities();

    // Reset interactive Oil Jars & Bamboo Towers
    for (const jar of this.level.oilJars) {
      jar.detonated = false;
      jar.rig.root.visible = true;
    }
    for (const tw of this.level.towers) {
      tw.hp = 60;
      tw.collapsed = false;
      tw.collapseProgress = 0;
      tw.rig.pivot.rotation.set(0, 0, 0);
      tw.rig.jarMesh.visible = true;
      tw.rig.fireSprites.forEach((sp) => {
        sp.material.opacity = 0;
      });
    }

    // 1. Spawn 8 Active Persian Immortals Vanguard obeying 1/2/3 tactical formations
    for (let i = 0; i < 8; i++) {
      const rig = createIndusImmortalRig(this.tex);
      const sx = (i - 3.5) * 2.1;
      const sz = 14.5 + (i % 2) * 1.4;
      rig.root.position.set(sx, 0, sz);
      rig.root.rotation.y = Math.PI;
      this.scene.add(rig.root);
      this.immortals.push({
        id: i,
        rig,
        x: sx,
        z: sz,
        rotY: Math.PI,
        hp: 105,
        maxHp: 105,
        alive: true,
        attackCd: Math.random() * 0.6,
        swingT: 0,
        walkPhase: Math.random() * Math.PI * 2,
      });
    }

    // 2. Spawn Dense, Tougher Indian Regiments across all 4 Stages (~70 active warriors!)
    let nextId = 1;
    const addSoldier = (
      role: 'spearman' | 'archer',
      x: number,
      y: number,
      z: number,
      act: 1 | 2 | 3 | 4,
      towerId?: number,
    ) => {
      const rig = createIndianWarriorRig(this.tex, role);
      rig.root.position.set(x, y, z);
      this.scene.add(rig.root);
      const isTempleGuard = act === 4;
      const maxHp =
        role === 'spearman'
          ? isTempleGuard
            ? 94
            : act === 3
              ? 82
              : 74
          : isTempleGuard
            ? 56
            : 48;
      const dmg = role === 'spearman' ? (isTempleGuard ? 19 : 15) : isTempleGuard ? 16 : 14;
      this.soldiers.push({
        id: nextId++,
        role,
        rig,
        x,
        y,
        z,
        rotY: 0,
        hp: maxHp,
        maxHp,
        alive: true,
        deathT: 0,
        act,
        towerId,
        attackCd: 0.7 + Math.random() * 1.1,
        swingT: 0,
        walkPhase: Math.random() * Math.PI * 2,
        hitFlash: 0,
        damage: dmg,
      });
    };

    // STAGE I: Gandhara Narrow Jungle Gorge & Ravine Bridges (14 Spearmen + 2 Ground Archers + 6 Tower Archers)
    const stage1Spears: Array<[number, number]> = [
      [-5.5, -14], [4.5, -14], [0, -19],
      [-4.2, -28], [4.2, -28], [0, -39], // Defending Bridge 1
      [-6.5, -48], [6.5, -48], [-1.5, -53], [2.5, -58],
      [-4.0, -66], [4.0, -66], [-3.0, -79], [3.5, -83], // Defending Bridge 2 & Gorge Mouth
    ];
    for (const [sx, sz] of stage1Spears) addSoldier('spearman', sx, this.level.getGroundYAt(sz), sz, 1);
    addSoldier('archer', -7.8, 0, -42, 1);
    addSoldier('archer', 7.8, 0, -82, 1);

    // STAGE II: Indus Riverbank Valley & Shallow Ford (14 Spearmen + 4 Palisade Archers + 4 Tower Archers)
    const stage2Spears: Array<[number, number]> = [
      [-9.0, -108], [-3.0, -110], [4.0, -110], [10.0, -108],
      [-12.0, -124], [-4.5, -126], [5.0, -126], [12.5, -124], // Ford defenders
      [-10.5, -146], [-3.5, -148], [3.5, -148], [10.5, -146], // North bank line
      [-6.5, -166], [6.5, -166],
    ];
    for (const [sx, sz] of stage2Spears) addSoldier('spearman', sx, 0, sz, 2);
    addSoldier('archer', -14.5, 0, -119, 2);
    addSoldier('archer', 14.5, 0, -119, 2);
    addSoldier('archer', -14.5, 0, -154, 2);
    addSoldier('archer', 14.5, 0, -154, 2);

    // STAGE III: Great Plains of Hindush (14 Spearmen + 4 Plain Archers + 4 Tower Archers)
    const stage3Spears: Array<[number, number]> = [
      [-14, -196], [-6, -198], [6, -198], [14, -196],
      [-12, -220], [-4, -224], [4, -224], [12, -220],
      [-15, -246], [-5, -248], [5, -248], [15, -246],
      [-7, -270], [7, -270],
    ];
    for (const [sx, sz] of stage3Spears) addSoldier('spearman', sx, 0, sz, 3);
    addSoldier('archer', -18, 0, -206, 3);
    addSoldier('archer', 18, 0, -206, 3);
    addSoldier('archer', -18, 0, -258, 3);
    addSoldier('archer', 18, 0, -258, 3);

    // STAGE IV: Carved Sandstone Temple Courtyard Royal Guard (6 Elite Spearmen + 4 Archers)
    const stage4Spears: Array<[number, number]> = [
      [-11, -300], [11, -300],
      [-14, -318], [14, -318],
      [-9, -334], [9, -334],
    ];
    for (const [sx, sz] of stage4Spears) addSoldier('spearman', sx, 0.04, sz, 4);
    addSoldier('archer', -18, 0.04, -306, 4);
    addSoldier('archer', 18, 0.04, -306, 4);
    addSoldier('archer', -18, 0.04, -340, 4);
    addSoldier('archer', 18, 0.04, -340, 4);

    // Populate all 7 Bamboo Archer Towers (2 archers per tower = 14 tower archers)
    for (const tw of this.level.towers) {
      const act: 1 | 2 | 3 = tw.id < 3 ? 1 : tw.id < 5 ? 2 : 3;
      for (const off of tw.rig.archerPosOffsets) {
        addSoldier('archer', tw.x + off.x, off.y, tw.z + off.z, act, tw.id);
      }
    }

    // 3. Spawn 6 Armored War Elephants (2 Vanguard in Stage II Ford + 3 Main Line in Stage III Plains + 1 Royal Boss in Stage IV)
    const elephantSpecs: Array<{ x: number; z: number; act: 2 | 3 | 4; boss: boolean }> = [
      { x: -7.0, z: -156, act: 2, boss: false },
      { x: 8.0, z: -170, act: 2, boss: false },
      { x: -10.5, z: -210, act: 3, boss: false },
      { x: 10.5, z: -238, act: 3, boss: false },
      { x: 0.0, z: -264, act: 3, boss: false },
      { x: 0.0, z: -330, act: 4, boss: true },
    ];
    elephantSpecs.forEach((spec, idx) => {
      const rig = createWarElephantRig(this.tex, spec.boss);
      rig.root.position.set(spec.x, spec.act === 4 ? 0.04 : 0, spec.z);
      this.scene.add(rig.root);
      const maxHp = spec.boss ? 420 : 260;
      this.elephants.push({
        id: idx + 1,
        isRoyalBoss: spec.boss,
        rig,
        x: spec.x,
        z: spec.z,
        rotY: 0,
        hp: maxHp,
        maxHp,
        panic: 0,
        lastPanicT: -10,
        state: 'idle',
        stateT: 1.4 + (idx % 3) * 0.4,
        chargeDirX: 0,
        chargeDirZ: 1,
        shootCd: 1.8,
        stompCd: 0,
        walkPhase: idx * 1.3,
        act: spec.act,
        hitFlash: 0,
      });
    });

    // 4. Spawn Raja of Hindush (hidden until Phase 2 when Royal War Elephant is routed!)
    const rajaRig = createIndianWarriorRig(this.tex, 'raja');
    rajaRig.root.position.set(0, 0.04, -332);
    rajaRig.root.visible = false;
    this.scene.add(rajaRig.root);
    this.raja = {
      rig: rajaRig,
      active: false,
      alive: true,
      x: 0,
      z: -332,
      rotY: 0,
      hp: 340,
      maxHp: 340,
      attackCd: 1.1,
      attackKind: 'none',
      attackT: 0,
      attackHitDone: false,
      deathT: 0,
      walkPhase: 0,
    };
  }

  // =========================================================================
  // PUBLIC API (Matches Chapter I, II, IV Engine Contract)
  // =========================================================================
  public setLanguage(lang: Language): void {
    this.language = lang;
    this.emitHud();
  }

  public getCuneiformDataUrl(): string {
    return this.tex.cuneiformDataUrl;
  }

  public startCampaign(checkpointIdx = 0, skipIntro = false): void {
    this.audio.init();
    this.checkpointIndex = checkpointIdx;
    this.objectiveIndex = checkpointIdx;
    this.hp = this.maxHp;
    this.stamina = this.maxStamina;
    this.arrows = 18;
    this.maxArrows = 22;
    this.fireArrows = 3;
    this.blocking = false;
    this.lockedTarget = null;
    this.formation = 'shield';
    this.kills = 0;
    this.elephantsRouted = 0;
    this.towersBurned = 0;
    this.bossActive = false;
    this.bossPhase = 1;
    this.bossTelegraph = '';
    this.rajaReinforcementsSpawned = false;
    this.narratedActs.clear();

    this.level.victoryFlagGroup.visible = false;
    this.level.apadanaShowcase.root.visible = false;
    this.spawnAllEntities();

    // Place Darius & Immortals at the chosen 4-stage checkpoint
    if (checkpointIdx === 0) {
      this.px = 0;
      this.pz = 12;
    } else if (checkpointIdx === 1) {
      this.px = 0;
      this.pz = -96;
      this.soldiers.filter((s) => s.act < 2).forEach((s) => {
        s.alive = false;
        s.rig.root.visible = false;
      });
    } else if (checkpointIdx === 2) {
      this.px = 0;
      this.pz = -180;
      this.soldiers.filter((s) => s.act < 3).forEach((s) => {
        s.alive = false;
        s.rig.root.visible = false;
      });
      this.elephants.filter((e) => e.act < 3).forEach((e) => {
        e.state = 'routed';
        e.rig.root.visible = false;
      });
    } else {
      this.px = 0;
      this.pz = -286;
      this.soldiers.filter((s) => s.act < 4).forEach((s) => {
        s.alive = false;
        s.rig.root.visible = false;
      });
      this.elephants.filter((e) => e.act < 4).forEach((e) => {
        e.state = 'routed';
        e.rig.root.visible = false;
      });
    }

    this.immortals.forEach((im, idx) => {
      im.alive = true;
      im.hp = im.maxHp;
      im.x = this.px + (idx - 3.5) * 1.9;
      im.z = this.pz + 2.8 + (idx % 2) * 1.2;
      im.rig.root.position.set(im.x, this.level.getGroundYAt(im.z), im.z);
      im.rig.root.rotation.x = 0;
      im.rig.root.visible = true;
    });

    this.yaw = 0;
    this.pitch = 0;
    this.captionIdxIntro = -1;
    this.captionIdxEnd = -1;

    if (skipIntro) {
      this.enterPlayMode();
    } else {
      this.mode = 'intro';
      this.introT = 0;
      this.vmGroup.visible = false;
      this.audio.playWarHorn(0.95);
    }
    this.emitHud();
  }

  public skipIntro(): void {
    if (this.mode === 'intro') {
      this.enterPlayMode();
    }
  }

  private enterPlayMode(): void {
    this.mode = 'play';
    this.vmGroup.visible = true;
    this.requestLockIfGesture();
    const s = INDUS_STRINGS[this.language];
    if (this.checkpointIndex === 0 && !this.narratedActs.has('start')) {
      this.narratedActs.add('start');
      this.showCaption(s.narration.startPass, 7800);
    } else if (this.checkpointIndex === 1) {
      this.showCaption(s.narration.indusValleyFord, 7200);
    } else if (this.checkpointIndex === 2) {
      this.showCaption(s.narration.indusPlains, 7200);
    } else if (this.checkpointIndex === 3) {
      this.showCaption(s.narration.templeGate, 6400);
    }
    this.emitHud();
  }

  public pauseGame(): void {
    if (this.mode !== 'play') return;
    this.mode = 'paused';
    this.keys.clear();
    this.mouseDownL = false;
    this.mouseDownR = false;
    this.blocking = false;
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock?.();
    }
    this.emitHud();
  }

  public resumeGame(): void {
    if (this.mode !== 'paused') return;
    this.mode = 'play';
    this.requestLockIfGesture();
    this.emitHud();
  }

  public returnToTitle(): void {
    this.mode = 'title';
    this.vmGroup.visible = false;
    this.level.apadanaShowcase.root.visible = false;
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock?.();
    }
    this.emitHud();
  }

  public toggleMute(): void {
    this.audio.init();
    this.audio.setMuted(!this.audio.isMuted());
    this.emitHud();
  }

  public setFormation(f: IndusFormation): void {
    if (this.mode !== 'play') return;
    this.formation = f;
    const str = INDUS_STRINGS[this.language];
    if (f === 'shield') {
      this.audio.playFormationOrder(1);
      this.showCallout(str.callouts.formationShield, 2200);
    } else if (f === 'split') {
      this.audio.playFormationOrder(2);
      this.showCallout(str.callouts.formationSplit, 2400);
    } else {
      this.audio.playFormationOrder(3);
      this.showCallout(str.callouts.formationCharge, 2200);
    }
    this.emitHud();
  }

  public triggerIgniteBrazier(): void {
    if (this.mode !== 'play') return;
    let nearest = Infinity;
    for (const b of this.level.braziers) {
      const d = Math.hypot(b.x - this.px, b.z - this.pz);
      if (d < nearest) nearest = d;
    }
    if (nearest <= 4.4) {
      this.fireArrows = this.maxFireArrows;
      this.arrows = Math.max(this.arrows, Math.min(this.maxArrows, this.arrows + 6));
      this.audio.playFireball();
      this.showCallout(INDUS_STRINGS[this.language].callouts.fireArrowsLit, 2200);
      this.emitHud();
    }
  }

  public triggerKarnaHorn(): void {
    if (this.mode !== 'play' || this.hornCd > 0) return;
    this.hornCd = 14;
    this.audio.playWarHorn(1.08);
    this.shake = Math.max(this.shake, 0.25);
    this.showCallout(INDUS_STRINGS[this.language].callouts.hornBlown, 2400);

    // Startle nearby war elephants (+16 Panic) and rally Immortals (+14 HP)
    for (const el of this.elephants) {
      if (el.state === 'routed' || el.state === 'stampeding') continue;
      const d = Math.hypot(el.x - this.px, el.z - this.pz);
      if (d < 40) {
        this.addElephantPanic(el, 16);
      }
    }
    for (const im of this.immortals) {
      if (im.alive) im.hp = Math.min(im.maxHp, im.hp + 14);
    }
    this.emitHud();
  }

  public toggleTargetLock(): void {
    if (this.mode !== 'play') return;
    if (this.lockedTarget) {
      this.lockedTarget = null;
      this.showCallout(INDUS_STRINGS[this.language].callouts.targetUnlocked, 1200);
      this.emitHud();
      return;
    }
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    let bestScore = Infinity;
    let pick: { type: 'elephant' | 'soldier' | 'raja'; id: number } | null = null;

    if (this.raja.active && this.raja.alive) {
      const dx = this.raja.x - this.px;
      const dz = this.raja.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 38) {
        const dot = (dx * fwdX + dz * fwdZ) / Math.max(0.01, dist);
        if (dot > 0.35) {
          bestScore = dist * (1.4 - dot);
          pick = { type: 'raja', id: 0 };
        }
      }
    }
    for (const el of this.elephants) {
      if (el.state === 'routed') continue;
      const dx = el.x - this.px;
      const dz = el.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 42) {
        const dot = (dx * fwdX + dz * fwdZ) / Math.max(0.01, dist);
        if (dot > 0.35) {
          const sc = dist * (1.4 - dot);
          if (sc < bestScore) {
            bestScore = sc;
            pick = { type: 'elephant', id: el.id };
          }
        }
      }
    }
    for (const s of this.soldiers) {
      if (!s.alive) continue;
      const dx = s.x - this.px;
      const dz = s.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 28) {
        const dot = (dx * fwdX + dz * fwdZ) / Math.max(0.01, dist);
        if (dot > 0.45) {
          const sc = dist * (1.5 - dot);
          if (sc < bestScore) {
            bestScore = sc;
            pick = { type: 'soldier', id: s.id };
          }
        }
      }
    }

    if (pick) {
      this.lockedTarget = pick;
      this.showCallout(INDUS_STRINGS[this.language].callouts.targetLocked, 1800);
      this.emitHud();
    }
  }

  public triggerSwordAttack(): void {
    if (this.mode !== 'play' || this.swordCd > 0) return;
    this.swordCd = 0.34;
    this.swordSwingT = 0.28;
    this.comboStep = (this.comboStep + 1) % 3;
    this.audio.playSwordSwing(this.comboStep);

    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const baseDmg = this.comboStep === 2 ? 26 : 19;
    let landed = false;

    // 1. Check Raja Boss Phase 2
    if (this.raja.active && this.raja.alive) {
      const dx = this.raja.x - this.px;
      const dz = this.raja.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 3.6) {
        const dot = (dx * fwdX + dz * fwdZ) / Math.max(0.01, dist);
        if (dot > 0.35) {
          this.damageRaja(baseDmg);
          landed = true;
        }
      }
    }

    // 2. Check War Elephants (Glancing front armor, strong flank/rear strike!)
    for (const el of this.elephants) {
      if (el.state === 'routed') continue;
      const dx = el.x - this.px;
      const dz = el.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 4.9) {
        const dot = (dx * fwdX + dz * fwdZ) / Math.max(0.01, dist);
        if (dot > 0.28) {
          // Determine if player is striking flank/rear vs frontal armor
          const elFwdX = Math.sin(el.rotY);
          const elFwdZ = Math.cos(el.rotY);
          const frontDot = (-dx * elFwdX + -dz * elFwdZ) / Math.max(0.01, dist);
          const isFlank = frontDot < 0.35;
          const dmg = isFlank ? baseDmg * 1.25 : Math.round(baseDmg * 0.42);
          this.damageElephant(el, dmg, isFlank ? 8 : 3, isFlank);
          landed = true;
        }
      }
    }

    // 3. Check Indian Soldiers
    for (const s of this.soldiers) {
      if (!s.alive || s.y > 1.5) continue;
      const dx = s.x - this.px;
      const dz = s.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 3.35) {
        const dot = (dx * fwdX + dz * fwdZ) / Math.max(0.01, dist);
        if (dot > 0.36) {
          this.damageSoldier(s, baseDmg, false);
          landed = true;
        }
      }
    }

    // 4. Check Oil Jars in melee (striking detonates!)
    for (const jar of this.level.oilJars) {
      if (jar.detonated) continue;
      const dx = jar.x - this.px;
      const dz = jar.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 3.4) {
        const dot = (dx * fwdX + dz * fwdZ) / Math.max(0.01, dist);
        if (dot > 0.4) {
          this.detonateOilJar(jar.id);
          landed = true;
        }
      }
    }

    if (landed) this.emitHud();
  }

  public triggerBowShot(): void {
    if (this.mode !== 'play' || this.bowCd > 0) return;
    const useFire = this.fireArrows > 0;
    if (!useFire && this.arrows <= 0) return;

    if (useFire) {
      this.fireArrows--;
    } else {
      this.arrows--;
    }

    this.bowCd = 0.48;
    this.bowShowT = 0.46;
    this.audio.playBowShoot();

    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
    const spawnPos = this.camera.position.clone().addScaledVector(dir, 0.85);
    spawnPos.y -= 0.1;

    const mesh = this.createArrowMesh(true, useFire);
    mesh.position.copy(spawnPos);
    mesh.lookAt(spawnPos.clone().add(dir));
    this.scene.add(mesh);

    const speed = useFire ? 56 : 52;
    this.projectiles.push({
      mesh,
      x: spawnPos.x,
      y: spawnPos.y,
      z: spawnPos.z,
      vx: dir.x * speed,
      vy: dir.y * speed + 1.2,
      vz: dir.z * speed,
      fromPlayer: true,
      isFire: useFire,
      life: 2.6,
      damage: useFire ? 30 : 18,
    });
    this.emitHud();
  }

  // Compatibility stubs for App.tsx unified touch interface
  public triggerSpearThrow(): void {
    this.triggerKarnaHorn();
  }

  public toggleTouchSneak(): void {
    // Cycle formation on touch
    const order: IndusFormation[] = ['shield', 'split', 'charge'];
    const idx = (order.indexOf(this.formation) + 1) % order.length;
    this.setFormation(order[idx]);
  }

  public setTouchJoystick(x: number, y: number): void {
    this.touchJoyX = x;
    this.touchJoyY = y;
  }

  public addTouchLook(dx: number, dy: number): void {
    if (this.mode !== 'play') return;
    this.yaw -= dx * 0.0055;
    this.pitch = THREE.MathUtils.clamp(this.pitch - dy * 0.0045, -1.1, 1.1);
  }

  public setTouchSprint(active: boolean): void {
    this.touchSprint = active;
  }

  public setTouchBlock(active: boolean): void {
    this.touchBlock = active;
  }

  // =========================================================================
  // COMBAT, OIL JARS, TOWERS & WAR ELEPHANT PANIC MECHANICS
  // =========================================================================
  private createArrowMesh(fromPlayer: boolean, isFire: boolean): THREE.Group {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.95, 5),
      new THREE.MeshBasicMaterial({ color: fromPlayer ? 0xf2d179 : 0xc7b46b }),
    );
    shaft.rotation.x = Math.PI / 2;
    g.add(shaft);
    if (isFire) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.tex.glow,
          color: 0xff8020,
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      sp.scale.set(0.75, 0.75, 1);
      sp.position.z = 0.45;
      g.add(sp);
    }
    return g;
  }

  private spawnFlameBurst(x: number, y: number, z: number, maxScale: number, maxLife = 0.95): void {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.tex.glow,
        color: 0xff8a24,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    sp.position.set(x, y, z);
    sp.scale.set(1, 1, 1);
    this.scene.add(sp);
    this.flameBursts.push({ sprite: sp, life: maxLife, maxLife, maxScale });
  }

  private detonateOilJar(jarId: number): void {
    const jar = this.level.oilJars.find((j) => j.id === jarId);
    if (!jar || jar.detonated) return;
    jar.detonated = true;
    jar.rig.root.visible = false;

    this.audio.playOilExplosion();
    this.shake = Math.max(this.shake, 0.55);
    this.spawnFlameBurst(jar.x, 1.8, jar.z, 11.5, 1.15);
    this.spawnFlameBurst(jar.x + 1.2, 2.8, jar.z - 0.8, 8.2, 0.95);
    this.showCallout(INDUS_STRINGS[this.language].callouts.oilDetonated, 2400);
    this.setHitMarker('crit');

    const radius = 11.5;
    // Spike Panic & burn damage on nearby elephants (requires combo with Fire Arrows/Horn to reach 100%)
    for (const el of this.elephants) {
      if (el.state === 'routed') continue;
      const d = Math.hypot(el.x - jar.x, el.z - jar.z);
      if (d < radius) {
        this.damageElephant(el, 52, 36, true);
      }
    }
    // Scorch nearby Indian infantry
    for (const s of this.soldiers) {
      if (!s.alive) continue;
      const d = Math.hypot(s.x - jar.x, s.z - jar.z);
      if (d < radius) {
        this.damageSoldier(s, 75, true);
      }
    }
    // Scorch Raja if active on foot
    if (this.raja.active && this.raja.alive) {
      const d = Math.hypot(this.raja.x - jar.x, this.raja.z - jar.z);
      if (d < radius) {
        this.damageRaja(36);
      }
    }
  }

  private collapseBambooTower(towerId: number): void {
    const tw = this.level.towers.find((t) => t.id === towerId);
    if (!tw || tw.collapsed) return;
    tw.collapsed = true;
    tw.rig.jarMesh.visible = false;
    this.towersBurned++;

    this.audio.playOilExplosion();
    this.shake = Math.max(this.shake, 0.45);
    this.spawnFlameBurst(tw.x, 2.4, tw.z, 9.5, 1.1);
    this.showCallout(INDUS_STRINGS[this.language].callouts.towerCollapsed, 2500);
    this.setHitMarker('guardBreak');

    // Eliminate and send all archers perched on this collapsing tower tumbling down to the ground!
    for (const s of this.soldiers) {
      if (s.towerId === tw.id) {
        if (s.alive) {
          this.damageSoldier(s, 999, true);
        }
        if (s.rig.root.visible) {
          s.fallingFromTower = true;
          s.fallVx = tw.fallDirX * (2.4 + Math.random() * 1.4);
          s.fallVy = 1.4 + Math.random() * 1.2;
          s.fallVz = tw.fallDirZ * (2.4 + Math.random() * 1.4);
        }
      }
    }

    if (this.towersBurned === 1 && !this.narratedActs.has('firstTower')) {
      this.narratedActs.add('firstTower');
      this.showCaption(INDUS_STRINGS[this.language].narration.firstTower, 6200);
    }
  }

  private addElephantPanic(el: WarElephantEntity, amount: number): void {
    if (el.state === 'routed' || el.state === 'stampeding') return;
    el.panic = Math.min(100, el.panic + amount);
    el.lastPanicT = this.elapsed;
    el.rig.panicBarFill.scale.x = Math.max(0.001, el.panic / 100);

    if (el.panic >= 40 && !this.narratedActs.has('panicHint')) {
      this.narratedActs.add('panicHint');
      this.showCaption(INDUS_STRINGS[this.language].narration.elephantChargeHint, 6500);
    }

    if (el.panic >= 100) {
      el.state = 'stampeding';
      el.stateT = 4.6;
      el.rotY = Math.PI; // Stampede violently backward toward enemy lines (-Z)!
      this.audio.playElephantTrumpet(true);
      this.shake = Math.max(this.shake, 0.45);
      this.showCallout(INDUS_STRINGS[this.language].callouts.elephantPanicked, 2800);
      this.hitFlash = 0.42;
      this.hitFlashGold = true;
    } else if (amount >= 28) {
      this.audio.playElephantTrumpet(false);
    }
  }

  private damageElephant(el: WarElephantEntity, dmg: number, panicAdd: number, isCrit: boolean): void {
    if (el.state === 'routed') return;
    el.hp = Math.max(0, el.hp - dmg);
    el.hitFlash = 0.22;
    el.rig.hpBarFill.scale.x = Math.max(0.001, el.hp / el.maxHp);
    this.audio.playFleshHit(isCrit);
    this.setHitMarker(isCrit ? 'crit' : 'hit');
    if (panicAdd > 0) this.addElephantPanic(el, panicAdd);

    if (el.hp <= 0 && el.state !== 'stampeding') {
      el.panic = 100;
      el.state = 'stampeding';
      el.stateT = 3.2;
      el.rotY = Math.PI;
      this.audio.playElephantTrumpet(true);
    }
  }

  private routeElephant(el: WarElephantEntity): void {
    if (el.state === 'routed') return;
    el.state = 'routed';
    el.rig.root.visible = false;
    this.elephantsRouted++;
    if (this.lockedTarget?.type === 'elephant' && this.lockedTarget.id === el.id) {
      this.lockedTarget = null;
    }

    if (el.isRoyalBoss) {
      // Transition to Boss Phase 2: Raja of Hindush leaps to the temple courtyard flagstones!
      this.bossPhase = 2;
      this.raja.active = true;
      this.raja.x = THREE.MathUtils.clamp(el.x, -16, 16);
      this.raja.z = THREE.MathUtils.clamp(el.z, -344, -298);
      this.raja.rig.root.position.set(this.raja.x, 0.04, this.raja.z);
      this.raja.rig.root.visible = true;
      this.arrows = Math.min(this.maxArrows, this.arrows + 6);
      this.audio.playWarHorn(1.22);
      this.showCallout(INDUS_STRINGS[this.language].callouts.rajaDismounted, 3000);
      this.showCaption(INDUS_STRINGS[this.language].narration.rajaPhase2, 7200);
    } else {
      this.showCallout(INDUS_STRINGS[this.language].callouts.elephantRouted, 2000);
    }
    this.emitHud();
  }

  private damageSoldier(s: IndianSoldier, dmg: number, isCrit: boolean): void {
    if (!s.alive) return;
    s.hp -= dmg;
    s.hitFlash = 0.2;
    s.rig.hpBarFill.scale.x = Math.max(0.001, s.hp / s.maxHp);
    this.audio.playFleshHit(isCrit);
    this.setHitMarker(isCrit ? 'crit' : 'hit');
    if (s.hp <= 0) {
      s.alive = false;
      s.deathT = 0;
      s.rig.barGroup.visible = false;
      this.kills++;
      if (s.role === 'archer') {
        this.arrows = Math.min(this.maxArrows, this.arrows + 2);
      }
      if (this.lockedTarget?.type === 'soldier' && this.lockedTarget.id === s.id) {
        this.lockedTarget = null;
      }
    }
  }

  private damageRaja(dmg: number): void {
    if (!this.raja.active || !this.raja.alive) return;
    this.raja.hp = Math.max(0, this.raja.hp - dmg);
    this.audio.playFleshHit(true);
    this.setHitMarker('crit');
    if (this.raja.hp <= this.raja.maxHp * 0.5 && this.bossPhase === 2) {
      this.bossPhase = 3;
      if (!this.rajaReinforcementsSpawned) {
        this.rajaReinforcementsSpawned = true;
        this.audio.playWarHorn(1.16);
        const spawns: Array<[number, number]> = [
          [-15, -342], [15, -342], [-15, -312], [15, -312],
        ];
        let nextId = this.soldiers.length + 100;
        for (const [rx, rz] of spawns) {
          const rig = createIndianWarriorRig(this.tex, 'spearman');
          rig.root.position.set(rx, 0.04, rz);
          this.scene.add(rig.root);
          this.soldiers.push({
            id: nextId++,
            role: 'spearman',
            rig,
            x: rx,
            y: 0.04,
            z: rz,
            rotY: 0,
            hp: 88,
            maxHp: 88,
            alive: true,
            deathT: 0,
            act: 4,
            attackCd: 0.8,
            swingT: 0,
            walkPhase: Math.random() * 6,
            hitFlash: 0,
            damage: 18,
          });
        }
      }
    }
    if (this.raja.hp <= 0) {
      this.raja.alive = false;
      this.raja.deathT = 0;
      this.lockedTarget = null;
      this.bossTelegraph = '';
      this.kills++;
      this.audio.playChainsShatter();
      this.hitFlash = 0.65;
      this.hitFlashGold = true;
      this.mode = 'kill';
      this.killT = 0;
      this.vmGroup.visible = false;
      this.showCaption(INDUS_STRINGS[this.language].narration.rajaFalls, 4000);
      this.emitHud();
    }
  }

  private hurtPlayer(rawDmg: number, blockable = true): void {
    if (this.mode !== 'play') return;
    if (blockable && this.blocking && this.stamina > 8) {
      this.stamina = Math.max(0, this.stamina - 14);
      this.audio.playShieldBlock();
      this.setHitMarker('blocked');
      this.showCallout(INDUS_STRINGS[this.language].callouts.shieldBlocked, 1200);
      return;
    }
    this.hp = Math.max(0, this.hp - rawDmg);
    this.lastHurtT = this.elapsed;
    this.hitFlash = 0.52;
    this.hitFlashGold = false;
    this.shake = Math.max(this.shake, 0.3);
    this.audio.playPlayerHurt();
    if (this.hp <= 0) {
      this.mode = 'dead';
      this.vmGroup.visible = false;
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock?.();
      }
    }
    this.emitHud();
  }

  // =========================================================================
  // MAIN SIMULATION & RENDER LOOP
  // =========================================================================
  private loop = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    // Animate background armies, river water, and flickering fire braziers
    this.updateEnvironment(dt);

    if (this.mode === 'title') {
      this.updateTitleCamera();
    } else if (this.mode === 'intro') {
      this.updateIntroCinematic(dt);
    } else if (this.mode === 'play') {
      this.updateGameplay(dt);
    } else if (this.mode === 'kill') {
      this.updateKillSlowMo(dt);
    } else if (this.mode === 'end') {
      this.updateEndingCinematic(dt);
    }

    this.audio.updateAmbience(
      dt,
      this.mode === 'end' ? Math.min(1, this.endT / 14) : 0,
      this.mode === 'play',
      this.mode === 'end' || this.mode === 'fin',
    );

    this.renderer.render(this.scene, this.camera);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  };

  private updateEnvironment(dt: number): void {
    // Indus River & Jungle Gorge tributary streams water scroll
    const rMat = this.level.riverMesh.material as THREE.MeshStandardMaterial;
    if (rMat.map) {
      rMat.map.offset.y -= dt * 0.24;
    }
    for (const sm of this.level.streamMeshes) {
      const m = sm.material as THREE.MeshStandardMaterial;
      if (m.map) m.map.offset.x -= dt * 0.32;
    }

    // Massed ~3,000 grounded background armies banners animation
    updateBackgroundArmies(this.level.armies, this.elapsed);

    // Flicker braziers & oil jar wicks
    for (const b of this.level.braziers) {
      const f = 0.85 + Math.sin(this.elapsed * 14 + b.id * 2.1) * 0.18;
      b.rig.flame1.scale.set(1, f, 1);
      b.rig.flame2.scale.set(1, 0.9 + Math.cos(this.elapsed * 17 + b.id) * 0.16, 1);
      b.rig.glow.material.opacity = 0.68 + Math.sin(this.elapsed * 11 + b.id) * 0.15;
    }
    for (const j of this.level.oilJars) {
      if (!j.detonated) {
        j.rig.wickGlow.material.opacity = 0.56 + Math.sin(this.elapsed * 9 + j.id) * 0.22;
      }
    }

    // Animate collapsing bamboo towers
    for (const tw of this.level.towers) {
      if (tw.collapsed && tw.collapseProgress < 1) {
        tw.collapseProgress = Math.min(1, tw.collapseProgress + dt * 0.82);
        const ease = tw.collapseProgress * tw.collapseProgress;
        tw.rig.pivot.rotation.z = -tw.fallDirX * ease * (Math.PI * 0.46);
        tw.rig.pivot.rotation.x = tw.fallDirZ * ease * (Math.PI * 0.42);
        tw.rig.fireSprites.forEach((sp, i) => {
          sp.material.opacity = (1 - tw.collapseProgress * 0.65) * (0.7 + Math.sin(this.elapsed * 14 + i) * 0.22);
        });
      }
    }

    // Flame bursts decay
    for (let i = this.flameBursts.length - 1; i >= 0; i--) {
      const fb = this.flameBursts[i];
      fb.life -= dt;
      if (fb.life <= 0) {
        this.scene.remove(fb.sprite);
        this.flameBursts.splice(i, 1);
      } else {
        const p = 1 - fb.life / fb.maxLife;
        const sc = 1.4 + Math.sin(p * Math.PI * 0.65) * fb.maxScale;
        fb.sprite.scale.set(sc, sc, 1);
        fb.sprite.material.opacity = (1 - p) * 0.95;
      }
    }

    // Hit flash & hit marker decay
    if (this.hitFlash > 0) this.hitFlash = Math.max(0, this.hitFlash - dt * 2.4);
    if (this.hitMarkerT > 0) {
      this.hitMarkerT -= dt;
      if (this.hitMarkerT <= 0) this.hitMarker = 'none';
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.8);
  }

  private updateTitleCamera(): void {
    const t = this.elapsed * 0.14;
    this.camera.position.set(Math.sin(t) * 28, 16 + Math.sin(t * 1.4) * 3, -95 + Math.cos(t) * 24);
    this.camera.lookAt(-6, 3.5, -135);
  }

  private updateIntroCinematic(dt: number): void {
    this.introT += dt;
    const caps = INDUS_STRINGS[this.language].introCaptions;
    for (let i = 0; i < caps.length; i++) {
      if (this.introT >= caps[i][0] && this.captionIdxIntro < i) {
        this.captionIdxIntro = i;
        this.showCaption(caps[i][1], caps[i][2]);
      }
    }

    if (this.introT < 6.5) {
      // Sweep wide over the Gandhara Jungle Gorge, Indus River Valley & flanking massed armies
      const p = this.introT / 6.5;
      this.camera.position.set(THREE.MathUtils.lerp(42, -26, p), THREE.MathUtils.lerp(28, 18, p), THREE.MathUtils.lerp(-95, -210, p));
      this.camera.lookAt(-12, 2.5, -225);
    } else if (this.introT < 12.6) {
      // Close fly-by past the Indian war elephants & ravine timber bridges
      const p = (this.introT - 6.5) / 6.1;
      this.camera.position.set(THREE.MathUtils.lerp(-20, 14, p), THREE.MathUtils.lerp(13, 8.0, p), THREE.MathUtils.lerp(-220, -76, p));
      this.camera.lookAt(0, 3.0, -145);
    } else if (this.introT < 18.2) {
      // Descend behind Darius & his Persian Immortals at the Gandhara Jungle Gorge entrance
      const p = (this.introT - 12.6) / 5.6;
      const ease = 1 - Math.pow(1 - p, 3);
      this.camera.position.set(THREE.MathUtils.lerp(10, this.px, ease), THREE.MathUtils.lerp(9, 1.72, ease), THREE.MathUtils.lerp(26, this.pz, ease));
      this.camera.lookAt(0, 1.7, -34);
    } else {
      this.enterPlayMode();
    }
  }

  private updateGameplay(dt: number): void {
    if (this.swordCd > 0) this.swordCd = Math.max(0, this.swordCd - dt);
    if (this.swordSwingT > 0) this.swordSwingT = Math.max(0, this.swordSwingT - dt);
    if (this.bowCd > 0) this.bowCd = Math.max(0, this.bowCd - dt);
    if (this.bowShowT > 0) this.bowShowT = Math.max(0, this.bowShowT - dt);
    if (this.hornCd > 0) this.hornCd = Math.max(0, this.hornCd - dt);

    // Modest passive HP regeneration only after 6 seconds out of combat
    if (this.elapsed - this.lastHurtT > 6.0 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + dt * 1.15);
    }

    // Shield block state
    this.blocking = (this.mouseDownR || this.touchBlock) && this.stamina > 5;
    if (this.blocking) {
      this.stamina = Math.max(0, this.stamina - dt * 10);
    }

    // Check Wolf-Circling Target Lock-On target position
    let lockPos: { x: number; y: number; z: number } | null = null;
    if (this.lockedTarget) {
      if (this.lockedTarget.type === 'raja' && this.raja.active && this.raja.alive) {
        lockPos = { x: this.raja.x, y: 1.5, z: this.raja.z };
      } else if (this.lockedTarget.type === 'elephant') {
        const el = this.elephants.find((e) => e.id === this.lockedTarget!.id && e.state !== 'routed');
        if (el) lockPos = { x: el.x, y: 2.5, z: el.z };
        else this.lockedTarget = null;
      } else if (this.lockedTarget.type === 'soldier') {
        const s = this.soldiers.find((sol) => sol.id === this.lockedTarget!.id && sol.alive);
        if (s) lockPos = { x: s.x, y: s.y + 1.35, z: s.z };
        else this.lockedTarget = null;
      }
    }

    if (lockPos) {
      const dx = lockPos.x - this.px;
      const dz = lockPos.z - this.pz;
      const targetYaw = Math.atan2(-dx, -dz);
      let diff = targetYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 11);
      const dist = Math.hypot(dx, dz);
      const targetPitch = THREE.MathUtils.clamp(Math.atan2(lockPos.y - 1.72, Math.max(1, dist)), -0.6, 0.6);
      this.pitch += (targetPitch - this.pitch) * Math.min(1, dt * 9);
    }

    // Player movement (WASD + Shift sprint + Wolf-Circling orbital strafe)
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

    const moving = Math.hypot(moveF, moveR) > 0.08;
    const wantSprint = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchSprint) && moving && !this.blocking;
    const sprinting = wantSprint && this.stamina > 6;
    if (sprinting) {
      this.stamina = Math.max(0, this.stamina - dt * 18);
    } else if (!this.blocking) {
      this.stamina = Math.min(this.maxStamina, this.stamina + dt * 22);
    }

    const speed = this.blocking ? 4.4 : sprinting ? 10.6 : 7.2;
    if (moving) {
      const len = Math.hypot(moveF, moveR);
      moveF /= len;
      moveR /= len;
      const fwdX = -Math.sin(this.yaw);
      const fwdZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);
      this.px += (fwdX * moveF + rightX * moveR) * speed * dt;
      this.pz += (fwdZ * moveF + rightZ * moveR) * speed * dt;

      this.bobPhase += dt * (sprinting ? 13 : 9.2);
      this.stepAccum += dt * (sprinting ? 2.8 : 2.0);
      if (this.stepAccum >= 1) {
        this.stepAccum = 0;
        this.audio.playStep(false, sprinting, false);
      }
    }

    // Clamp to 4-stage Indus battlefield bounds & circle colliders
    this.pz = THREE.MathUtils.clamp(this.pz, -348, 16);
    const bounds = this.level.getBoundsAtZ(this.pz);
    this.px = THREE.MathUtils.clamp(this.px, bounds.minX, bounds.maxX);
    for (const c of this.level.colliders) {
      const dx = this.px - c.x;
      const dz = this.pz - c.z;
      const d = Math.hypot(dx, dz);
      const minD = c.r + 0.62;
      if (d < minD && d > 0.001) {
        this.px = c.x + (dx / d) * minD;
        this.pz = c.z + (dz / d) * minD;
      }
    }
    // Solid body push-out against living ground soldiers, elephants, Raja, and Immortals (cannot walk through soldiers!)
    for (const s of this.soldiers) {
      if (!s.alive || s.towerId !== undefined) continue;
      const dx = this.px - s.x;
      const dz = this.pz - s.z;
      const d = Math.hypot(dx, dz);
      const minD = 0.88;
      if (d < minD && d > 0.001) {
        this.px = s.x + (dx / d) * minD;
        this.pz = s.z + (dz / d) * minD;
      }
    }
    for (const el of this.elephants) {
      if (el.hp <= 0 || el.state === 'routed') continue;
      const dx = this.px - el.x;
      const dz = this.pz - el.z;
      const d = Math.hypot(dx, dz);
      const minD = el.isRoyalBoss ? 3.2 : 2.55;
      if (d < minD && d > 0.001) {
        this.px = el.x + (dx / d) * minD;
        this.pz = el.z + (dz / d) * minD;
      }
    }
    if (this.raja.active && this.raja.alive) {
      const dx = this.px - this.raja.x;
      const dz = this.pz - this.raja.z;
      const d = Math.hypot(dx, dz);
      const minD = 1.15;
      if (d < minD && d > 0.001) {
        this.px = this.raja.x + (dx / d) * minD;
        this.pz = this.raja.z + (dz / d) * minD;
      }
    }
    for (const im of this.immortals) {
      if (!im.alive) continue;
      const dx = this.px - im.x;
      const dz = this.pz - im.z;
      const d = Math.hypot(dx, dz);
      const minD = 0.7;
      if (d < minD && d > 0.001) {
        this.px = im.x + (dx / d) * minD;
        this.pz = im.z + (dz / d) * minD;
      }
    }
    const postB = this.level.getBoundsAtZ(this.pz);
    this.px = THREE.MathUtils.clamp(this.px, postB.minX, postB.maxX);
    this.pz = THREE.MathUtils.clamp(this.pz, -348, 16);
    this.py = this.level.getGroundYAt(this.pz);

    // 4-Stage Checkpoints & Act Transitions
    const str = INDUS_STRINGS[this.language];
    if (this.pz < -96 && this.checkpointIndex < 1) {
      this.checkpointIndex = 1;
      this.objectiveIndex = 1;
      this.arrows = this.maxArrows;
      this.hp = Math.min(this.maxHp, this.hp + 20);
      this.showCallout(str.callouts.checkpoint, 2400);
      if (!this.narratedActs.has('act2')) {
        this.narratedActs.add('act2');
        this.showCaption(str.narration.indusValleyFord, 7800);
      }
    }
    if (this.pz < -180 && this.checkpointIndex < 2) {
      this.checkpointIndex = 2;
      this.objectiveIndex = 2;
      this.arrows = this.maxArrows;
      this.hp = Math.min(this.maxHp, this.hp + 20);
      this.showCallout(str.callouts.checkpoint, 2400);
      if (!this.narratedActs.has('act3')) {
        this.narratedActs.add('act3');
        this.showCaption(str.narration.indusPlains, 7800);
      }
    }
    if (this.pz < -282 && this.checkpointIndex < 3) {
      this.checkpointIndex = 3;
      this.objectiveIndex = 3;
      this.arrows = this.maxArrows;
      this.hp = Math.min(this.maxHp, this.hp + 25);
      this.showCallout(str.callouts.checkpoint, 2400);
      if (!this.narratedActs.has('act4')) {
        this.narratedActs.add('act4');
        this.showCaption(str.narration.rajaPhase1, 7500);
      }
      this.bossActive = true;
    }

    // Proximity prompt for Fire Braziers
    this.canIgniteBrazier = false;
    for (const b of this.level.braziers) {
      if (Math.hypot(b.x - this.px, b.z - this.pz) <= 4.2 && this.fireArrows < this.maxFireArrows) {
        this.canIgniteBrazier = true;
        break;
      }
    }

    // Update Camera & First-Person Viewmodel
    const bobY = moving ? Math.sin(this.bobPhase) * 0.055 : 0;
    const shakeX = (Math.random() - 0.5) * this.shake * 0.22;
    const shakeY = (Math.random() - 0.5) * this.shake * 0.22;
    this.camera.position.set(this.px + shakeX, this.py + 1.72 + bobY + shakeY, this.pz);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(this.pitch, this.yaw, 0);

    this.updateViewmodel(dt);
    this.updateImmortals(dt);
    this.updateElephants(dt);
    this.updateSoldiers(dt);
    this.updateRajaBoss(dt);
    this.updateProjectiles(dt);
  }

  private updateViewmodel(dt: number): void {
    // Sword combo swing animation
    if (this.swordSwingT > 0) {
      const p = 1 - this.swordSwingT / 0.28;
      const arc = Math.sin(p * Math.PI);
      const dir = this.comboStep % 2 === 0 ? 1 : -1;
      this.vmSword.position.set(0.42 - arc * 0.34, -0.34 + arc * 0.08, -0.58 - arc * 0.22);
      this.vmSword.rotation.set(0.18 - arc * 0.95, -0.22 + dir * arc * 0.85, 0.14 + dir * arc * 0.55);
    } else {
      this.vmSword.position.lerp(new THREE.Vector3(0.42, -0.34, -0.58), Math.min(1, dt * 14));
      this.vmSword.rotation.set(0.18, -0.22, 0.14);
    }

    // Shield raise when blocking (RMB)
    const shieldTargetPos = this.blocking ? new THREE.Vector3(-0.24, -0.22, -0.44) : new THREE.Vector3(-0.48, -0.44, -0.54);
    this.vmShield.position.lerp(shieldTargetPos, Math.min(1, dt * 16));
    this.vmShield.rotation.y = THREE.MathUtils.lerp(this.vmShield.rotation.y, this.blocking ? 0.14 : 0.44, Math.min(1, dt * 16));

    // Bow display during shot
    this.vmBow.visible = this.bowShowT > 0;
    this.vmBowFlame.visible = this.fireArrows > 0;
  }

  private updateImmortals(dt: number): void {
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    for (let i = 0; i < this.immortals.length; i++) {
      const im = this.immortals[i];
      if (!im.alive) continue;
      if (im.attackCd > 0) im.attackCd -= dt;
      if (im.swingT > 0) im.swingT -= dt;

      let targetX = this.px;
      let targetZ = this.pz;
      let moveSpd = 7.4;

      if (this.formation === 'shield') {
        // Tight protective Shield Wall phalanx in front of Darius
        const slot = i - 3.5;
        targetX = this.px + fwdX * 3.4 + rightX * (slot * 1.18);
        targetZ = this.pz + fwdZ * 3.4 + rightZ * (slot * 1.18);
      } else if (this.formation === 'split') {
        // Historical Anti-Elephant Split Gap: 4 Immortals move left (-7.5m), 4 move right (+7.5m)!
        const side = i < 4 ? -1 : 1;
        const row = i % 4;
        targetX = this.px + rightX * (side * 7.6) + fwdX * (1.8 + row * 2.1);
        targetZ = this.pz + rightZ * (side * 7.6) + fwdZ * (1.8 + row * 2.1);
        moveSpd = 9.4;
      } else {
        // Charge formation: surge toward nearest active enemy or Raja
        let bestD = 32;
        let found = false;
        if (this.raja.active && this.raja.alive) {
          const d = Math.hypot(this.raja.x - im.x, this.raja.z - im.z);
          if (d < bestD) {
            bestD = d;
            targetX = this.raja.x;
            targetZ = this.raja.z;
            found = true;
          }
        }
        for (const s of this.soldiers) {
          if (!s.alive || s.y > 1.5) continue;
          const d = Math.hypot(s.x - im.x, s.z - im.z);
          if (d < bestD) {
            bestD = d;
            targetX = s.x;
            targetZ = s.z;
            found = true;
          }
        }
        if (!found) {
          targetX = this.px + fwdX * 6.5 + rightX * ((i - 3.5) * 1.9);
          targetZ = this.pz + fwdZ * 6.5 + rightZ * ((i - 3.5) * 1.9);
        }
        moveSpd = 8.8;
      }

      const dx = targetX - im.x;
      const dz = targetZ - im.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 1.2) {
        const step = Math.min(dist, moveSpd * dt);
        im.x += (dx / dist) * step;
        im.z += (dz / dist) * step;
        im.rotY = Math.atan2(dx, dz);
        im.walkPhase += dt * 9.5;
      } else {
        im.rotY = Math.atan2(fwdX, fwdZ);
      }

      // Clamp to corridor bounds
      const b = this.level.getBoundsAtZ(im.z);
      im.x = THREE.MathUtils.clamp(im.x, b.minX + 0.5, b.maxX - 0.5);
      im.z = THREE.MathUtils.clamp(im.z, -348, 16);

      // Melee strike against nearby ground Indian soldiers or flanking elephant
      if (im.attackCd <= 0) {
        let struck = false;
        for (const s of this.soldiers) {
          if (!s.alive || s.y > 1.5) continue;
          if (Math.hypot(s.x - im.x, s.z - im.z) < 2.5) {
            s.hp -= 10;
            s.rig.hpBarFill.scale.x = Math.max(0.001, s.hp / s.maxHp);
            if (s.hp <= 0) {
              s.alive = false;
              s.deathT = 0;
              s.rig.barGroup.visible = false;
              this.kills++;
            }
            im.attackCd = 1.25;
            im.swingT = 0.28;
            struck = true;
            break;
          }
        }
        if (!struck && this.formation === 'split') {
          for (const el of this.elephants) {
            if (el.state === 'routed' || el.state === 'stampeding') continue;
            if (Math.hypot(el.x - im.x, el.z - im.z) < 5.6) {
              el.hp = Math.max(1, el.hp - 6);
              el.rig.hpBarFill.scale.x = Math.max(0.001, el.hp / el.maxHp);
              im.attackCd = 1.3;
              im.swingT = 0.28;
              break;
            }
          }
        }
        if (!struck && this.raja.active && this.raja.alive && this.formation === 'charge') {
          if (Math.hypot(this.raja.x - im.x, this.raja.z - im.z) < 2.8) {
            this.raja.hp = Math.max(5, this.raja.hp - 4);
            im.attackCd = 1.4;
            im.swingT = 0.28;
          }
        }
      }

      // Animate limbs & shield pose
      im.rig.root.position.set(im.x, this.level.getGroundYAt(im.z), im.z);
      im.rig.root.rotation.y = im.rotY;
      const walkSwing = dist > 1.2 ? Math.sin(im.walkPhase) * 0.55 : 0;
      im.rig.legL.rotation.x = walkSwing;
      im.rig.legR.rotation.x = -walkSwing;
      im.rig.armL.rotation.x = this.formation === 'shield' ? -0.95 : -0.45;
      im.rig.armR.rotation.x = im.swingT > 0 ? -1.15 : -0.25 + walkSwing * 0.25;
    }
  }

  private updateElephants(dt: number): void {
    const str = INDUS_STRINGS[this.language];
    let bossTel = '';

    for (const el of this.elephants) {
      if (el.state === 'routed') continue;
      if (el.stompCd > 0) el.stompCd -= dt;

      // Slowly cool down Elephant Panic if player stops pressuring it for 3+ seconds
      if (el.state !== 'stampeding' && el.panic > 0 && this.elapsed - el.lastPanicT > 3.0) {
        el.panic = Math.max(0, el.panic - dt * 3.8);
        el.rig.panicBarFill.scale.x = Math.max(0.001, el.panic / 100);
      }

      // Keep world-space HP + Panic bar facing camera
      el.rig.barGroup.lookAt(this.camera.position);
      el.rig.pennant.rotation.y = Math.PI / 2 + Math.sin(this.elapsed * 4.5 + el.id) * 0.24;

      const dxP = this.px - el.x;
      const dzP = this.pz - el.z;
      const distP = Math.hypot(dxP, dzP);

      // Gentle panic fire glow when scorched or panicking
      const glowTarget = el.state === 'stampeding' ? 0.85 : el.panic > 40 ? (el.panic - 40) / 110 : 0;
      el.rig.fireGlow.material.opacity = glowTarget * (0.8 + Math.sin(this.elapsed * 14) * 0.2);

      // Activation range per Stage
      if (el.state === 'idle') {
        const wakeDist = el.isRoyalBoss ? 44 : 46;
        if (distP < wakeDist && (el.act !== 4 || this.pz < -280)) {
          el.state = 'advance';
          el.stateT = 2.0;
          this.audio.playElephantTrumpet(false);
        }
        continue;
      }

      if (el.state === 'stampeding') {
        // Chaotic backward stampede! Tramples enemy Indian soldiers in its path!
        el.stateT -= dt;
        const spd = 15.5;
        el.z -= spd * dt;
        el.x += Math.sin(this.elapsed * 7 + el.id) * 4.2 * dt;
        el.rotY = Math.PI + Math.sin(this.elapsed * 9) * 0.16;
        el.walkPhase += dt * 14;
        if (el.stompCd <= 0) {
          el.stompCd = 0.34;
          this.audio.playElephantStomp();
        }

        // Trample enemy Indian infantry!
        for (const s of this.soldiers) {
          if (!s.alive || s.y > 1.5) continue;
          if (Math.hypot(s.x - el.x, s.z - el.z) < 4.0) {
            this.damageSoldier(s, 999, true);
          }
        }
        for (const jar of this.level.oilJars) {
          if (!jar.detonated && Math.hypot(jar.x - el.x, jar.z - el.z) < 3.4) {
            this.detonateOilJar(jar.id);
          }
        }

        if (el.stateT <= 0 || el.z < -350) {
          this.routeElephant(el);
          continue;
        }
      } else if (el.state === 'advance') {
        const desiredRot = Math.atan2(dxP, dzP);
        el.rotY = desiredRot;
        const spd = el.isRoyalBoss ? 5.2 : 4.5;
        if (distP > 9.0) {
          el.x += (dxP / distP) * spd * dt;
          el.z += (dzP / distP) * spd * dt;
          el.walkPhase += dt * 6.5;
        }
        el.stateT -= dt;
        if (el.stateT <= 0) {
          if (distP < 8.5) {
            el.state = 'slamming';
            el.stateT = 0.95;
            if (el.isRoyalBoss) bossTel = str.bossTelegraphs.trunkSlam;
          } else {
            el.state = 'telegraphCharge';
            el.stateT = 1.2;
            el.chargeDirX = dxP / Math.max(0.1, distP);
            el.chargeDirZ = dzP / Math.max(0.1, distP);
            this.audio.playElephantTrumpet(false);
          }
        }

        // Howdah archers loose bamboo arrows at Darius
        el.shootCd -= dt;
        if (el.shootCd <= 0 && distP < 42) {
          el.shootCd = el.isRoyalBoss ? 2.1 : 2.6;
          this.fireEnemyArrow(el.x, 4.4, el.z, 14);
        }
      } else if (el.state === 'telegraphCharge') {
        el.stateT -= dt;
        el.rotY = Math.atan2(el.chargeDirX, el.chargeDirZ);
        if (el.isRoyalBoss) bossTel = str.bossTelegraphs.elephantCharge;
        if (el.stateT <= 0) {
          el.state = 'charging';
          el.stateT = 2.2;
        }
      } else if (el.state === 'charging') {
        el.stateT -= dt;
        const spd = el.isRoyalBoss ? 15.2 : 13.5;
        el.x += el.chargeDirX * spd * dt;
        el.z += el.chargeDirZ * spd * dt;
        el.walkPhase += dt * 13.0;
        if (el.stompCd <= 0) {
          el.stompCd = 0.36;
          this.audio.playElephantStomp();
        }
        if (el.isRoyalBoss) bossTel = str.bossTelegraphs.elephantCharge;

        // Crushing charge impact check on Darius (unblockable unless dodged / Split Formation!)
        if (distP < 3.6) {
          this.hurtPlayer(el.isRoyalBoss ? 34 : 28, false);
          const pushX = dxP / Math.max(0.1, distP);
          this.px += (pushX === 0 ? 1 : Math.sign(pushX)) * 4.5;
          el.state = 'advance';
          el.stateT = 2.2;
        }

        // Charging elephants crush Immortals caught in center if player didn't press [2] Split Formation!
        if (this.formation !== 'split') {
          for (const im of this.immortals) {
            if (!im.alive) continue;
            if (Math.hypot(im.x - el.x, im.z - el.z) < 3.3) {
              im.hp -= 38 * dt * 2.5;
              if (im.hp <= 0) {
                im.alive = false;
                im.rig.root.rotation.x = -(Math.PI / 2 - 0.04);
                im.rig.root.position.y = this.level.getGroundYAt(im.z) + 0.22;
              }
            }
          }
        }

        // Allow Royal War Elephant to pursue Darius out through the temple gatehouse archway onto the plains!
        if (el.isRoyalBoss) {
          if (el.z > -286 && el.z < -277) {
            el.x = THREE.MathUtils.clamp(el.x, -3.6, 3.6);
          }
          if (el.z > -245 || el.z < -346 || Math.abs(el.x) > 22) {
            el.state = 'advance';
            el.stateT = 2.1;
          }
        } else if (el.stateT <= 0 || el.z > -104) {
          el.state = 'advance';
          el.stateT = 2.2;
        }
      } else if (el.state === 'slamming') {
        el.stateT -= dt;
        if (el.isRoyalBoss) bossTel = str.bossTelegraphs.trunkSlam;
        if (el.stateT <= 0.32 && el.stateT + dt > 0.32) {
          this.audio.playShockwave();
          this.shake = Math.max(this.shake, 0.38);
          if (distP < 6.6) {
            this.hurtPlayer(el.isRoyalBoss ? 28 : 22, true);
          }
        }
        if (el.stateT <= 0) {
          el.state = 'advance';
          el.stateT = 2.0;
        }
      }

      // Clamp elephant X within corridor
      const b = this.level.getBoundsAtZ(el.z);
      el.x = THREE.MathUtils.clamp(el.x, b.minX + 2.2, b.maxX - 2.2);

      // Animate articulated elephant rig (legs, ears, 3-part trunk, body sway)
      el.rig.root.position.set(el.x, el.act === 4 ? 0.04 : 0, el.z);
      el.rig.root.rotation.y = el.rotY;
      const stride = Math.sin(el.walkPhase);
      el.rig.legs[0].rotation.x = stride * 0.44;
      el.rig.legs[3].rotation.x = stride * 0.44;
      el.rig.legs[1].rotation.x = -stride * 0.44;
      el.rig.legs[2].rotation.x = -stride * 0.44;
      el.rig.bodyGroup.position.y = (el.isRoyalBoss ? 2.35 * 1.24 : 2.35) + Math.abs(stride) * 0.14;

      const flap = el.state === 'telegraphCharge' || el.state === 'stampeding' ? 0.55 : 0.16;
      el.rig.earL.rotation.y = 0.45 + Math.sin(this.elapsed * 7 + el.id) * flap;
      el.rig.earR.rotation.y = -0.45 - Math.sin(this.elapsed * 7 + el.id) * flap;

      if (el.state === 'telegraphCharge' || el.state === 'stampeding') {
        el.rig.trunkSegs[0].rotation.x = -1.25;
        el.rig.trunkSegs[1].rotation.x = -0.65;
        el.rig.trunkSegs[2].rotation.x = -0.45;
      } else if (el.state === 'slamming') {
        const p = 1 - el.stateT / 0.95;
        const slamRot = p < 0.6 ? -1.1 * (p / 0.6) : 0.55;
        el.rig.trunkSegs[0].rotation.x = slamRot;
        el.rig.trunkSegs[1].rotation.x = slamRot * 0.4;
      } else {
        el.rig.trunkSegs[0].rotation.x = Math.sin(this.elapsed * 2.5 + el.id) * 0.25;
        el.rig.trunkSegs[1].rotation.x = Math.cos(this.elapsed * 2.5 + el.id) * 0.22;
        el.rig.trunkSegs[2].rotation.x = Math.sin(this.elapsed * 3.1 + el.id) * 0.2;
      }
    }

    if (this.bossActive && this.bossPhase === 1) {
      this.bossTelegraph = bossTel || str.bossTelegraphs.panicReady;
    }
  }

  private updateSoldiers(dt: number): void {
    for (const s of this.soldiers) {
      if (!s.alive) {
        s.deathT += dt;
        const fallP = Math.min(1, s.deathT * 2.4);
        if (s.fallingFromTower) {
          s.fallVy = (s.fallVy ?? 0) - 16.5 * dt;
          s.x += (s.fallVx ?? 0) * dt;
          s.z += (s.fallVz ?? 0) * dt;
          s.y += s.fallVy * dt;
          const groundY = this.level.getGroundYAt(s.z);
          if (s.y <= groundY) {
            s.y = groundY;
            s.fallingFromTower = false;
            s.fallVx = 0;
            s.fallVy = 0;
            s.fallVz = 0;
          }
          s.rig.root.position.set(s.x, s.y + fallP * 0.22, s.z);
          s.rig.root.rotation.x = -fallP * (Math.PI / 2 - 0.04);
        } else {
          s.rig.root.rotation.x = -fallP * (Math.PI / 2 - 0.04);
          s.rig.root.position.y = s.y + fallP * 0.22;
        }
        if (s.deathT > 9.5) {
          s.rig.root.visible = false;
        }
        continue;
      }

      s.rig.barGroup.lookAt(this.camera.position);
      const dxP = this.px - s.x;
      const dzP = this.pz - s.z;
      const distP = Math.hypot(dxP, dzP);
      if (distP > 44) continue;

      if (s.role === 'archer') {
        s.rotY = Math.atan2(dxP, dzP);
        s.rig.root.rotation.y = s.rotY;
        s.attackCd -= dt;
        if (s.attackCd <= 0 && distP < 40) {
          s.attackCd = 2.0 + Math.random() * 0.9;
          this.fireEnemyArrow(s.x, s.y + 1.5, s.z, s.damage);
        }
      } else {
        // Ground Indian Spearmen aggressively engage Darius OR nearest Immortal
        if (s.swingT > 0) s.swingT -= dt;
        if (s.attackCd > 0) s.attackCd -= dt;

        let targetIm: VanguardImmortal | null = null;
        let bestD = distP;
        for (const im of this.immortals) {
          if (!im.alive) continue;
          const d = Math.hypot(im.x - s.x, im.z - s.z);
          if (d < bestD * 0.85 && d < 8.5) {
            bestD = d;
            targetIm = im;
          }
        }

        const tx = targetIm ? targetIm.x : this.px;
        const tz = targetIm ? targetIm.z : this.pz;
        const dtx = tx - s.x;
        const dtz = tz - s.z;
        const distT = Math.hypot(dtx, dtz);

        s.rotY = Math.atan2(dtx, dtz);
        s.rig.root.rotation.y = s.rotY;

        if (distT > 2.25) {
          const spd = 5.4;
          s.x += (dtx / distT) * spd * dt;
          s.z += (dtz / distT) * spd * dt;
          const b = this.level.getBoundsAtZ(s.z);
          s.x = THREE.MathUtils.clamp(s.x, b.minX + 0.4, b.maxX - 0.4);
          s.y = this.level.getGroundYAt(s.z);
          s.walkPhase += dt * 9.0;
          s.rig.legL.rotation.x = Math.sin(s.walkPhase) * 0.52;
          s.rig.legR.rotation.x = -Math.sin(s.walkPhase) * 0.52;
        } else if (s.attackCd <= 0) {
          s.attackCd = 1.12;
          s.swingT = 0.3;
          if (targetIm) {
            const shieldMit = this.formation === 'shield' ? 0.55 : 1.0;
            targetIm.hp -= s.damage * shieldMit;
            if (targetIm.hp <= 0) {
              targetIm.alive = false;
              targetIm.rig.root.rotation.x = -(Math.PI / 2 - 0.04);
              targetIm.rig.root.position.y = this.level.getGroundYAt(targetIm.z) + 0.22;
            }
          } else {
            this.hurtPlayer(s.damage, true);
          }
        }
        // Keep living ground soldiers separated so regiments stay solid
        for (const other of this.soldiers) {
          if (other === s || !other.alive || other.towerId !== undefined) continue;
          const sdx = s.x - other.x;
          const sdz = s.z - other.z;
          const sdSq = sdx * sdx + sdz * sdz;
          if (sdSq < 0.82 * 0.82 && sdSq > 0.0001) {
            const sd = Math.sqrt(sdSq);
            s.x += (sdx / sd) * (0.82 - sd) * 0.45;
            s.z += (sdz / sd) * (0.82 - sd) * 0.45;
          }
        }
        s.rig.root.position.set(s.x, s.y, s.z);
        s.rig.armR.rotation.x = s.swingT > 0 ? -1.15 : -0.2;
      }
    }
  }

  private updateRajaBoss(dt: number): void {
    if (!this.raja.active) return;
    if (!this.raja.alive) {
      if (this.raja.deathT < 1) {
        this.raja.deathT = Math.min(1, this.raja.deathT + dt * 1.6);
        this.raja.rig.root.rotation.x = -this.raja.deathT * (Math.PI / 2 - 0.04);
        this.raja.rig.root.position.y = this.level.getGroundYAt(this.raja.z) + this.raja.deathT * 0.26;
      }
      return;
    }

    const str = INDUS_STRINGS[this.language];
    const dx = this.px - this.raja.x;
    const dz = this.pz - this.raja.z;
    const dist = Math.hypot(dx, dz);
    this.raja.rotY = Math.atan2(dx, dz);
    this.raja.rig.root.rotation.y = this.raja.rotY;

    if (this.raja.attackKind !== 'none') {
      this.raja.attackT -= dt;
      if (this.raja.attackKind === 'leap' && this.raja.attackT > 0.22 && dist > 2.2) {
        this.raja.x += (dx / Math.max(0.1, dist)) * 13.8 * dt;
        this.raja.z += (dz / Math.max(0.1, dist)) * 13.8 * dt;
      }
      const swingProgress = 1 - this.raja.attackT / (this.raja.attackKind === 'leap' ? 0.88 : 0.65);
      this.raja.rig.armR.rotation.x = -1.6 + Math.sin(swingProgress * Math.PI) * 2.2;

      if (!this.raja.attackHitDone && this.raja.attackT <= 0.25) {
        this.raja.attackHitDone = true;
        this.audio.playSwordSwing(1);
        if (dist < (this.raja.attackKind === 'leap' ? 4.3 : 3.6)) {
          this.hurtPlayer(this.raja.attackKind === 'leap' ? 28 : 22, true);
        }
      }
      if (this.raja.attackT <= 0) {
        this.raja.attackKind = 'none';
        this.raja.attackCd = this.bossPhase === 3 ? 0.78 : 1.12;
        this.bossTelegraph = '';
      }
    } else {
      this.raja.attackCd -= dt;
      const spd = this.bossPhase === 3 ? 7.8 : 6.4;
      if (dist > 2.7) {
        this.raja.x += (dx / dist) * spd * dt;
        this.raja.z += (dz / dist) * spd * dt;
        this.raja.walkPhase += dt * 10.2;
        this.raja.rig.legL.rotation.x = Math.sin(this.raja.walkPhase) * 0.55;
        this.raja.rig.legR.rotation.x = -Math.sin(this.raja.walkPhase) * 0.55;
      }
      this.raja.rig.armR.rotation.x = -0.3;

      if (this.raja.attackCd <= 0) {
        if (dist > 4.2 && dist < 14) {
          this.raja.attackKind = 'leap';
          this.raja.attackT = 0.88;
          this.raja.attackHitDone = false;
          this.bossTelegraph = str.bossTelegraphs.rajaLeap;
        } else if (dist <= 4.2) {
          this.raja.attackKind = 'slash';
          this.raja.attackT = 0.65;
          this.raja.attackHitDone = false;
          this.bossTelegraph = str.bossTelegraphs.rajaSlash;
        }
      }
    }

    // Allow Raja of Hindush to charge right OUT of the temple palace through the central archway to hunt Darius!
    this.raja.z = THREE.MathUtils.clamp(this.raja.z, -346, -184);
    const rajaBounds = this.level.getBoundsAtZ(this.raja.z);
    if (this.raja.z > -285.5 && this.raja.z < -278.5) {
      // Guide cleanly through the 12m central temple gatehouse portal without clipping the side walls
      this.raja.x = THREE.MathUtils.clamp(this.raja.x, -4.6, 4.6);
    } else {
      this.raja.x = THREE.MathUtils.clamp(this.raja.x, rajaBounds.minX + 0.8, rajaBounds.maxX - 0.8);
    }
    this.raja.rig.root.position.set(this.raja.x, this.level.getGroundYAt(this.raja.z), this.raja.z);
  }

  private fireEnemyArrow(sx: number, sy: number, sz: number, dmg: number): void {
    const tx = this.px + (Math.random() - 0.5) * 1.4;
    const ty = this.py + 1.35;
    const tz = this.pz + (Math.random() - 0.5) * 1.4;
    const dx = tx - sx;
    const dy = ty - sy;
    const dz = tz - sz;
    const dist = Math.hypot(dx, dz);
    const speed = 34;
    const flightT = dist / speed;
    const vx = dx / Math.max(0.1, flightT);
    const vz = dz / Math.max(0.1, flightT);
    const vy = (dy + 0.5 * 9.8 * flightT * flightT) / Math.max(0.1, flightT);

    const mesh = this.createArrowMesh(false, false);
    mesh.position.set(sx, sy, sz);
    mesh.lookAt(sx + vx, sy + vy, sz + vz);
    this.scene.add(mesh);

    this.projectiles.push({
      mesh,
      x: sx,
      y: sy,
      z: sz,
      vx,
      vy,
      vz,
      fromPlayer: false,
      isFire: false,
      life: 3.0,
      damage: dmg,
    });
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.vy -= 9.8 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);

      let remove = p.life <= 0 || p.y <= 0.02;

      if (!remove && p.fromPlayer) {
        // 1. Check Oil Jars (generous hit radius so shooting oil jars feels super responsive!)
        for (const jar of this.level.oilJars) {
          if (!jar.detonated && Math.hypot(p.x - jar.x, p.z - jar.z) < 1.55 && p.y < 2.2) {
            this.detonateOilJar(jar.id);
            remove = true;
            break;
          }
        }
        // 2. Check Bamboo Towers (fire arrow ignites & collapses immediately, regular arrow chips HP)
        if (!remove) {
          for (const tw of this.level.towers) {
            if (!tw.collapsed && Math.hypot(p.x - tw.x, p.z - tw.z) < 2.35 && p.y < 5.6) {
              if (p.isFire) {
                this.collapseBambooTower(tw.id);
              } else {
                tw.hp -= 18;
                this.setHitMarker('hit');
                if (tw.hp <= 0) this.collapseBambooTower(tw.id);
              }
              remove = true;
              break;
            }
          }
        }
        // 3. Check War Elephants (Fire Arrows spike Panic +18; regular arrows +4)
        if (!remove) {
          for (const el of this.elephants) {
            if (el.state === 'routed') continue;
            const rad = el.isRoyalBoss ? 3.2 : 2.6;
            if (Math.hypot(p.x - el.x, p.z - el.z) < rad && p.y > 0.5 && p.y < 5.6) {
              this.damageElephant(el, p.damage, p.isFire ? 18 : 4, p.isFire);
              if (p.isFire) this.spawnFlameBurst(p.x, p.y, p.z, 3.6, 0.55);
              remove = true;
              break;
            }
          }
        }
        // 4. Check Raja Boss Phase 2
        if (!remove && this.raja.active && this.raja.alive) {
          if (Math.hypot(p.x - this.raja.x, p.z - this.raja.z) < 1.15 && p.y > 0.2 && p.y < 2.4) {
            this.damageRaja(p.damage);
            remove = true;
          }
        }
        // 5. Check Indian Infantry & Tower Archers
        if (!remove) {
          for (const s of this.soldiers) {
            if (!s.alive) continue;
            if (Math.hypot(p.x - s.x, p.z - s.z) < 1.05 && p.y >= s.y && p.y <= s.y + 2.2) {
              this.damageSoldier(s, p.damage * 1.4, p.y > s.y + 1.5);
              remove = true;
              break;
            }
          }
        }
      } else if (!remove && !p.fromPlayer) {
        // Shield Wall Immortals intercept enemy bamboo arrows flying toward Darius!
        if (this.formation === 'shield') {
          for (const im of this.immortals) {
            if (im.alive && Math.hypot(p.x - im.x, p.z - im.z) < 1.1 && p.y < 1.9) {
              this.audio.playShieldBlock();
              remove = true;
              break;
            }
          }
        }
        if (!remove && Math.hypot(p.x - this.px, p.z - this.pz) < 0.85 && p.y > this.py + 0.2 && p.y < this.py + 2.1) {
          this.hurtPlayer(p.damage, true);
          remove = true;
        }
      }

      if (remove) {
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateKillSlowMo(dt: number): void {
    this.killT += dt;
    if (this.raja.deathT < 1) {
      this.raja.deathT = Math.min(1, this.raja.deathT + dt * 0.7);
      this.raja.rig.root.rotation.x = -this.raja.deathT * (Math.PI / 2);
    }
    const ang = this.killT * 0.55;
    this.camera.position.set(this.raja.x + Math.sin(ang) * 5.2, 2.5, this.raja.z + Math.cos(ang) * 5.2);
    this.camera.lookAt(this.raja.x, 0.9, this.raja.z);
    if (this.killT >= 3.2) {
      this.startEndingCinematic();
    }
  }

  private startEndingCinematic(): void {
    this.mode = 'end';
    this.endT = 0;
    this.captionIdxEnd = -1;
    this.bossActive = false;
    this.level.victoryFlagGroup.visible = true;
    this.level.victoryFlagMesh.position.y = 2.0;
    this.audio.playWarHorn(1.0);
    this.emitHud();
  }

  private updateEndingCinematic(dt: number): void {
    this.endT += dt;
    const caps = INDUS_STRINGS[this.language].endingCaptions;
    for (let i = 0; i < caps.length; i++) {
      if (this.endT >= caps[i][0] && this.captionIdxEnd < i) {
        this.captionIdxEnd = i;
        this.showCaption(caps[i][1], caps[i][2]);
      }
    }

    // Animate Scylax of Caryanda's Achaemenid exploratory fleet gliding down the Indus River (+Z)
    this.level.scylaxFleet.forEach((ship, idx) => {
      ship.root.position.z += dt * 4.2;
      ship.root.position.y = Math.sin(this.elapsed * 2.4 + idx) * 0.14;
      ship.oarsL.rotation.x = Math.sin(this.elapsed * 3.8 + idx) * 0.34;
      ship.oarsR.rotation.x = Math.sin(this.elapsed * 3.8 + idx) * 0.34;
      ship.flagMesh.rotation.y = Math.PI / 2 + Math.sin(this.elapsed * 4.2 + idx) * 0.25;
    });

    if (this.endT < 7.0) {
      // Scene 1: Hoist Derafsh Shahbaz atop the Hindush temple dais overlooking the Indus River
      const p = this.endT / 7.0;
      this.level.victoryFlagMesh.position.y = THREE.MathUtils.lerp(2.0, 6.2, Math.min(1, p * 1.3));
      this.level.victoryFlagMesh.rotation.y = Math.sin(this.elapsed * 3.4) * 0.24;
      this.camera.position.set(Math.sin(p * 1.1) * 14, 5.5 + p * 3.5, -334 + p * 6);
      this.camera.lookAt(0, 5.2, -350.5);
    } else if (this.endT < 13.5) {
      // Scene 2: Sweep over the rushing Indus River as Scylax's fleet sails southward toward the Indian Ocean
      const p = (this.endT - 7.0) / 6.5;
      const lead = this.level.scylaxFleet[0].root.position;
      this.camera.position.set(lead.x - 24 + p * 8, 12.5 - p * 2.5, lead.z + 18);
      this.camera.lookAt(lead.x + 4, 3.2, lead.z - 8);
    } else if (this.endT < 20.2) {
      // Scene 3: Scylax of Caryanda Historical Voyage Map Overlay (DOM <img> + glowing SVG route!)
      const lead = this.level.scylaxFleet[0].root.position;
      this.camera.position.set(lead.x - 22, 16, lead.z + 22);
      this.camera.lookAt(lead.x, 2, lead.z);
    } else if (this.endT < 28.0) {
      // Scene 4: 3D Spinning Apadana Gold Foundation Tablet (DPh) above its carved Persepolis stone coffer!
      this.level.apadanaShowcase.root.visible = true;
      const p = (this.endT - 20.2) / 7.8;
      this.level.apadanaShowcase.tabletGroup.rotation.y = p * Math.PI * 2.2 - 0.35;
      this.level.apadanaShowcase.tabletGroup.position.y = 0.38 + Math.sin(this.elapsed * 2.4) * 0.12;
      this.level.apadanaShowcase.stoneBox.rotation.y = p * 0.35;
      this.camera.position.set(0, 80.5, 4.4);
      this.camera.lookAt(0, 79.9, 0);
    } else {
      this.mode = 'fin';
      this.level.apadanaShowcase.root.visible = false;
      this.emitHud();
    }
  }

  // =========================================================================
  // INPUT & POINTER LOCK (User-Gesture Guarded)
  // =========================================================================
  private requestLockIfGesture(): void {
    const active = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation?.isActive;
    if (active === false) return;
    try {
      const p = this.renderer.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      // ignore pointer lock restrictions
    }
  }

  private handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.code === 'KeyM') {
      this.toggleMute();
      return;
    }
    if (e.code === 'Escape') {
      if (this.mode === 'play') this.pauseGame();
      else if (this.mode === 'paused') this.resumeGame();
      return;
    }
    if (this.mode !== 'play') return;

    this.keys.add(e.code);

    if (e.code === 'Digit1') this.setFormation('shield');
    else if (e.code === 'Digit2') this.setFormation('split');
    else if (e.code === 'Digit3') this.setFormation('charge');
    else if (e.code === 'KeyE') this.triggerIgniteBrazier();
    else if (e.code === 'KeyQ') this.triggerBowShot();
    else if (e.code === 'KeyF') this.triggerKarnaHorn();
    else if (e.code === 'Space') {
      e.preventDefault();
      this.triggerSwordAttack();
    } else if (e.code === 'Tab' || e.code === 'KeyR') {
      e.preventDefault();
      this.toggleTargetLock();
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.mode !== 'play' || !this.pointerLocked) return;
    this.yaw -= e.movementX * 0.0022;
    this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * 0.002, -1.15, 1.15);
  }

  private handleMouseDown(e: MouseEvent): void {
    if (this.mode !== 'play') return;
    this.audio.init();
    if (!this.pointerLocked) {
      this.requestLockIfGesture();
    }
    if (e.button === 0) {
      this.mouseDownL = true;
      this.triggerSwordAttack();
    } else if (e.button === 2) {
      this.mouseDownR = true;
    } else if (e.button === 1) {
      e.preventDefault();
      this.toggleTargetLock();
    }
  }

  private handleMouseUp(e: MouseEvent): void {
    if (e.button === 0) this.mouseDownL = false;
    else if (e.button === 2) this.mouseDownR = false;
  }

  // =========================================================================
  // HUD EMISSION & CLEANUP
  // =========================================================================
  private showCaption(text: string, durationMs: number): void {
    this.caption = text;
    this.captionUntil = performance.now() + durationMs;
  }

  private showCallout(text: string, durationMs: number): void {
    this.callout = text;
    this.calloutUntil = performance.now() + durationMs;
  }

  private setHitMarker(kind: HitMarkerType): void {
    this.hitMarker = kind;
    this.hitMarkerT = 0.22;
  }

  private emitHud(): void {
    const now = performance.now();
    const alliesAlive = this.immortals.filter((im) => im.alive).length;

    // Pick nearest active war elephant (for live Panic Meter & Elephant status bar)
    let activeEl: WarElephantEntity | null = null;
    let bestD = 42;
    for (const el of this.elephants) {
      if (el.state === 'routed' || el.state === 'idle') continue;
      const d = Math.hypot(el.x - this.px, el.z - this.pz);
      if (d < bestD) {
        bestD = d;
        activeEl = el;
      }
    }

    const royalEl = this.elephants.find((e) => e.isRoyalBoss);
    const bossHp = this.bossPhase === 1 && royalEl ? royalEl.hp : this.raja.hp;
    const bossMaxHp = this.bossPhase === 1 && royalEl ? royalEl.maxHp : this.raja.maxHp;
    const indusMapVisible = this.mode === 'end' && this.endT >= 13.5 && this.endT < 20.2;
    const apadanaShowcase = this.mode === 'end' && this.endT >= 20.2;

    this.onHudUpdate({
      chapter: 3,
      mode: this.mode,
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      stamina: Math.round(this.stamina),
      maxStamina: this.maxStamina,
      detection: 0,
      alerted: false,
      sneaking: false,
      sprinting: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchSprint,
      mounted: false,
      spears: 0,
      maxSpears: 0,
      arrows: this.arrows,
      maxArrows: this.maxArrows,
      blocking: this.blocking,
      lockedTarget: Boolean(this.lockedTarget),
      hornReady: this.hornCd <= 0,
      formation: this.formation,
      fireArrows: this.fireArrows,
      maxFireArrows: this.maxFireArrows,
      canIgniteBrazier: this.canIgniteBrazier,
      elephantPanic: activeEl ? Math.round(activeEl.panic) : undefined,
      elephantStampeding: activeEl?.state === 'stampeding',
      elephantHp: activeEl ? Math.round(activeEl.hp) : undefined,
      elephantMaxHp: activeEl ? activeEl.maxHp : undefined,
      elephantLabel: activeEl
        ? activeEl.isRoyalBoss
          ? this.language === 'fa'
            ? 'فیل جنگی سلطنتی راجه'
            : 'ROYAL WAR ELEPHANT'
          : this.language === 'fa'
            ? 'فیل جنگی زرهپوش هندوش'
            : 'ARMORED WAR ELEPHANT'
        : undefined,
      elephantsRouted: this.elephantsRouted,
      elephantsTotal: this.elephants.length,
      towersBurned: this.towersBurned,
      indusMapVisible,
      indusMapTime: Math.max(0, this.endT - 13.5),
      apadanaShowcase,
      alliesAlive,
      alliesTotal: this.immortals.length,
      kills: this.kills,
      stealthKills: 0,
      objectiveIndex: this.objectiveIndex,
      checkpointIndex: this.checkpointIndex,
      bossVisible: this.bossActive && this.mode === 'play',
      bossHp: Math.round(bossHp),
      bossMaxHp,
      bossPhase: this.bossPhase,
      bossGuarding: false,
      bossBroken: false,
      bossTelegraph: this.bossTelegraph,
      caption: this.caption,
      captionVisible: now < this.captionUntil,
      callout: this.callout,
      calloutVisible: now < this.calloutUntil,
      hitFlash: this.hitFlash,
      hitFlashGold: this.hitFlashGold,
      hitMarker: this.hitMarker,
      pointerLocked: this.pointerLocked,
      mapVisible: false,
      mapTime: 0,
      cylinderShowcase: false,
      muted: this.audio.isMuted(),
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('mousemove', this.onMouseMoveBound);
    this.renderer.domElement.removeEventListener('mousedown', this.onMouseDownBound);
    window.removeEventListener('mouseup', this.onMouseUpBound);
    this.renderer.domElement.removeEventListener('contextmenu', this.onContextMenuBound);
    document.removeEventListener('pointerlockchange', this.onPointerLockChangeBound);
    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock?.();
    }
    this.audio.dispose();
    this.tex.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
