import * as THREE from 'three';
import {
  createApadanaTabletShowcase,
  createBambooTower,
  createFireBrazier,
  createOilJarCluster,
  createScylaxShip,
  type ApadanaShowcaseRig,
  type BambooTowerRig,
  type FireBrazierRig,
  type OilJarRig,
  type ScylaxShipRig,
} from './indusModels';
import { cloneIndusRepeat, type IndusTextures } from './indusTextures';

export interface CircleCollider {
  x: number;
  z: number;
  r: number;
}

export interface IndusBrazierState {
  id: number;
  x: number;
  z: number;
  rig: FireBrazierRig;
}

export interface IndusOilJarState {
  id: number;
  x: number;
  z: number;
  rig: OilJarRig;
  detonated: boolean;
}

export interface IndusTowerState {
  id: number;
  x: number;
  z: number;
  rig: BambooTowerRig;
  hp: number;
  collapsed: boolean;
  collapseProgress: number;
  fallDirX: number;
  fallDirZ: number;
}

export interface BackgroundArmiesData {
  persianStandards: THREE.Mesh[];
  indianStandards: THREE.Mesh[];
}

export interface IndusLevelData {
  root: THREE.Group;
  colliders: CircleCollider[];
  braziers: IndusBrazierState[];
  oilJars: IndusOilJarState[];
  towers: IndusTowerState[];
  riverMesh: THREE.Mesh;
  streamMeshes: THREE.Mesh[];
  victoryFlagGroup: THREE.Group;
  victoryFlagMesh: THREE.Mesh;
  scylaxFleet: ScylaxShipRig[];
  apadanaShowcase: ApadanaShowcaseRig;
  armies: BackgroundArmiesData;
  getBoundsAtZ: (z: number) => { minX: number; maxX: number };
  getGroundYAt: (z: number) => number;
}

/**
 * Builds ~3,000 grounded GPU-instanced Persian and Indian background soldiers,
 * battle standards, and 18 distant war elephants flanking the Indus Valley & Plains.
 * Every spear and shield is firmly anchored to its soldier's body (zero detached floating blades).
 */
