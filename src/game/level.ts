import * as THREE from 'three';
import { cloneRepeat, type GameTextures } from './textures';
import { addBabylonWallReliefs, type ReliefPlacement } from './babylonReliefs';
import {
  createCyrusCylinderShowcase,
  createCyrusHero,
  createLamassu,
  createRoyalStandard,
  createWarrior,
  type ArticulatedHuman,
  type MaterialPalette,
} from './models';

const PI = Math.PI;
const TAU = PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export interface TorchEntry {
  pos: THREE.Vector3;
  flame: THREE.Mesh;
  glow: THREE.Sprite;
  phase: number;
  distSq: number;
}

export interface BackgroundDuel {
  persian: ArticulatedHuman;
  babylonian: ArticulatedHuman;
  x: number;
  z: number;
  phase: number;
  fallPeriod: number;
}

export interface ExileActor {
  human: ArticulatedHuman;
  startPos: THREE.Vector3;
  speed: number;
  phase: number;
  walking: boolean;
}

export interface BabylonWorld {
  torches: TorchEntry[];
  flagCloths: THREE.Mesh[];
  surfaceTargets: THREE.Object3D[]; // Walls, pillars & floors where sword slashes & spears stick!
  skyGroup: THREE.Group;
  stars: THREE.Points;
  moon: THREE.Sprite;
  sunSprite: THREE.Sprite;
  dustPoints: THREE.Points;
  dustPositions: Float32Array;
  endingGroup: THREE.Group;
  cyrus: { group: THREE.Group; rightArm: THREE.Group; cylinder: THREE.Object3D };
  cylinderShowcase: THREE.Group;
  sunBeam: THREE.Mesh;
  cyrusLight: THREE.PointLight;
  petals: THREE.Points;
  petalPositions: Float32Array;
  exiles: ExileActor[];
  crowd: Array<{ human: ArticulatedHuman; phase: number }>;
  cutters: ArticulatedHuman[];
  backgroundDuels: BackgroundDuel[];
  ambientMaterials: THREE.Material[];
  circleColliders: Array<{ x: number; z: number; r: number }>;
  boxColliders: Array<{ x: number; z: number; hx: number; hz: number }>;
}

function makeArchGeo(w: number, h: number, aw: number, ah: number, d: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.lineTo(-w / 2, h);
  s.lineTo(-w / 2, 0);

  const hole = new THREE.Path();
  hole.moveTo(-aw, 0);
  hole.lineTo(-aw, ah);
  hole.absarc(0, ah, aw, PI, 0, true);
  hole.lineTo(aw, 0);
  hole.lineTo(-aw, 0);
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  return geo;
}

/**
 * Playable corridor X-halfwidth boundary as a function of Z
 */
export function getCorridorBound(z: number): number {
  if (z > -150) return 13.0; // Dry Euphrates riverbed
  if (z > -260) return 7.0; // Processional Way corridor
  if (z > -268) return 3.6; // Inside Ishtar Gate arch
  if (z > -338) return 7.4; // Inner Processional Avenue
  if (z > -344) return 6.8; // Palace Portal arch
  if (z > -401) return 13.4; // Royal Palace Courtyard
  return 9.6; // Throne Room of Belshazzar
}