function buildMassedBackgroundArmies(parent: THREE.Group, tex: IndusTextures): BackgroundArmiesData {
  const dummy = new THREE.Object3D();

  // --- 1. PERSIAN IMPERIAL LEGIONS (~1,480 soldiers behind Darius & along the western/eastern flanks) ---
  const persianPositions: Array<[number, number, number]> = [];
  // Rear imperial host marching in deep ranks behind Darius (z = 24..54)
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 30; col++) {
      const x = -44 + col * 3.0 + (Math.random() - 0.5) * 0.6;
      const z = 24 + row * 2.5 + (Math.random() - 0.5) * 0.5;
      persianPositions.push([x, z, Math.PI + (Math.random() - 0.5) * 0.14]);
    }
  }
  // Western Valley & Plains Persian Phalanxes advancing alongside the player (x = -38..-102, z = -110..-268)
  for (let block = 0; block < 6; block++) {
    const bz = -114 - block * 28;
    const bxStart = -38 - (block % 2) * 6;
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 15; col++) {
        const x = bxStart - col * 3.1 + (Math.random() - 0.5) * 0.7;
        const z = bz - row * 2.3 + (Math.random() - 0.5) * 0.6;
        persianPositions.push([x, z, Math.PI + (Math.random() - 0.5) * 0.2]);
      }
    }
  }
  // Far Eastern Bank Persian vanguard contingent across the Indus River (x = 98..154, z = -125..-180)
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 22; col++) {
      const x = 98 + col * 2.7 + (Math.random() - 0.5) * 0.6;
      const z = -126 - row * 3.0 + (Math.random() - 0.5) * 0.5;
      persianPositions.push([x, z, Math.PI + (Math.random() - 0.5) * 0.18]);
    }
  }

  const pCount = persianPositions.length;
  const pBodyGeo = new THREE.CylinderGeometry(0.22, 0.3, 1.48, 6);
  const pBodyMat = new THREE.MeshStandardMaterial({ color: 0x1d3b78, roughness: 0.72 });
  const pBodyInst = new THREE.InstancedMesh(pBodyGeo, pBodyMat, pCount);

  const pHelmGeo = new THREE.CylinderGeometry(0.16, 0.17, 0.34, 6);
  const pHelmMat = new THREE.MeshStandardMaterial({ color: 0xe3b84c, roughness: 0.36, metalness: 0.78 });
  const pHelmInst = new THREE.InstancedMesh(pHelmGeo, pHelmMat, pCount);

  const pShieldGeo = new THREE.BoxGeometry(0.56, 0.92, 0.08);
  const pShieldMat = new THREE.MeshStandardMaterial({ color: 0xa11f22, roughness: 0.66 });
  const pShieldInst = new THREE.InstancedMesh(pShieldGeo, pShieldMat, pCount);

  // Ground-planted vertical spears firmly anchored beside each soldier's right shoulder
  const pSpearGeo = new THREE.CylinderGeometry(0.024, 0.026, 2.55, 4);
  const pSpearMat = new THREE.MeshStandardMaterial({ color: 0x9b7a3c, roughness: 0.55, metalness: 0.45 });
  const pSpearInst = new THREE.InstancedMesh(pSpearGeo, pSpearMat, pCount);

  for (let i = 0; i < pCount; i++) {
    const [x, z, rotY] = persianPositions[i];
    const hScale = 0.94 + (i % 5) * 0.03;
    const sinR = Math.sin(rotY);
    const cosR = Math.cos(rotY);

    dummy.position.set(x, 0.74 * hScale, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, hScale, 1);
    dummy.updateMatrix();
    pBodyInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 1.64 * hScale, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pHelmInst.setMatrixAt(i, dummy.matrix);

    // Shield held squarely in front-left of soldier
    dummy.position.set(x + sinR * 0.24 - cosR * 0.22, 0.92, z + cosR * 0.24 + sinR * 0.22);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    pShieldInst.setMatrixAt(i, dummy.matrix);

    // Spear planted firmly on ground in soldier's right hand (bottom touches y = 0.08)
    dummy.position.set(x + cosR * 0.24, 1.35, z - sinR * 0.24);
    dummy.rotation.set(0.06, rotY, 0);
    dummy.updateMatrix();
    pSpearInst.setMatrixAt(i, dummy.matrix);
  }
  for (const inst of [pBodyInst, pHelmInst, pShieldInst, pSpearInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  // --- 2. INDIAN HINDUSH LEGIONS (~1,540 soldiers facing Persia across valley, plains & temple ridge) ---
  const indianPositions: Array<[number, number, number]> = [];
  // Western Plain Indian Battle Lines clashing head-on against the Persian flank (x = -38..-102, z = -148..-312)
  for (let block = 0; block < 6; block++) {
    const bz = -150 - block * 28;
    const bxStart = -38 - ((block + 1) % 2) * 5;
    for (let row = 0; row < 11; row++) {
      for (let col = 0; col < 16; col++) {
        const x = bxStart - col * 3.0 + (Math.random() - 0.5) * 0.75;
        const z = bz - row * 2.25 + (Math.random() - 0.5) * 0.65;
        indianPositions.push([x, z, (Math.random() - 0.5) * 0.22]);
      }
    }
  }
  // Eastern Riverbank Indian Host (x = 98..156, z = -190..-325)
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 22; col++) {
      const x = 98 + col * 2.7 + (Math.random() - 0.5) * 0.7;
      const z = -192 - row * 5.2 + (Math.random() - 0.5) * 0.7;
      indianPositions.push([x, z, (Math.random() - 0.5) * 0.25]);
    }
  }
  // Northern Temple Ridge Indian Reserves behind the sanctum (z = -364..-396)
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 26; col++) {
      const x = -42 + col * 3.3 + (Math.random() - 0.5) * 0.5;
      const z = -366 - row * 3.4 + (Math.random() - 0.5) * 0.5;
      indianPositions.push([x, z, (Math.random() - 0.5) * 0.18]);
    }
  }

  const iCount = indianPositions.length;
  const iDhotiGeo = new THREE.CylinderGeometry(0.22, 0.29, 0.96, 6);
  const iDhotiMat = new THREE.MeshStandardMaterial({ color: 0xf0eadb, roughness: 0.86 });
  const iDhotiInst = new THREE.InstancedMesh(iDhotiGeo, iDhotiMat, iCount);

  const iChestGeo = new THREE.CylinderGeometry(0.23, 0.21, 0.64, 6);
  const iChestMat = new THREE.MeshStandardMaterial({ color: 0x7c4d2e, roughness: 0.75 });
  const iChestInst = new THREE.InstancedMesh(iChestGeo, iChestMat, iCount);

  const iTurbanGeo = new THREE.SphereGeometry(0.2, 6, 5);
  const iTurbanMat = new THREE.MeshStandardMaterial({ color: 0xf5efe0, roughness: 0.8 });
  const iTurbanInst = new THREE.InstancedMesh(iTurbanGeo, iTurbanMat, iCount);

  const iShieldGeo = new THREE.BoxGeometry(0.58, 1.24, 0.07);
  const iShieldMat = new THREE.MeshStandardMaterial({ map: tex.wickerShield, roughness: 0.84 });
  const iShieldInst = new THREE.InstancedMesh(iShieldGeo, iShieldMat, iCount);

  const iSpearGeo = new THREE.CylinderGeometry(0.024, 0.025, 2.55, 4);
  const iSpearMat = new THREE.MeshStandardMaterial({ color: 0x8a7942, roughness: 0.76 });
  const iSpearInst = new THREE.InstancedMesh(iSpearGeo, iSpearMat, iCount);

  for (let i = 0; i < iCount; i++) {
    const [x, z, rotY] = indianPositions[i];
    const hScale = 0.95 + (i % 4) * 0.03;
    const sinR = Math.sin(rotY);
    const cosR = Math.cos(rotY);

    dummy.position.set(x, 0.48 * hScale, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, hScale, 1);
    dummy.updateMatrix();
    iDhotiInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 1.24 * hScale, z);
    dummy.updateMatrix();
    iChestInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 1.7 * hScale, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    iTurbanInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + sinR * 0.24 - cosR * 0.24, 0.94, z + cosR * 0.24 + sinR * 0.24);
    dummy.rotation.set(0, rotY, 0);
    dummy.updateMatrix();
    iShieldInst.setMatrixAt(i, dummy.matrix);

    // Bamboo spear firmly planted beside soldier's hand (bottom touches y = 0.08)
    dummy.position.set(x + cosR * 0.25, 1.35, z - sinR * 0.25);
    dummy.rotation.set(-0.06, rotY, 0);
    dummy.updateMatrix();
    iSpearInst.setMatrixAt(i, dummy.matrix);
  }
  for (const inst of [iDhotiInst, iChestInst, iTurbanInst, iShieldInst, iSpearInst]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  // --- 3. DISTANT BACKGROUND WAR ELEPHANTS (18 colossal silhouettes flanking the Indian massed legions) ---
  const bgElephantCoords: Array<[number, number, number]> = [
    [-46, -158, 0.14],
    [-62, -172, 0.05],
    [-76, -190, 0.12],
    [-48, -206, 0.18],
    [-66, -226, -0.05],
    [-84, -242, 0.12],
    [-50, -258, 0.1],
    [-70, -280, 0.16],
    [-54, -304, 0.08],
    [-74, -326, 0.12],
    [106, -196, -0.2],
    [120, -218, -0.14],
    [110, -242, -0.18],
    [124, -268, -0.12],
    [112, -296, -0.22],
    [122, -322, -0.16],
    [-28, -372, 0.0],
    [28, -372, 0.0],
  ];
  const eCount = bgElephantCoords.length;
  const bgElBody = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1.55, 10, 8),
    new THREE.MeshStandardMaterial({ map: tex.elephantHide, color: 0x67696d, roughness: 0.9 }),
    eCount,
  );
  const bgElHowdah = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.1, 1.35, 2.5),
    new THREE.MeshStandardMaterial({ map: tex.caparison, roughness: 0.72 }),
    eCount,
  );
  const bgElLegs = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(1.15, 1.25, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x54565a, roughness: 0.92 }),
    eCount,
  );
  for (let i = 0; i < eCount; i++) {
    const [ex, ez, erot] = bgElephantCoords[i];
    dummy.position.set(ex, 2.5, ez);
    dummy.rotation.set(0, erot, 0);
    dummy.scale.set(0.95, 0.95, 1.5);
    dummy.updateMatrix();
    bgElBody.setMatrixAt(i, dummy.matrix);

    dummy.position.set(ex, 4.1, ez);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bgElHowdah.setMatrixAt(i, dummy.matrix);

    dummy.position.set(ex, 1.1, ez);
    dummy.scale.set(0.9, 1, 1.35);
    dummy.updateMatrix();
    bgElLegs.setMatrixAt(i, dummy.matrix);
  }
  for (const inst of [bgElBody, bgElHowdah, bgElLegs]) {
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    parent.add(inst);
  }

  // --- 4. FLUTTERING BATTLE STANDARDS (Derafsh Shahbaz vs Indian Saffron Pennants) ---
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x4b2f16, roughness: 0.8 });
  const persianFlagMat = new THREE.MeshStandardMaterial({ map: tex.flag, roughness: 0.58, side: THREE.DoubleSide });
  const indianFlagMat = new THREE.MeshStandardMaterial({ color: 0xe87b1e, roughness: 0.65, side: THREE.DoubleSide });

  const persianStandards: THREE.Mesh[] = [];
  const indianStandards: THREE.Mesh[] = [];

  const persianBannerLocs: Array<[number, number]> = [
    [-18, 28], [0, 32], [18, 28],
    [-44, -122], [-58, -152], [-46, -182], [-62, -214], [-48, -246],
    [104, -134], [118, -148],
  ];
  for (const [bx, bz] of persianBannerLocs) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 6.2, 6), poleMat);
    p.position.set(bx, 3.1, bz);
    parent.add(p);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), persianFlagMat);
    f.position.set(bx + 1.05, 5.1, bz);
    parent.add(f);
    persianStandards.push(f);
  }

  const indianBannerLocs: Array<[number, number]> = [
    [-46, -162], [-64, -196], [-48, -230], [-66, -264], [-54, -298],
    [106, -206], [122, -246], [110, -286],
    [-24, -370], [24, -370],
  ];
  for (const [bx, bz] of indianBannerLocs) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 6.4, 6), poleMat);
    p.position.set(bx, 3.2, bz);
    parent.add(p);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.25), indianFlagMat);
    f.position.set(bx + 1.3, 5.5, bz);
    parent.add(f);
    indianStandards.push(f);
  }

  return {
    persianStandards,
    indianStandards,
  };
}

export function updateBackgroundArmies(armies: BackgroundArmiesData, elapsed: number): void {
  // Wave imperial & Indian battle standards cleanly in the Indus valley breeze
  armies.persianStandards.forEach((flag, idx) => {
    flag.rotation.y = Math.sin(elapsed * 3.1 + idx * 1.1) * 0.28;
  });
  armies.indianStandards.forEach((flag, idx) => {
    flag.rotation.y = Math.cos(elapsed * 3.4 + idx * 0.9) * 0.32;
  });
}

/**
 * Builds the expanded continuous 4-Stage Indus Valley / Hindush 518 BC Battlefield (380m):
 * Stage I  (z = +26..-96)  : Gandhara Narrow Jungle Gorge, Cliff Walls, Timber Ravine Bridges & Ambush Towers
 * Stage II (z = -96..-180) : Indus Riverbank Valley, Shallow Ford Crossing & Palisade Defenses
 * Stage III(z = -180..-282): Great Plains of Hindush, Massed Flanking Legions & Main War Elephant Line
 * Stage IV (z = -282..-358): Carved Sandstone Temple Fortress & Raja of Hindush Sanctum
 */
export function buildIndusLevel(tex: IndusTextures): IndusLevelData {
  const root = new THREE.Group();
  const colliders: CircleCollider[] = [];
  const braziers: IndusBrazierState[] = [];
  const oilJars: IndusOilJarState[] = [];
  const towers: IndusTowerState[] = [];
  const streamMeshes: THREE.Mesh[] = [];

  // =========================================================================
  // 1. NON-OVERLAPPING LAYERED GROUND, INDUS RIVER & MOUNTAINS (Zero Z-Fight)
  // =========================================================================
  const baseGrass = new THREE.Mesh(
    new THREE.PlaneGeometry(460, 560),
    new THREE.MeshStandardMaterial({
      map: cloneIndusRepeat(tex.grass, 46, 56),
      roughness: 0.94,
    }),
  );
  baseGrass.rotation.x = -Math.PI / 2;
  baseGrass.position.set(-10, -0.1, -180);
  baseGrass.receiveShadow = true;
  root.add(baseGrass);

  const earthMat1 = new THREE.MeshStandardMaterial({
    map: cloneIndusRepeat(tex.earth, 5, 20),
    bumpMap: cloneIndusRepeat(tex.earthBump, 5, 20),
    bumpScale: 0.08,
    roughness: 0.92,
  });

  // Stage I: Gandhara Narrow Jungle Gorge Road (z = +26 to -96, length 122m)
  const stage1Road = new THREE.Mesh(new THREE.PlaneGeometry(30, 122), earthMat1);
  stage1Road.rotation.x = -Math.PI / 2;
  stage1Road.position.set(0, 0.0, -35);
  stage1Road.receiveShadow = true;
  root.add(stage1Road);

  // Stage II: Indus Riverbank Valley Corridor (z = -96 to -180, length 84m)
  const stage2Valley = new THREE.Mesh(
    new THREE.PlaneGeometry(48, 84),
    new THREE.MeshStandardMaterial({
      map: cloneIndusRepeat(tex.earth, 8, 14),
      bumpMap: cloneIndusRepeat(tex.earthBump, 8, 14),
      bumpScale: 0.08,
      roughness: 0.9,
      color: 0xd9cdb2,
    }),
  );
  stage2Valley.rotation.x = -Math.PI / 2;
  stage2Valley.position.set(0, 0.0, -138);
  stage2Valley.receiveShadow = true;
  root.add(stage2Valley);

  // Stage III: Great Plains of Hindush (z = -180 to -282, length 102m)
  const stage3Plain = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 102),
    new THREE.MeshStandardMaterial({
      map: cloneIndusRepeat(tex.earth, 11, 18),
      bumpMap: cloneIndusRepeat(tex.earthBump, 11, 18),
      bumpScale: 0.08,
      roughness: 0.92,
    }),
  );
  stage3Plain.rotation.x = -Math.PI / 2;
  stage3Plain.position.set(0, 0.0, -231);
  stage3Plain.receiveShadow = true;
  root.add(stage3Plain);

  // Stage IV: Carved Sandstone Temple Courtyard (z = -282 to -358, top surface at y = +0.04)
  const templeFloor = new THREE.Mesh(
    new THREE.BoxGeometry(54, 0.12, 76),
    new THREE.MeshStandardMaterial({
      map: cloneIndusRepeat(tex.sandstone, 12, 16),
      bumpMap: cloneIndusRepeat(tex.sandstoneBump, 12, 16),
      bumpScale: 0.06,
      roughness: 0.85,
    }),
  );
  templeFloor.position.set(0, -0.02, -320);
  templeFloor.receiveShadow = true;
  root.add(templeFloor);

  // Mighty Indus River running along the Eastern Flank (x = 39..95), y = -0.02
  const riverTex = cloneIndusRepeat(tex.riverWater, 5, 32);
  const riverMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(56, 540),
    new THREE.MeshStandardMaterial({
      map: riverTex,
      roughness: 0.22,
      metalness: 0.35,
      color: 0x3b9aa3,
    }),
  );
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.set(66, -0.02, -180);
  root.add(riverMesh);

  const bankMat = new THREE.MeshStandardMaterial({ color: 0xb08d58, roughness: 0.92 });
  const westBank = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.24, 540), bankMat);
  westBank.position.set(37.5, -0.04, -180);
  root.add(westBank);
  const eastBank = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.24, 540), bankMat);
  eastBank.position.set(94.5, -0.04, -180);
  root.add(eastBank);

  // =========================================================================
  // 2. STAGE I — GANDHARA JUNGLE GORGE CLIFFS, RAVINE BRIDGES & CANOPY
  // =========================================================================
  const cliffMat = new THREE.MeshStandardMaterial({
    map: cloneIndusRepeat(tex.sandstone, 4, 2),
    color: 0x6f5e4b,
    roughness: 0.94,
  });
  const mossCliffMat = new THREE.MeshStandardMaterial({
    map: cloneIndusRepeat(tex.grass, 3, 2),
    color: 0x456338,
    roughness: 0.92,
  });
  const bridgeWoodMat = new THREE.MeshStandardMaterial({ map: tex.bamboo, color: 0x7b532c, roughness: 0.86 });
  const postWoodMat = new THREE.MeshStandardMaterial({ color: 0x563518, roughness: 0.88 });

  // Layered Gandhara Canyon Cliff Walls hugging both flanks of Stage I (z = +18 to -94)
  for (let i = 0; i < 11; i++) {
    const cz = 14 - i * 10.5;
    // Narrow the gorge dramatically in the middle ambush section (z = -24 to -78)
    const pinch = i >= 3 && i <= 8 ? 3.2 : 0;
    for (const side of [-1, 1]) {
      const h = 9.5 + ((i * 3 + (side > 0 ? 2 : 0)) % 5) * 2.1;
      const w = 11 + (i % 3) * 2.4;
      const cx = side * (20.5 - pinch + (i % 2) * 1.4);
      const cliff = new THREE.Mesh(new THREE.BoxGeometry(w, h, 11.8), cliffMat);
      cliff.position.set(cx, h * 0.5 - 0.1, cz);
      cliff.rotation.y = (i % 3 - 1) * 0.08;
      cliff.receiveShadow = true;
      root.add(cliff);

      // Mossy jungle top cap on cliff edge
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.1, 12.0), mossCliffMat);
      cap.position.set(cx, h + 0.35, cz);
      root.add(cap);
    }
  }

  // Two Mountain Jungle Ravine Streams & Timber Bridges inside the Gandhara Gorge (z = -34 and z = -72)
  const buildRavineBridge = (bz: number) => {
    const streamTex = cloneIndusRepeat(tex.riverWater, 4, 1);
    const stream = new THREE.Mesh(
      new THREE.PlaneGeometry(32, 6.4),
      new THREE.MeshStandardMaterial({
        map: streamTex,
        roughness: 0.24,
        metalness: 0.3,
        color: 0x3b9aa3,
      }),
    );
    stream.rotation.x = -Math.PI / 2;
    stream.position.set(0, 0.018, bz);
    root.add(stream);
    streamMeshes.push(stream);

    // Timber plank bridge deck elevated cleanly above stream at y = +0.16 (top at +0.26)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.2, 7.6), bridgeWoodMat);
    deck.position.set(0, 0.16, bz);
    deck.receiveShadow = true;
    root.add(deck);

    // Gentle approach ramps at south & north ends of bridge
    const rampS = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.14, 2.2), bridgeWoodMat);
    rampS.position.set(0, 0.07, bz + 4.4);
    rampS.rotation.x = 0.08;
    root.add(rampS);
    const rampN = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.14, 2.2), bridgeWoodMat);
    rampN.position.set(0, 0.07, bz - 4.4);
    rampN.rotation.x = -0.08;
    root.add(rampN);

    // Timber bridge side rails & posts
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 8.2), postWoodMat);
      rail.position.set(side * 5.4, 1.05, bz);
      root.add(rail);
      for (const pz of [-3.4, 0, 3.4]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.25, 6), postWoodMat);
        post.position.set(side * 5.4, 0.65, bz + pz);
        root.add(post);
      }
    }
  };
  buildRavineBridge(-34);
  buildRavineBridge(-72);

  // =========================================================================
  // 3. STAGE II — INDUS VALLEY SHALLOW RIVER FORD & TIMBER PALISADES
  // =========================================================================
  const fordTex = cloneIndusRepeat(tex.riverWater, 6, 3);
  const fordMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(52, 22),
    new THREE.MeshStandardMaterial({
      map: fordTex,
      roughness: 0.26,
      metalness: 0.28,
      color: 0x4ca6ad,
      transparent: true,
      opacity: 0.78,
    }),
  );
  fordMesh.rotation.x = -Math.PI / 2;
  fordMesh.position.set(6, 0.02, -134); // spans z = -123 to -145 (Indus tributary shallow crossing!)
  root.add(fordMesh);
  streamMeshes.push(fordMesh);

  // Sandy gravel ford stepping bars & defensive timber palisade walls on the north bank (z = -152)
  for (const sx of [-9, 4, 15]) {
    const sandbar = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.2, 0.14, 8), bankMat);
    sandbar.position.set(sx, 0.02, -134 + (sx % 3));
    root.add(sandbar);
  }
  const addPalisade = (x: number, z: number, width: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const numStakes = Math.max(4, Math.floor(width / 0.65));
    for (let i = 0; i < numStakes; i++) {
      const ox = -width * 0.5 + (i + 0.5) * (width / numStakes);
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.2 + (i % 2) * 0.25, 6), postWoodMat);
      stake.position.set(ox, 1.1, 0);
      stake.rotation.x = 0.18; // angled spikes facing south toward Persians
      g.add(stake);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.22, 0.22), bridgeWoodMat);
    bar.position.set(0, 1.0, 0.08);
    g.add(bar);
    root.add(g);
    colliders.push({ x, z, r: width * 0.42 });
  };
  // Ambush barricades in Gorge + Ford Bank Stockades
  addPalisade(-7.2, -16, 4.4);
  addPalisade(7.4, -50, 4.4);
  addPalisade(-11.5, -118, 6.2);
  addPalisade(11.5, -118, 6.2);
  addPalisade(-13.5, -152, 6.8);
  addPalisade(13.5, -152, 6.8);

  // =========================================================================
  // 4. JUNGLE CANOPY TREES, PALMS, BOULDERS & HIMALAYAN HORIZON PEAKS
  // =========================================================================
  const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x4b5c58, roughness: 0.95 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xd9e1e6, roughness: 0.88 });
  const peaks: Array<[number, number, number, number]> = [
    [-135, -405, 62, 48],
    [-68, -420, 74, 58],
    [0, -430, 82, 66],
    [76, -420, 72, 56],
    [146, -405, 64, 48],
    [-148, -285, 56, 36],
    [-148, -145, 52, 34],
    [162, -245, 58, 38],
  ];
  for (const [px, pz, rad, h] of peaks) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), ridgeMat);
    m.position.set(px, h * 0.45, pz);
    root.add(m);
    if (h >= 46) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.34, h * 0.32, 7), snowMat);
      cap.position.set(px, h * 0.78, pz);
      root.add(cap);
    }
  }

  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x593a20, roughness: 0.9 });
  const foliageMat1 = new THREE.MeshStandardMaterial({ color: 0x285120, roughness: 0.86 });
  const foliageMat2 = new THREE.MeshStandardMaterial({ color: 0x3a6d2b, roughness: 0.84 });
  const rockMat = new THREE.MeshStandardMaterial({ map: tex.sandstone, color: 0x826b52, roughness: 0.92 });

  const addTree = (x: number, yBase: number, z: number, scale: number, isPalm: boolean) => {
    const g = new THREE.Group();
    g.position.set(x, yBase, z);
    if (isPalm) {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.32 * scale, 6.4 * scale, 7), trunkMat);
      trunk.position.y = 3.2 * scale;
      trunk.rotation.z = (Math.random() - 0.5) * 0.14;
      g.add(trunk);
      for (let f = 0; f < 6; f++) {
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.8 * scale, 3.2 * scale, 4), foliageMat2);
        frond.position.set(0, 6.2 * scale, 0);
        frond.rotation.z = 1.05;
        frond.rotation.y = (f * Math.PI * 2) / 6;
        g.add(frond);
      }
    } else {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.48 * scale, 4.4 * scale, 7), trunkMat);
      trunk.position.y = 2.2 * scale;
      g.add(trunk);
      const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.5 * scale, 1), foliageMat1);
      canopy1.position.y = 5.0 * scale;
      canopy1.scale.set(1.25, 0.85, 1.25);
      g.add(canopy1);
      const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8 * scale, 1), foliageMat2);
      canopy2.position.set(1.1 * scale, 4.4 * scale, 0.7 * scale);
      g.add(canopy2);
    }
    root.add(g);
  };

  // Dense lush jungle trees along the Gandhara Gorge rim & floor edges (z = +20 to -94)
  for (let i = 0; i < 20; i++) {
    const tz = 18 - i * 5.8;
    const pinch = i >= 5 && i <= 14 ? 2.6 : 0;
    addTree(-14.2 + pinch * 0.3 - (i % 2) * 1.6, 0, tz, 0.95 + (i % 3) * 0.18, i % 3 === 0);
    addTree(14.2 - pinch * 0.3 + (i % 2) * 1.6, 0, tz, 0.95 + ((i + 1) % 3) * 0.18, i % 2 === 0);
    // Trees perched atop the gorge cliffs creating an overhanging jungle canopy silhouette!
    if (i % 2 === 0) {
      addTree(-18.5 + pinch, 9.4, tz, 1.15, false);
      addTree(18.5 - pinch, 9.4, tz, 1.15, i % 4 === 0);
    }
  }
  // Palms & river groves lining the Indus Valley & Plains riverbank (z = -98 to -340)
  for (let i = 0; i < 22; i++) {
    addTree(33.5 + (i % 2) * 2.2, 0, -100 - i * 11, 1.0 + (i % 3) * 0.16, true);
  }
  // Western trees framing the Indus Valley exit
  for (let i = 0; i < 8; i++) {
    addTree(-26.5 - (i % 3) * 2.5, 0, -102 - i * 10, 1.05, i % 2 === 0);
  }

  // Sculpted Sandstone Boulders providing natural cover in the Gorge & Valley
  const boulders: Array<[number, number, number]> = [
    [-10.5, -8, 2.0],
    [10.2, -20, 2.2],
    [-9.5, -46, 2.1],
    [9.8, -62, 2.0],
    [-11.0, -86, 2.3],
    [12.0, -108, 2.4],
    [-14.5, -132, 2.2],
    [14.5, -172, 2.3],
  ];
  for (const [bx, bz, br] of boulders) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(br, 1), rockMat);
    rock.position.set(bx, br * 0.52, bz);
    rock.scale.set(1.2, 0.76, 1.0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    root.add(rock);
    colliders.push({ x: bx, z: bz, r: br * 0.92 });
  }

  // =========================================================================
  // 5. STAGE IV — HINDUSH CARVED SANDSTONE TEMPLE GATE, COURTYARD & SANCTUM
  // =========================================================================
  const stoneMat = new THREE.MeshStandardMaterial({
    map: cloneIndusRepeat(tex.sandstone, 3, 2),
    bumpMap: cloneIndusRepeat(tex.sandstoneBump, 3, 2),
    bumpScale: 0.06,
    roughness: 0.84,
  });
  const reliefMat = new THREE.MeshStandardMaterial({
    map: cloneIndusRepeat(tex.templeRelief, 2, 1),
    roughness: 0.76,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6bc4e,
    roughness: 0.3,
    metalness: 0.84,
  });

  const gateZ = -282;
  for (const side of [-1, 1]) {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(9.5, 11.2, 5.2), stoneMat);
    pylon.position.set(side * 12.8, 5.6, gateZ);
    pylon.castShadow = true;
    pylon.receiveShadow = true;
    root.add(pylon);
    colliders.push({ x: side * 12.8, z: gateZ, r: 4.9 });

    const wing = new THREE.Mesh(new THREE.BoxGeometry(10.5, 6.6, 3.6), stoneMat);
    wing.position.set(side * 22.5, 3.3, gateZ);
    root.add(wing);

    const frieze = new THREE.Mesh(new THREE.BoxGeometry(9.7, 1.8, 5.4), reliefMat);
    frieze.position.set(side * 12.8, 8.6, gateZ);
    root.add(frieze);

    const crown = new THREE.Mesh(new THREE.ConeGeometry(4.2, 4.4, 4), stoneMat);
    crown.rotation.y = Math.PI / 4;
    crown.position.set(side * 12.8, 13.4, gateZ);
    root.add(crown);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(18.5, 2.2, 3.8), reliefMat);
  lintel.position.set(0, 10.6, gateZ);
  lintel.castShadow = true;
  root.add(lintel);
  const lintelCrest = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.9, 4.2), stoneMat);
  lintelCrest.position.set(0, 12.1, gateZ);
  root.add(lintelCrest);

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 5.8, 74), stoneMat);
    sideWall.position.set(side * 26.8, 2.9, -320);
    sideWall.receiveShadow = true;
    root.add(sideWall);

    for (let i = 0; i < 6; i++) {
      const pz = -292 - i * 11;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 6.2, 10), stoneMat);
      col.position.set(side * 22.4, 3.1, pz);
      col.castShadow = true;
      root.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 2.1), reliefMat);
      cap.position.set(side * 22.4, 6.4, pz);
      root.add(cap);
      colliders.push({ x: side * 22.4, z: pz, r: 1.0 });
    }
  }

  const sanctumBackWall = new THREE.Mesh(new THREE.BoxGeometry(56, 7.6, 3.2), stoneMat);
  sanctumBackWall.position.set(0, 3.8, -357);
  root.add(sanctumBackWall);

  const daisStep1 = new THREE.Mesh(new THREE.BoxGeometry(24, 0.8, 10), stoneMat);
  daisStep1.position.set(0, 0.44, -350);
  root.add(daisStep1);

  const daisStep2 = new THREE.Mesh(new THREE.BoxGeometry(16, 0.9, 6.5), stoneMat);
  daisStep2.position.set(0, 1.25, -351.5);
  root.add(daisStep2);

  const shikhara1 = new THREE.Mesh(new THREE.BoxGeometry(12, 7.5, 8.5), stoneMat);
  shikhara1.position.set(0, 5.4, -356);
  root.add(shikhara1);
  const shikhara2 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 5.5, 6.8), reliefMat);
  shikhara2.position.set(0, 11.4, -356);
  root.add(shikhara2);
  const shikhara3 = new THREE.Mesh(new THREE.ConeGeometry(5.8, 6.8, 4), stoneMat);
  shikhara3.rotation.y = Math.PI / 4;
  shikhara3.position.set(0, 17.4, -356);
  root.add(shikhara3);
  const kalasha = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), goldMat);
  kalasha.position.set(0, 21.1, -356);
  root.add(kalasha);

  // =========================================================================
  // 6. INTERACTIVE FIRE BRAZIERS, EXPLOSIVE OIL JARS & 7 BAMBOO ARCHER TOWERS
  // =========================================================================
  const brazierCoords: Array<[number, number]> = [
    [-5.8, 0],       // Stage I Gorge entrance
    [6.2, -46],      // Stage I Mid Gorge
    [-6.0, -90],     // Stage I Exit / Gorge mouth
    [10.5, -120],    // Stage II Indus River Ford south bank
    [-11.5, -162],   // Stage II North bank
    [-12.5, -196],   // Stage III Great Plains south
    [13.5, -234],    // Stage III Great Plains center
    [-11.5, -268],   // Stage III Pre-gate
    [-15.5, -300],   // Stage IV Temple SW
    [15.5, -300],    // Stage IV Temple SE
    [-15.5, -334],   // Stage IV Temple NW
    [15.5, -334],    // Stage IV Temple NE
  ];
  brazierCoords.forEach(([bx, bz], idx) => {
    const rig = createFireBrazier(tex);
    rig.root.position.set(bx, bz < -282 ? 0.04 : 0, bz);
    root.add(rig.root);
    braziers.push({ id: idx, x: bx, z: bz, rig });
    colliders.push({ x: bx, z: bz, r: 0.72 });
  });

  const oilJarCoords: Array<[number, number]> = [
    // Stage I Gorge
    [4.2, -22],
    [-4.5, -56],
    [4.0, -82],
    // Stage II Indus Valley & Ford
    [-6.0, -116],
    [6.5, -148],
    [-2.0, -166],
    // Stage III Great Plains Elephant Lanes
    [-8.5, -206],
    [8.5, -216],
    [0.0, -238],
    [-10.5, -258],
    [10.0, -262],
    // Stage IV Temple Courtyard Boss Traps
    [-9.0, -308],
    [9.0, -308],
    [-9.5, -328],
    [9.5, -328],
    [0.0, -320],
  ];
  oilJarCoords.forEach(([ox, oz], idx) => {
    const rig = createOilJarCluster(tex);
    rig.root.position.set(ox, oz < -282 ? 0.04 : 0, oz);
    root.add(rig.root);
    oilJars.push({ id: idx, x: ox, z: oz, rig, detonated: false });
  });

  const towerCoords: Array<[number, number, number, number]> = [
    [-8.8, -24, 1, 0.2],     // Stage I Gorge tower 1
    [8.8, -54, -1, 0.2],     // Stage I Gorge tower 2
    [-8.8, -84, 1, 0.2],     // Stage I Gorge tower 3
    [-16.5, -138, 1, 0.1],   // Stage II Indus Ford left tower
    [16.5, -160, -1, 0.1],   // Stage II Indus Ford right tower
    [-22.0, -218, 1, 0.1],   // Stage III Great Plains left tower
    [22.0, -252, -1, 0.1],   // Stage III Great Plains right tower
  ];
  towerCoords.forEach(([tx, tz, fx, fz], idx) => {
    const rig = createBambooTower(tex);
    rig.root.position.set(tx, 0, tz);
    root.add(rig.root);
    towers.push({
      id: idx,
      x: tx,
      z: tz,
      rig,
      hp: 60,
      collapsed: false,
      collapseProgress: 0,
      fallDirX: fx,
      fallDirZ: fz,
    });
    colliders.push({ x: tx, z: tz, r: 1.9 });
  });

  // =========================================================================
  // 7. MASSED GROUNDED BACKGROUND ARMIES (~3,000 SOLDIERS + 18 BG ELEPHANTS)
  // =========================================================================
  const armies = buildMassedBackgroundArmies(root, tex);

  // =========================================================================
  // 8. ENDING CINEMATIC SETPIECES: VICTORY FLAG, SCYLAX FLEET & APADANA TABLET
  // =========================================================================
  const victoryFlagGroup = new THREE.Group();
  victoryFlagGroup.position.set(0, 1.7, -350.5);
  victoryFlagGroup.visible = false;
  const vPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8.2, 8), goldMat);
  vPole.position.y = 4.1;
  victoryFlagGroup.add(vPole);
  const vFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldMat);
  vFinial.position.y = 8.4;
  victoryFlagGroup.add(vFinial);
  const victoryFlagMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 3.2),
    new THREE.MeshStandardMaterial({ map: tex.flag, roughness: 0.45, side: THREE.DoubleSide }),
  );
  victoryFlagMesh.position.set(1.65, 2.2, 0);
  victoryFlagGroup.add(victoryFlagMesh);
  root.add(victoryFlagGroup);

  const scylaxFleet: ScylaxShipRig[] = [];
  const fleetLocs: Array<[number, number]> = [
    [56, -328],
    [70, -352],
    [62, -376],
  ];
  for (const [sx, sz] of fleetLocs) {
    const ship = createScylaxShip(tex);
    ship.root.position.set(sx, 0.0, sz);
    ship.root.rotation.y = 0;
    root.add(ship.root);
    scylaxFleet.push(ship);
  }

  const apadanaShowcase = createApadanaTabletShowcase(tex);
  apadanaShowcase.root.position.set(0, 80, 0);
  apadanaShowcase.root.visible = false;
  root.add(apadanaShowcase.root);

  const getBoundsAtZ = (z: number): { minX: number; maxX: number } => {
    // Stage I: Gandhara Gorge (pinches narrower inside ambush canyon & timber bridges!)
    if (z > -96) {
      if ((z < -29 && z > -39) || (z < -67 && z > -77)) {
        return { minX: -5.1, maxX: 5.1 }; // Ravine timber bridges
      }
      if (z < -20 && z > -80) {
        return { minX: -11.5, maxX: 11.5 }; // Narrow jungle gorge canyon
      }
      return { minX: -13.5, maxX: 13.5 };
    }
    // Stage II: Indus Riverbank Valley & Shallow Ford
    if (z > -180) {
      return { minX: -21.5, maxX: 21.5 };
    }
    // Stage III: Great Plains of Hindush
    if (z > -280) {
      return { minX: -29.0, maxX: 29.0 };
    }
    // Torana Temple Gatehouse portal
    if (z > -285) {
      return { minX: -7.2, maxX: 7.2 };
    }
    // Stage IV: Temple Courtyard
    return { minX: -23.5, maxX: 23.5 };
  };

  const getGroundYAt = (z: number): number => {
    if ((z < -29.5 && z > -38.5) || (z < -67.5 && z > -76.5)) {
      return 0.26; // Timber bridge deck elevation
    }
    if (z < -282) return 0.04; // Temple sandstone flags
    return 0;
  };

  return {
    root,
    colliders,
    braziers,
    oilJars,
    towers,
    riverMesh,
    streamMeshes,
    victoryFlagGroup,
    victoryFlagMesh,
    scylaxFleet,
    apadanaShowcase,
    armies,
    getBoundsAtZ,
    getGroundYAt,
  };
}