export function buildBabylonWorld(
  scene: THREE.Scene,
  tx: GameTextures,
  pal: MaterialPalette,
): BabylonWorld {
  const torches: TorchEntry[] = [];
  const flagCloths: THREE.Mesh[] = [];
  const surfaceTargets: THREE.Object3D[] = [];
  const ambientMaterials: THREE.Material[] = [];
  const circleColliders: Array<{ x: number; z: number; r: number }> = [];
  const boxColliders: Array<{ x: number; z: number; hx: number; hz: number }> = [];

  const addMesh = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material | THREE.Material[],
    x: number,
    y: number,
    z: number,
    opts: {
      parent?: THREE.Object3D;
      rx?: number;
      ry?: number;
      rz?: number;
      target?: boolean;
      shadow?: boolean;
    } = {},
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (opts.rx) m.rotation.x = opts.rx;
    if (opts.ry) m.rotation.y = opts.ry;
    if (opts.rz) m.rotation.z = opts.rz;
    m.receiveShadow = true;
    m.castShadow = opts.shadow ?? false;
    (opts.parent ?? scene).add(m);
    if (opts.target) surfaceTargets.push(m);
    return m;
  };

  // Shared Architectural PBR Materials
  const sandMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.sand, 22, 90),
    bumpMap: cloneRepeat(tx.sandBump, 22, 90),
    bumpScale: 0.14,
    roughness: 0.94,
    metalness: 0.02,
  });
  const outerDesertMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.sand, 65, 95),
    roughness: 0.96,
    metalness: 0.0,
  });
  const mudWallMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.mud, 6, 2),
    bumpMap: cloneRepeat(tx.mudBump, 6, 2),
    bumpScale: 0.12,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const mudArchMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.mud, 1 / 9, 1 / 9),
    bumpMap: cloneRepeat(tx.mudBump, 1 / 9, 1 / 9),
    bumpScale: 0.12,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const blueBrickMat = (rx: number, ry: number, doubleSide = false) =>
    new THREE.MeshStandardMaterial({
      map: cloneRepeat(tx.glazeBlue, rx, ry),
      bumpMap: cloneRepeat(tx.brickBump, rx, ry),
      bumpScale: 0.07,
      roughness: 0.36, // authentic kiln-glazed ceramic sheen!
      metalness: 0.14,
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    });
  const merlonBlueMat = new THREE.MeshStandardMaterial({
    color: 0x164196,
    roughness: 0.38,
    metalness: 0.15,
  });

  // Torch / Bronze Brazier Builder
  const brazierPoleGeo = new THREE.CylinderGeometry(0.08, 0.11, 1, 8);
  const brazierBowlGeo = new THREE.CylinderGeometry(0.36, 0.16, 0.32, 10);
  const flameGeo = new THREE.ConeGeometry(0.22, 0.56, 8);
  const addBrazier = (x: number, y: number, z: number, big = false) => {
    const h = Math.max(0.8, y);
    const pole = addMesh(brazierPoleGeo, pal.bronze, x, h / 2, z, { shadow: false });
    pole.scale.set(1, h, 1);
    const bowl = addMesh(brazierBowlGeo, pal.gold, x, h, z, { shadow: false });
    if (big) bowl.scale.setScalar(1.45);
    const fMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });
    const flame = addMesh(flameGeo, fMat, x, h + (big ? 0.36 : 0.25), z, { shadow: false });
    if (big) flame.scale.setScalar(1.55);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tx.glow,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        opacity: 0.85,
      }),
    );
    glow.scale.setScalar(big ? 7.8 : 4.6);
    glow.position.set(x, h + 0.45, z);
    scene.add(glow);
    torches.push({
      pos: new THREE.Vector3(x, h + 0.6, z),
      flame,
      glow,
      phase: rnd(0, TAU),
      distSq: 0,
    });
  };

  // =========================================================================
  // 0. CONTINUOUS MESOPOTAMIAN HORIZON GROUND (No floating edges!)
  // =========================================================================
  addMesh(new THREE.PlaneGeometry(540, 620), outerDesertMat, 0, -0.35, -230, { rx: -PI / 2 });

  // =========================================================================
  // ACT I: THE DRY EUPHRATES RIVERBED (z: +16 to -150)
  // =========================================================================
  addMesh(new THREE.PlaneGeometry(40, 176), sandMat, 0, 0, -78, { rx: -PI / 2, target: true });

  // Sloping river embankments & outer Babylonian mudbrick dikes
  const bankMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.sand, 16, 75),
    bumpMap: cloneRepeat(tx.sandBump, 16, 75),
    bumpScale: 0.16,
    roughness: 0.94,
  });
  for (const s of [-1, 1]) {
    addMesh(new THREE.BoxGeometry(42, 13, 180), bankMat, s * 34.5, 3.2, -78, {
      rz: s * 0.28,
      target: true,
    });
    // Distant river-bank watchtowers along the embankments
    for (let z = -20; z >= -130; z -= 36) {
      addMesh(new THREE.BoxGeometry(7, 14, 7), mudWallMat, s * 28, 7, z);
      addMesh(new THREE.BoxGeometry(7.6, 0.9, 7.6), pal.gold, s * 28, 14.1, z);
    }
  }

  // Shallow remnant pools of diverted Euphrates water (reflective dark teal strips)
  const puddleMat = new THREE.MeshStandardMaterial({
    color: 0x0e283a,
    roughness: 0.12,
    metalness: 0.65,
  });
  for (const [px, pz, pw, pd] of [
    [-6, -34, 4.2, 12],
    [5.5, -72, 3.6, 15],
    [-4.5, -120, 4.8, 14],
  ]) {
    addMesh(new THREE.PlaneGeometry(pw, pd), puddleMat, px, 0.02, pz, { rx: -PI / 2 });
  }

  // Instanced swaying Euphrates River Reeds (180 instances with scale & color variation!)
  const reedCount = 180;
  const reedGeo = new THREE.ConeGeometry(0.11, 2.7, 5);
  reedGeo.translate(0, 1.35, 0);
  const reedMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });
  const reeds = new THREE.InstancedMesh(reedGeo, reedMat, reedCount);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  for (let i = 0; i < reedCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    dummy.position.set(side * rnd(12.2, 17.5), 0, rnd(-147, 8));
    dummy.rotation.set(rnd(-0.18, 0.18), rnd(0, TAU), rnd(-0.22, 0.22));
    const sc = rnd(0.75, 1.35);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    reeds.setMatrixAt(i, dummy.matrix);
    cTmp.setHSL(rnd(0.18, 0.26), rnd(0.32, 0.45), rnd(0.24, 0.36));
    reeds.setColorAt(i, cTmp);
  }
  reeds.computeBoundingSphere();
  scene.add(reeds);

  // Euphrates Monumental Glazed-Brick River Bridge (z = -98)
  {
    const BZ = -98;
    const bridgeShape = new THREE.Shape();
    bridgeShape.moveTo(-54, -1);
    bridgeShape.lineTo(54, -1);
    bridgeShape.lineTo(54, 15.5);
    bridgeShape.lineTo(-54, 15.5);
    bridgeShape.lineTo(-54, -1);
    const archHole = new THREE.Path();
    archHole.moveTo(-13.5, 0.15);
    archHole.absarc(0, 0.15, 13.5, PI, 0, true);
    archHole.lineTo(-13.5, 0.15);
    bridgeShape.holes.push(archHole);
    const bridgeGeo = new THREE.ExtrudeGeometry(bridgeShape, { depth: 9, bevelEnabled: false });
    bridgeGeo.translate(0, 0, -4.5);

    const bridgeMat = new THREE.MeshStandardMaterial({
      map: cloneRepeat(tx.processionalWall, 1 / 26, 1 / 9),
      bumpMap: cloneRepeat(tx.brickBump, 1 / 12, 1 / 6),
      bumpScale: 0.08,
      roughness: 0.4,
      metalness: 0.14,
      side: THREE.DoubleSide,
    });
    addMesh(bridgeGeo, bridgeMat, 0, 0, BZ, { target: true });
    addMesh(new THREE.BoxGeometry(108, 0.6, 9.6), sandMat, 0, 15.6, BZ);
    for (const k of [-1, 1]) {
      addMesh(new THREE.BoxGeometry(108, 1.9, 1.0), mudWallMat, 0, 16.5, BZ + k * 4.3);
      addMesh(new THREE.BoxGeometry(108, 0.2, 1.2), pal.gold, 0, 17.55, BZ + k * 4.3);
      for (const x of [-38, -22, 0, 22, 38]) {
        addBrazier(x, 17.7, BZ + k * 4.3);
      }
    }
  }

  // Great Outer Wall of Babylon & Open River Water-Gate (z = -150)
  addMesh(makeArchGeo(170, 28, 13, 11.5, 6), mudArchMat, 0, 0, -150, { target: true, shadow: true });
  // Massive open bronze portcullis teeth raised at top of Water-Gate
  for (let x = -11; x <= 11; x += 2.2) {
    addMesh(new THREE.CylinderGeometry(0.18, 0.06, 2.4, 6), pal.bronze, x, 11.5, -147.2);
  }

  // =========================================================================
  // ACT II: THE PROCESSIONAL WAY & THE ISHTAR GATE (z: -150 to -275)
  // =========================================================================
  const procFloorMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.stone, 4, 26),
    bumpMap: cloneRepeat(tx.stoneBump, 4, 26),
    bumpScale: 0.1,
    roughness: 0.78,
    metalness: 0.05,
  });
  addMesh(new THREE.PlaneGeometry(16, 118), procFloorMat, 0, 0.01, -206, { rx: -PI / 2, target: true });

  // PROCESSIONAL WAY WALLS — Clean framed lapis glazed-brick bays with sculpted 3D bas-relief Lions & Mushhushshu Dragons!
  const procWallMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.processionalFrameWall, 6, 1),
    bumpMap: cloneRepeat(tx.brickBump, 18, 3),
    bumpScale: 0.08,
    roughness: 0.34,
    metalness: 0.14,
  });
  const procUpperMat = blueBrickMat(16, 1.2);
  const reliefPlacements: ReliefPlacement[] = [];
  for (const s of [-1, 1]) {
    // Lower glazed brick relief wall (8.2m tall, 116m long)
    addMesh(new THREE.BoxGeometry(2.2, 8.2, 116), procWallMat, s * 8.6, 4.1, -206, {
      target: true,
      shadow: true,
    });
    // Stepped upper crenellated battlement walkway
    addMesh(new THREE.BoxGeometry(2.6, 1.4, 116), procUpperMat, s * 8.7, 8.9, -206);
    // Gold cornice trim
    addMesh(new THREE.BoxGeometry(2.75, 0.22, 116), pal.gold, s * 8.7, 8.22, -206);
    // Stepped crenellations along the entire Processional Way
    for (let z = -154; z >= -258; z -= 3.2) {
      addMesh(new THREE.BoxGeometry(1.1, 1.15, 1.5), merlonBlueMat, s * 7.9, 10.1, z);
    }
    // Mount physical 3D extruded beveled Lion & Mushhushshu bas-reliefs centered inside each framed bay
    const bayStep = 116 / 12;
    for (let i = 0; i <= 10; i++) {
      const bayZ = -148 - (i + 0.5) * bayStep;
      const isLion = s < 0 ? i % 2 === 0 : i % 2 === 1;
      reliefPlacements.push({
        kind: isLion ? 'lion' : 'dragon',
        x: s * 7.52,
        y: 4.1,
        z: bayZ,
        ry: s < 0 ? PI / 2 : -PI / 2,
        scale: 1.65,
      });
    }
  }

  // THE ISHTAR GATE (z = -263)
  {
    const Z = -263;
    const gateArchMat = blueBrickMat(1 / 5.5, 1 / 5.5, true);
    addMesh(makeArchGeo(54, 19, 4.6, 9.2, 6.4), gateArchMat, 0, 0, Z, { target: true, shadow: true });

    const towerFrontFrameMat = new THREE.MeshStandardMaterial({
      map: tx.ishtarTowerFramePanel,
      bumpMap: cloneRepeat(tx.brickBump, 3, 6),
      bumpScale: 0.08,
      roughness: 0.34,
      metalness: 0.14,
    });
    const towerBackPanelMat = new THREE.MeshStandardMaterial({
      map: tx.ishtarTowerPanel,
      bumpMap: cloneRepeat(tx.brickBump, 3, 6),
      bumpScale: 0.08,
      roughness: 0.34,
      metalness: 0.14,
    });
    const bastionFrontFrameMat = new THREE.MeshStandardMaterial({
      map: tx.bastionFramePanel,
      bumpMap: cloneRepeat(tx.brickBump, 3, 2),
      bumpScale: 0.08,
      roughness: 0.34,
      metalness: 0.14,
    });
    const wingLionMat = new THREE.MeshStandardMaterial({
      map: tx.lionPanel,
      bumpMap: cloneRepeat(tx.brickBump, 3, 2),
      bumpScale: 0.08,
      roughness: 0.34,
      metalness: 0.14,
    });
    const wingDragonMat = new THREE.MeshStandardMaterial({
      map: tx.dragonPanel,
      bumpMap: cloneRepeat(tx.brickBump, 3, 2),
      bumpScale: 0.08,
      roughness: 0.34,
      metalness: 0.14,
    });

    const towerRowWorldY = [17.28, 12.63, 7.98, 3.34];
    for (const s of [-1, 1]) {
      const sideMat = blueBrickMat(1.8, 5);
      const topMat = blueBrickMat(1.8, 1.8);
      // Twin monumental 28m Ishtar Gate towers with 3D sculpted tiered Dragon & Lion bas-reliefs on front face
      addMesh(
        new THREE.BoxGeometry(9.4, 28, 9.4),
        [sideMat, sideMat, topMat, topMat, towerFrontFrameMat, towerBackPanelMat],
        s * 12.2,
        14,
        Z,
        { target: true, shadow: true },
      );
      for (let r = 0; r < towerRowWorldY.length; r++) {
        reliefPlacements.push({
          kind: r % 2 === 0 ? 'dragon' : 'lion',
          x: s * 12.2,
          y: towerRowWorldY[r],
          z: Z + 4.68,
          ry: 0,
          scale: 1.5,
        });
      }
      // Flanking bastion walls featuring monumental 3D Lion (west) & Mushhushshu Dragon (east) bas-reliefs
      const wingBackMat = s < 0 ? wingLionMat : wingDragonMat;
      addMesh(
        new THREE.BoxGeometry(16, 16, 6.4),
        [sideMat, sideMat, topMat, topMat, bastionFrontFrameMat, wingBackMat],
        s * 34,
        8,
        Z,
        { target: true },
      );
      reliefPlacements.push({
        kind: s < 0 ? 'lion' : 'dragon',
        x: s * 34,
        y: 8.0,
        z: Z + 3.18,
        ry: 0,
        scale: s < 0 ? 2.75 : 2.65,
      });
    }

    // Populate all 32 sculpted 3D glazed-ceramic wall bas-reliefs via InstancedMesh
    addBabylonWallReliefs(scene, tx, reliefPlacements);

    // Gilded & white daisy-rosette frieze bands across the Ishtar Gate
    const bandMat = new THREE.MeshStandardMaterial({
      map: cloneRepeat(tx.rosetteBand, 8, 1),
      roughness: 0.42,
      metalness: 0.18,
      side: THREE.DoubleSide,
    });
    for (const k of [1, -1]) {
      const ry = k > 0 ? 0 : PI;
      addMesh(new THREE.PlaneGeometry(54, 1.3), bandMat, 0, 16.6, Z + k * 3.24, { ry });
      for (const s of [-1, 1]) {
        addMesh(new THREE.PlaneGeometry(9.4, 1.2), bandMat, s * 12.2, 25.4, Z + k * 4.74, { ry });
      }
      // Archway gilded torus trim & glazed white medallion bosses
      addMesh(new THREE.TorusGeometry(4.95, 0.14, 8, 42, PI), pal.gold, 0, 9.2, Z + k * 3.24);
      const bossGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.09, 10);
      for (let i = 0; i <= 16; i++) {
        const a = (PI * i) / 16;
        addMesh(bossGeo, pal.whiteRobe, Math.cos(a) * 5.45, 9.2 + Math.sin(a) * 5.45, Z + k * 3.26, {
          rx: PI / 2,
        });
      }
    }

    // Stepped merlons along Ishtar Gate roofline
    const addMerlons = (cx: number, w: number, y: number, d: number) => {
      const mGeo = new THREE.BoxGeometry(1.0, 1.15, 1.0);
      for (const mz of [Z - d / 2 + 0.55, Z + d / 2 - 0.55]) {
        for (let mx = -w / 2 + 0.6, idx = 0; mx <= w / 2 - 0.5; mx += 1.35, idx++) {
          if (idx % 2 === 0) addMesh(mGeo, merlonBlueMat, cx + mx, y + 0.58, mz);
        }
      }
    };
    addMerlons(0, 54, 19, 6.4);
    for (const s of [-1, 1]) {
      addMerlons(s * 12.2, 9.4, 28, 9.4);
      addMerlons(s * 34, 16, 16, 6.4);
    }

    // Twin Heroic Monumental Lamassu Guardians flanking the Ishtar Gate approach!
    const lamL = createLamassu(pal);
    lamL.position.set(-6.4, 0, -249);
    lamL.rotation.y = PI / 2;
    scene.add(lamL);
    const lamR = createLamassu(pal);
    lamR.position.set(6.4, 0, -249);
    lamR.rotation.y = PI / 2;
    scene.add(lamR);
    boxColliders.push(
      { x: -6.4, z: -249, hx: 1.32, hz: 3.05 },
      { x: 6.4, z: -249, hx: 1.32, hz: 3.05 },
    );
  }

  // =========================================================================
  // ACT III: INNER AVENUE, ETEMENANKI ZIGGURAT & ROYAL PALACE (z: -268 to -446)
  // =========================================================================
  const innerFloorMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.stone, 7, 22),
    bumpMap: cloneRepeat(tx.stoneBump, 7, 22),
    bumpScale: 0.08,
    roughness: 0.75,
    metalness: 0.06,
  });
  addMesh(new THREE.PlaneGeometry(24, 82), innerFloorMat, 0, 0.01, -304, { rx: -PI / 2, target: true });

  // Inner Avenue Monumental Lamassu Colossi
  for (let z = -284; z >= -326; z -= 20) {
    for (const s of [-1, 1]) {
      const lam = createLamassu(pal);
      lam.position.set(s * 8.8, 0, z);
      lam.rotation.y = PI / 2;
      lam.scale.setScalar(0.86);
      scene.add(lam);
    }
  }

  // Babylonian Urban Skyline, Hanging-Gardens Terraces & Date Palms (Surrounding Depth!)
  const palmTrunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 7.5, 7);
  const palmFrondGeo = new THREE.ConeGeometry(0.55, 3.6, 4);
  const palmMat = new THREE.MeshStandardMaterial({ color: 0x2c4b22, roughness: 0.85 });
  const addPalm = (x: number, y: number, z: number, sc = 1) => {
    const pg = new THREE.Group();
    pg.position.set(x, y, z);
    pg.scale.setScalar(sc);
    addMesh(palmTrunkGeo, pal.wood, 0, 3.75, 0, { parent: pg });
    for (let f = 0; f < 7; f++) {
      const a = (f / 7) * TAU;
      addMesh(palmFrondGeo, palmMat, Math.cos(a) * 1.4, 7.5, Math.sin(a) * 1.4, {
        parent: pg,
        rx: Math.sin(a) * 1.1,
        rz: -Math.cos(a) * 1.1,
      });
    }
    scene.add(pg);
  };

  for (let i = 0; i < 28; i++) {
    const s = i % 2 === 0 ? -1 : 1;
    const h = rnd(7, 19);
    const w = rnd(9, 18);
    const d = rnd(9, 18);
    const bx = s * rnd(18, 56);
    const bz = rnd(-420, -268);
    addMesh(new THREE.BoxGeometry(w, h, d), mudWallMat, bx, h / 2, bz);
    if (i % 3 === 0) {
      // Rooftop terrace date palms reminiscent of Babylon's gardens!
      addPalm(bx, h, bz, rnd(0.8, 1.25));
    }
  }

  // ETEMENANKI — The Great 7-Tiered Ziggurat of Babylon (Towering in the West)
  {
    const zx = -76;
    const zz = -312;
    for (let tier = 0; tier < 6; tier++) {
      const w = 52 - tier * 7;
      const th = 7.4;
      addMesh(new THREE.BoxGeometry(w, th, w), mudWallMat, zx, th / 2 + tier * th, zz);
      addMesh(new THREE.BoxGeometry(w + 0.5, 0.35, w + 0.5), pal.gold, zx, (tier + 1) * th, zz);
    }
    // Monumental central ceremonial staircase rising up the Ziggurat face
    addMesh(new THREE.BoxGeometry(6.5, 42, 3.5), pal.limestone, zx + 20, 18, zz, { rz: 0.62 });
    // Blue-glazed Marduk Temple Shrine atop Etemenanki
    const shrineMat = new THREE.MeshStandardMaterial({
      color: 0x1b4db2,
      emissive: 0x0d2b78,
      emissiveIntensity: 0.75,
      roughness: 0.3,
      metalness: 0.25,
    });
    addMesh(new THREE.BoxGeometry(10, 7.5, 10), shrineMat, zx, 48.2, zz);
    addMesh(new THREE.BoxGeometry(10.8, 0.7, 10.8), pal.gold, zx, 52.1, zz);
  }

  // ROYAL PALACE PORTAL ARCH (z = -340)
  addMesh(makeArchGeo(72, 20, 8.2, 8.6, 3.4), mudArchMat, 0, 0, -340, { target: true, shadow: true });
  addMesh(new THREE.TorusGeometry(8.3, 0.18, 8, 36, PI), pal.gold, 0, 8.6, -338.2);

  // ROYAL PALACE COURTYARD & THRONE ROOM (z: -340 to -444)
  const palaceFloorMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.stone, 8, 16),
    bumpMap: cloneRepeat(tx.stoneBump, 8, 16),
    bumpScale: 0.06,
    roughness: 0.58,
    metalness: 0.1,
  });
  addMesh(new THREE.PlaneGeometry(32, 64), palaceFloorMat, 0, 0.01, -372, { rx: -PI / 2, target: true });
  addMesh(new THREE.PlaneGeometry(24, 46), palaceFloorMat, 0, 0.01, -422, { rx: -PI / 2, target: true });

  // Royal Crimson-Gold Ceremonial Carpet leading to Belshazzar's Throne
  const carpetMat = new THREE.MeshStandardMaterial({
    color: 0x6e1420,
    roughness: 0.85,
    metalness: 0.06,
  });
  addMesh(new THREE.PlaneGeometry(5.6, 92), carpetMat, 0, 0.03, -390, { rx: -PI / 2 });
  for (const s of [-1, 1]) {
    addMesh(new THREE.PlaneGeometry(0.26, 92), pal.gold, s * 2.8, 0.035, -390, { rx: -PI / 2 });
  }

  // Nebuchadnezzar's Famous Blue-Glazed Palm-Frieze Throne Room Walls!
  const palaceBlueMat = new THREE.MeshStandardMaterial({
    map: cloneRepeat(tx.palaceFrieze, 4, 1),
    bumpMap: cloneRepeat(tx.brickBump, 12, 3),
    bumpScale: 0.06,
    roughness: 0.34,
    metalness: 0.16,
  });

  for (const s of [-1, 1]) {
    // Courtyard flanking walls
    addMesh(new THREE.BoxGeometry(2.2, 13, 64), mudWallMat, s * 15.8, 6.5, -372, { target: true });
    // Throne room glazed lapis palm walls
    addMesh(new THREE.BoxGeometry(2.2, 15, 44), palaceBlueMat, s * 11.8, 7.5, -422, {
      target: true,
      shadow: true,
    });
    // Transition pillars separating courtyard from throne hall
    addMesh(new THREE.BoxGeometry(5.5, 13, 2.4), mudWallMat, s * 13.5, 6.5, -402, { target: true });
    boxColliders.push({ x: s * 13.5, z: -402, hx: 2.75, hz: 1.25 });

    // Fluted Babylonian/Achaemenid Lotus-Capital Columns (with solid physical colliders!)
    for (const cz of [-352, -366, -380, -394]) {
      addMesh(new THREE.CylinderGeometry(0.95, 1.1, 0.65, 14), pal.limestone, s * 8.6, 0.32, cz, {
        target: true,
      });
      addMesh(new THREE.CylinderGeometry(0.7, 0.86, 10.2, 16), pal.limestone, s * 8.6, 5.4, cz, {
        target: true,
        shadow: true,
      });
      addMesh(new THREE.CylinderGeometry(1.18, 0.72, 0.9, 14), pal.gold, s * 8.6, 10.8, cz);
      addMesh(new THREE.BoxGeometry(2.4, 0.75, 2.4), pal.gold, s * 8.6, 11.45, cz);
      circleColliders.push({ x: s * 8.6, z: cz, r: 1.12 });
    }
  }

  // Back Throne Room Wall with Blue Glazed Frieze + Raised Stepped Royal Dais + Golden Throne
  addMesh(new THREE.BoxGeometry(26, 15.5, 2.4), palaceBlueMat, 0, 7.75, -444, { target: true });
  addMesh(new THREE.BoxGeometry(11.4, 0.55, 6.8), pal.limestone, 0, 0.275, -436.5, { target: true });
  addMesh(new THREE.BoxGeometry(6.6, 1.1, 3.8), pal.limestone, 0, 0.82, -437.8, { target: true });
  addMesh(new THREE.BoxGeometry(11.5, 0.1, 6.9), pal.gold, 0, 0.56, -436.5);
  addMesh(new THREE.BoxGeometry(6.7, 0.1, 3.9), pal.gold, 0, 1.38, -437.8);

  // Sculpted Golden Royal Throne of Babylon
  addMesh(new THREE.BoxGeometry(2.3, 1.2, 1.4), pal.gold, 0, 1.98, -439.6);
  addMesh(new THREE.BoxGeometry(2.4, 3.2, 0.32), pal.gold, 0, 3.4, -440.2);
  addMesh(new THREE.BoxGeometry(1.9, 2.6, 0.36), pal.babylonBlue, 0, 3.4, -440.1);
  for (const s of [-1, 1]) {
    addMesh(new THREE.BoxGeometry(0.28, 1.6, 1.45), pal.gold, s * 1.15, 2.5, -439.6);
    addMesh(new THREE.SphereGeometry(0.22, 10, 8), pal.gold, s * 1.15, 3.35, -438.95);
  }

  // Braziers & Torches illuminating all three Acts
  for (let z = -26; z >= -144; z -= 24) {
    for (const s of [-1, 1]) addBrazier(s * 12.2, 1.5, z);
  }
  for (let z = -160; z >= -256; z -= 16) {
    for (const s of [-1, 1]) addBrazier(s * 6.9, 3.6, z);
  }
  for (let z = -276; z >= -334; z -= 15) {
    for (const s of [-1, 1]) addBrazier(s * 7.2, 2.9, z);
  }
  for (const [bx, bz] of [
    [-11.5, -352],
    [11.5, -352],
    [-11.5, -384],
    [11.5, -384],
    [-8.4, -414],
    [8.4, -414],
    [-8.4, -432],
    [8.4, -432],
    [-4.2, -439],
    [4.2, -439],
  ]) {
    addBrazier(bx, 2.5, bz, true);
    circleColliders.push({ x: bx, z: bz, r: 0.45 });
  }

  // =========================================================================
  // CELESTIAL SKY (Stars, Moon, Dawn Sun Halo, Drifting Golden Dust)
  // =========================================================================
  const skyGroup = new THREE.Group();
  scene.add(skyGroup);

  const starCount = 900;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = rnd(0, TAU);
    const e = rnd(0.06, 1.42);
    const r = 460;
    starPos[i * 3] = Math.cos(a) * Math.cos(e) * r;
    starPos[i * 3 + 1] = Math.sin(e) * r;
    starPos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 1.8,
      sizeAttenuation: false,
      color: 0xeaf0ff,
      fog: false,
      transparent: true,
    }),
  );
  skyGroup.add(stars);

  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tx.glow,
      color: 0xd8e6ff,
      fog: false,
      transparent: true,
    }),
  );
  moon.scale.setScalar(78);
  moon.position.set(-150, 200, -140);
  skyGroup.add(moon);

  const sunSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tx.glow,
      color: 0xffe2a6,
      blending: THREE.AdditiveBlending,
      fog: false,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  sunSprite.scale.setScalar(220);
  sunSprite.position.set(0, 46, 420);
  skyGroup.add(sunSprite);

  // Floating atmospheric desert dust motes
  const dustCount = 420;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPositions[i * 3] = rnd(-16, 16);
    dustPositions[i * 3 + 1] = rnd(0.2, 10);
    dustPositions[i * 3 + 2] = rnd(-16, 16);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.1,
      color: 0xffdea6,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  dustPoints.frustumCulled = false;
  scene.add(dustPoints);

  // =========================================================================
  // BACKGROUND SKIRMISH PAIRS (Red Persian Immortals vs Blue Babylonian Guards)
  // =========================================================================
  const backgroundDuels: BackgroundDuel[] = [];
  for (let z = -34; z > -420; z -= 24) {
    if (z < -252 && z > -274) continue;
    const s = backgroundDuels.length % 2 === 0 ? -1 : 1;
    const x =
      z > -150
        ? s * rnd(9.5, 11.8)
        : z > -262
          ? s * 5.2
          : z > -340
            ? s * 5.8
            : z > -402
              ? s * rnd(9.5, 12.2)
              : s * rnd(6.8, 8.6);
    const persian = createWarrior('persian', pal);
    const babylonian = createWarrior('babylonian', pal);
    scene.add(persian.group, babylonian.group);
    backgroundDuels.push({
      persian,
      babylonian,
      x,
      z,
      phase: rnd(0, TAU),
      fallPeriod: rnd(8, 14),
    });
  }

  // =========================================================================
  // LIBERATION FINALE SET — Achaemenid Splendor, Judean Exiles & Cyrus Cylinder
  // =========================================================================
  const endingGroup = new THREE.Group();
  endingGroup.visible = false;
  scene.add(endingGroup);

  // Achaemenid Crimson-Gold Royal Standards unfurled down the avenue & palace (positioned well clear of walls)
  for (let z = -286; z >= -398; z -= 14) {
    for (const s of [-1, 1]) {
      const st = createRoyalStandard(8.2, pal, tx);
      const xPos = z > -342 ? s * 9.8 : s * 11.4;
      st.group.position.set(xPos, 0, z);
      st.group.rotation.y = s < 0 ? 0 : PI;
      endingGroup.add(st.group);
      flagCloths.push(st.cloth);
    }
  }
  for (const s of [-1, 1]) {
    for (const z of [-414, -432]) {
      const st = createRoyalStandard(9.2, pal, tx);
      st.group.position.set(s * 7.2, 0, z);
      st.group.rotation.y = s < 0 ? 0 : PI;
      endingGroup.add(st.group);
      flagCloths.push(st.cloth);
    }
  }

  const exilePalette = [0x9e8865, 0x6f7e96, 0x8b6756, 0xb89c68, 0x7a8a62, 0xa27888, 0x73638a];
  const crowd: Array<{ human: ArticulatedHuman; phase: number }> = [];
  for (let z = -284; z >= -396; z -= 3.6) {
    for (const s of [-1, 1]) {
      const isPersian = Math.random() < 0.35;
      const h = createWarrior(
        isPersian ? 'persian' : 'exile',
        pal,
        exilePalette[Math.floor(Math.random() * exilePalette.length)],
      );
      if (h.chains) h.chains.visible = false;
      h.group.position.set(
        s * (z > -346 ? rnd(9.5, 11.2) : rnd(10.2, 13.6)),
        0,
        z + rnd(-1, 1),
      );
      h.group.rotation.y = s < 0 ? PI / 2 : -PI / 2;
      endingGroup.add(h.group);
      crowd.push({ human: h, phase: rnd(0, TAU) });
    }
  }

  // 42 Judean Exiles in chains — several carrying the golden sacred Temple vessels & Menorah!
  const exiles: ExileActor[] = [];
  for (let i = 0; i < 42; i++) {
    const startPos = new THREE.Vector3(rnd(-6.2, 6.2), 0, rnd(-392, -370));
    const human = createWarrior(
      'exile',
      pal,
      exilePalette[i % exilePalette.length],
      { withVessel: i % 5 === 0 },
    );
    human.group.position.copy(startPos);
    human.group.rotation.y = PI;
    endingGroup.add(human.group);
    exiles.push({
      human,
      startPos,
      speed: rnd(1.2, 1.75),
      phase: rnd(0, TAU),
      walking: false,
    });
  }

  // 6 Crimson Persian Immortals stepping forward to cut the chains!
  const cutters: ArticulatedHuman[] = [];
  for (let i = 0; i < 6; i++) {
    const h = createWarrior('persian', pal);
    h.group.position.set((i - 2.5) * 2.3, 0, -395);
    endingGroup.add(h.group);
    cutters.push(h);
  }

  // Cyrus the Great standing majestically upon the Royal Dais!
  const cyrus = createCyrusHero(pal);
  cyrus.group.scale.setScalar(1.28);
  cyrus.group.position.set(0, 1.38, -437.4);
  endingGroup.add(cyrus.group);

  // Monumental Revolving 3D Cyrus Cylinder Showcase floating in a golden sunbeam above the dais
  const cylinderShowcase = createCyrusCylinderShowcase(pal);
  cylinderShowcase.position.set(0, 4.9, -434.5);
  cylinderShowcase.visible = false;
  endingGroup.add(cylinderShowcase);

  const sunBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 0.55, 13, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffe096,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  sunBeam.position.set(0.4, 8.2, -436.2);
  endingGroup.add(sunBeam);

  const cyrusLight = new THREE.PointLight(0xffd890, 4.0, 22, 2);
  cyrusLight.position.set(0.6, 4.6, -433);
  endingGroup.add(cyrusLight);

  // Celebratory falling rose-gold & saffron flower petals during the Liberation
  const petalCount = 320;
  const petalPositions = new Float32Array(petalCount * 3);
  for (let i = 0; i < petalCount; i++) {
    petalPositions[i * 3] = rnd(-22, 22);
    petalPositions[i * 3 + 1] = rnd(0, 15);
    petalPositions[i * 3 + 2] = rnd(-22, 22);
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
  const petals = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({
      size: 0.22,
      color: 0xffe2a8,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  petals.frustumCulled = false;
  petals.visible = false;
  scene.add(petals);

  return {
    torches,
    flagCloths,
    surfaceTargets,
    skyGroup,
    stars,
    moon,
    sunSprite,
    dustPoints,
    dustPositions,
    endingGroup,
    cyrus,
    cylinderShowcase,
    sunBeam,
    cyrusLight,
    petals,
    petalPositions,
    exiles,
    crowd,
    cutters,
    backgroundDuels,
    ambientMaterials,
    circleColliders,
    boxColliders,
  };
}
