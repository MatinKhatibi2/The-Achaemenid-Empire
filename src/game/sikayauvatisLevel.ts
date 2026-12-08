import * as THREE from 'three';
import {
  createDariusHero,
  createDoubleBullColumn,
  createPersianStandard,
  createTombOfCyrus,
  createUsurperBanner,
  type SikayauvatisPalette,
} from './sikayauvatisModels';
import type { SikayauvatisTextures } from './sikayauvatisTextures';

export interface FortressTorch {
  id: number;
  pos: THREE.Vector3;
  lit: boolean;
  lightLevel: number;
  flame: THREE.Mesh;
  glow: THREE.Sprite;
  phase: number;
  distSq: number;
}

export interface FortressObstacle {
  x: number;
  z: number;
  r: number;
}

export interface SikayauvatisWorld {
  torches: FortressTorch[];
  obstacles: FortressObstacle[];
  solidBoxes: THREE.Box3[];
  usurperBanners: Array<{ root: THREE.Group; cloth: THREE.Mesh; baseY: number }>;
  victoryStandards: Array<{ root: THREE.Group; cloth: THREE.Mesh }>;
  behistunStandards: Array<{ root: THREE.Group; cloth: THREE.Mesh }>;
  dariusFinale: THREE.Group;
  starField: THREE.Points;
  moon: THREE.Mesh;
  disposables: Array<{ dispose: () => void }>;
}

/**
 * Smooth continuous horizontal playable boundary across Sikayauvatis Fortress:
 * Act I (z = 4 .. -135): Zagros Mountain Approach & Outer Gatehouse
 * Act II (z = -135 .. -290): Hypostyle Hall of the Twin Bulls & Inner Courtyard
 * Act III (z = -290 .. -408): Sanctum of Gaumata the Magus
 */
export function getFortressCorridorBound(z: number): number {
  if (z > -106) return 11.2;
  if (z > -136) return 6.4; // Outer Gatehouse throat
  if (z > -272) return 14.5; // Wide Hypostyle Hall of Twin Bulls
  if (z > -296) return 6.6; // Sanctum Threshold
  return 16.5; // Grand Fire Sanctum Boss Arena
}

export function buildSikayauvatisWorld(
  scene: THREE.Scene,
  tx: SikayauvatisTextures,
  pal: SikayauvatisPalette,
): SikayauvatisWorld {
  const torches: FortressTorch[] = [];
  const obstacles: FortressObstacle[] = [];
  const solidBoxes: THREE.Box3[] = [];
  const addSolidBox = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) => {
    solidBoxes.push(
      new THREE.Box3(
        new THREE.Vector3(cx - sx * 0.5, cy - sy * 0.5, cz - sz * 0.5),
        new THREE.Vector3(cx + sx * 0.5, cy + sy * 0.5, cz + sz * 0.5),
      ),
    );
  };
  const usurperBanners: Array<{ root: THREE.Group; cloth: THREE.Mesh; baseY: number }> = [];
  const victoryStandards: Array<{ root: THREE.Group; cloth: THREE.Mesh }> = [];
  const behistunStandards: Array<{ root: THREE.Group; cloth: THREE.Mesh }> = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const regMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };
  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };

  // Shared materials
  const rockFloorMat = regMat(
    new THREE.MeshStandardMaterial({
      map: tx.rock.clone(),
      bumpMap: tx.rockBump,
      bumpScale: 0.22,
      roughness: 0.92,
      metalness: 0.03,
    }),
  );
  rockFloorMat.map!.repeat.set(22, 34);
  rockFloorMat.map!.needsUpdate = true;

  const roadMat = regMat(
    new THREE.MeshStandardMaterial({
      map: tx.marbleFloor.clone(),
      bumpMap: tx.marbleBump,
      bumpScale: 0.14,
      roughness: 0.78,
      metalness: 0.06,
    }),
  );
  roadMat.map!.repeat.set(4, 38);
  roadMat.map!.needsUpdate = true;

  const hallFloorMat = regMat(
    new THREE.MeshStandardMaterial({
      map: tx.marbleFloor.clone(),
      bumpMap: tx.marbleBump,
      bumpScale: 0.12,
      roughness: 0.66,
      metalness: 0.09,
    }),
  );
  hallFloorMat.map!.repeat.set(9, 28);
  hallFloorMat.map!.needsUpdate = true;

  const faravaharMat = regMat(
    new THREE.MeshStandardMaterial({ map: tx.faravaharRelief, roughness: 0.76, metalness: 0.08 }),
  );
  const lionBullMat = regMat(
    new THREE.MeshStandardMaterial({ map: tx.lionBullRelief, roughness: 0.78, metalness: 0.08 }),
  );
  const immortalFriezeMat = regMat(
    new THREE.MeshStandardMaterial({ map: tx.immortalFrieze, roughness: 0.56, metalness: 0.12 }),
  );
  const medianGuardMat = regMat(
    new THREE.MeshStandardMaterial({ map: tx.medianGuardRelief, roughness: 0.76, metalness: 0.06 }),
  );
  const behistunMat = regMat(
    new THREE.MeshStandardMaterial({ map: tx.behistunRelief, roughness: 0.82, metalness: 0.04 }),
  );

  // Shared torch geometries/materials
  const flameGeo = regGeo(new THREE.ConeGeometry(0.16, 0.52, 7));
  const flameMat = regMat(new THREE.MeshBasicMaterial({ color: 0xffd570 }));
  const glowMat = regMat(
    new THREE.SpriteMaterial({
      map: tx.glow,
      color: 0xff9d3b,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );

  const addTorch = (x: number, y: number, z: number, style: 'brazier' | 'sconce'): void => {
    const id = torches.length;
    if (style === 'brazier') {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 1.15, 8), pal.smokedBronze);
      stand.position.set(x, y + 0.57, z);
      scene.add(stand);
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.3, 0.34, 10), pal.bronze);
      bowl.position.set(x, y + 1.24, z);
      scene.add(bowl);
      const coal = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.1, 8), pal.obsidianBlack);
      coal.position.set(x, y + 1.4, z);
      scene.add(coal);
      if (y < 1) {
        obstacles.push({ x, z, r: 0.62 });
      }
    } else {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.42), pal.smokedBronze);
      bracket.position.set(x, y - 0.18, z);
      scene.add(bracket);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.28, 8), pal.bronze);
      cup.position.set(x, y + 0.14, z);
      scene.add(cup);
    }

    const fy = style === 'brazier' ? y + 1.68 : y + 0.46;
    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(x, fy, z);
    scene.add(flame);

    const glow = new THREE.Sprite(glowMat);
    glow.position.set(x, fy + 0.08, z);
    glow.scale.set(2.4, 2.4, 1);
    scene.add(glow);

    torches.push({
      id,
      pos: new THREE.Vector3(x, fy, z),
      lit: true,
      lightLevel: 1,
      flame,
      glow,
      phase: id * 1.37,
      distSq: 0,
    });
  };

  // =========================================================================
  // 1. NIGHT SKY: STARFIELD & ZAGROS MOON
  // =========================================================================
  const starCount = 1400;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.18 + Math.random() * 0.82);
    const r = 420;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = -180 + r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = regGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = regMat(new THREE.PointsMaterial({ color: 0xe6ecff, size: 1.4, sizeAttenuation: true }));
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  const moon = new THREE.Mesh(
    regGeo(new THREE.SphereGeometry(14, 16, 14)),
    regMat(new THREE.MeshBasicMaterial({ color: 0xf4ecd2 })),
  );
  moon.position.set(-110, 140, -340);
  scene.add(moon);

  // =========================================================================
  // 2. CONTINUOUS ZAGROS MOUNTAIN TERRAIN & CITADEL FLOORS
  // =========================================================================
  const terrain = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(520, 620)), rockFloorMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.set(0, -0.08, -200);
  scene.add(terrain);

  // Mountain Causeway (Act I)
  const causeway = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(17, 152)), roadMat);
  causeway.rotation.x = -Math.PI / 2;
  causeway.position.set(0, 0.01, -66);
  scene.add(causeway);

  // Hypostyle Hall & Sanctum Stone Floor (Act II & III)
  const fortressFloor = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(38, 286)), hallFloorMat);
  fortressFloor.rotation.x = -Math.PI / 2;
  fortressFloor.position.set(0, 0.02, -276);
  scene.add(fortressFloor);

  // =========================================================================
  // 3. ACT I: ZAGROS MOUNTAIN APPROACH & OUTER GATEHOUSE (z = 4 .. -135)
  // =========================================================================
  // Towering natural Zagros cliff walls framing the mountain pass
  for (let z = 14; z >= -114; z -= 16) {
    for (const s of [-1, 1]) {
      const cliffH = 18 + ((Math.abs(z) * 7) % 14);
      const cliff = new THREE.Mesh(new THREE.BoxGeometry(18, cliffH, 18), pal.darkStone);
      cliff.position.set(s * (21.5 + ((Math.abs(z) % 3) * 1.4)), cliffH / 2 - 1, z);
      cliff.rotation.y = s * 0.14 + (z % 5) * 0.04;
      scene.add(cliff);
    }
  }

  // Carved retaining parapets along the mountain causeway
  for (const s of [-1, 1]) {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.35, 118), pal.limestone);
    parapet.position.set(s * 12.1, 0.68, -55);
    scene.add(parapet);
  }

  // Cover boulders & stone monoliths along the mountain pass for stealth
  const passCovers: Array<[number, number, number]> = [
    [-5.8, -22, 1.25],
    [6.2, -38, 1.3],
    [-6.0, -58, 1.35],
    [5.6, -78, 1.25],
    [-5.4, -96, 1.3],
  ];
  for (const [cx, cz, r] of passCovers) {
    const rockBlock = new THREE.Mesh(new THREE.DodecahedronGeometry(r * 1.15, 0), pal.darkStone);
    rockBlock.position.set(cx, r * 0.72, cz);
    rockBlock.scale.set(1.2, 0.95, 1.0);
    scene.add(rockBlock);
    obstacles.push({ x: cx, z: cz, r: r * 1.05 });
  }

  // Instanced Zagros Mountain Cypress Trees along outer ridges
  const cypressTrunkGeo = regGeo(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 6));
  const cypressCrownGeo = regGeo(new THREE.ConeGeometry(1.25, 6.2, 7));
  const cypressMat = regMat(new THREE.MeshStandardMaterial({ color: 0x1a2e22, roughness: 0.92 }));
  const treeCoords: Array<[number, number, number]> = [];
  for (let z = 10; z >= -110; z -= 14) {
    treeCoords.push([-14.5, 0, z], [14.5, 0, z - 6]);
  }
  // Also add cypresses around the Pasargadae Tomb of Cyrus prologue set!
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    treeCoords.push([220 + Math.cos(a) * 23, 0, Math.sin(a) * 23]);
  }
  const trunksInst = new THREE.InstancedMesh(cypressTrunkGeo, pal.wood, treeCoords.length);
  const crownsInst = new THREE.InstancedMesh(cypressCrownGeo, cypressMat, treeCoords.length);
  const dummy = new THREE.Object3D();
  treeCoords.forEach(([txp, typ, tzp], i) => {
    const sc = 0.85 + (i % 5) * 0.14;
    dummy.position.set(txp, typ + 1.1 * sc, tzp);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunksInst.setMatrixAt(i, dummy.matrix);
    dummy.position.set(txp, typ + 4.8 * sc, tzp);
    dummy.updateMatrix();
    crownsInst.setMatrixAt(i, dummy.matrix);
  });
  scene.add(trunksInst, crownsInst);

  // Act I Extinguishable Torches along mountain approach
  addTorch(-7.8, 0, -18, 'brazier');
  addTorch(7.8, 0, -34, 'brazier');
  addTorch(-7.8, 0, -54, 'brazier');
  addTorch(7.8, 0, -72, 'brazier');
  addTorch(-7.6, 0, -94, 'brazier');
  addTorch(7.6, 0, -108, 'brazier');

  // --- OUTER GATEHOUSE OF SIKAYAUVATIS (z = -124) ---
  for (const s of [-1, 1]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(10.5, 16, 12), pal.limestone);
    tower.position.set(s * 12.2, 8, -124);
    scene.add(tower);
    addSolidBox(s * 12.2, 8, -124, 10.5, 16, 12);

    // Battlement crenelations atop gate towers (where elevated archers stand!)
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.2, 0.8), pal.limestone);
    parapet.position.set(s * 12.2, 16.5, -118.2);
    scene.add(parapet);

    // Lower archery ledge at y = 6.2 facing the approach (archer perches!)
    const perch = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.7, 3.6), pal.limestone);
    perch.position.set(s * 8.8, 5.85, -117.4);
    scene.add(perch);
    addSolidBox(s * 8.8, 5.85, -117.4, 4.6, 0.75, 3.6);
    const perchWall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.56, 0.42), pal.limestone);
    perchWall.position.set(s * 8.8, 6.46, -115.8);
    scene.add(perchWall);
    addSolidBox(s * 8.8, 6.46, -115.8, 4.6, 0.56, 0.42);

    // Persepolis Lion & Bull Reliefs mounted on the outer gatehouse facade!
    const lbPanel = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), lionBullMat);
    lbPanel.position.set(s * 12.2, 3.4, -117.92);
    scene.add(lbPanel);

    // Gaumata dark usurper banner draped down gate tower (mounted clearly forward of tower face so cloth never clips wall)
    const banner = createUsurperBanner(tx, pal, 2.2, 5.2);
    banner.root.position.set(s * 12.2, 13.6, -117.42);
    scene.add(banner.root);
    usurperBanners.push({ root: banner.root, cloth: banner.cloth, baseY: 13.6 });
  }

  // Gatehouse Arch Bridge + Carved Faravahar Stone Relief above the portal!
  const gateLintel = new THREE.Mesh(new THREE.BoxGeometry(15.2, 5.6, 11.4), pal.limestone);
  gateLintel.position.set(0, 10.6, -124);
  scene.add(gateLintel);
  addSolidBox(0, 10.6, -124, 15.2, 5.6, 11.4);
  const faravaharGate = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), faravaharMat);
  faravaharGate.position.set(0, 10.6, -118.22);
  scene.add(faravaharGate);

  // =========================================================================
  // 4. ACT II: HYPOSTYLE HALL OF THE TWIN BULLS (z = -135 .. -290)
  // =========================================================================
  // Perimeter Fortress Walls
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 15.5, 156), pal.limestone);
    wall.position.set(s * 16.4, 7.75, -210);
    scene.add(wall);
    addSolidBox(s * 16.4, 7.75, -210, 2.4, 15.5, 156);

    // Raised Stone Archer Galleries / Balconies at y = 5.4 along both flanks (solid overhead ceiling!)
    const balcony = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.75, 116), pal.limestone);
    balcony.position.set(s * 13.8, 5.05, -210);
    scene.add(balcony);
    addSolidBox(s * 13.8, 5.05, -210, 3.6, 0.9, 116);
    const balParapet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 116), pal.limestone);
    balParapet.position.set(s * 12.35, 5.7, -210);
    scene.add(balParapet);
    addSolidBox(s * 12.35, 5.7, -210, 0.48, 0.68, 116);

    // Susa Immortals Glazed Friezes & Median Guard Stone Reliefs along the lower hall walls!
    for (let z = -152; z >= -260; z -= 36) {
      const frieze = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 3.6),
        Math.abs(z) % 72 === 8 ? immortalFriezeMat : medianGuardMat,
      );
      frieze.position.set(s * 15.12, 2.4, z);
      frieze.rotation.y = s === -1 ? Math.PI / 2 : -Math.PI / 2;
      scene.add(frieze);
    }
  }

  // Towering 3D Double-Bull Columns lining the Hypostyle Hall (2 rows of 5 = 10 columns!)
  for (let z = -152; z >= -256; z -= 26) {
    for (const s of [-1, 1]) {
      const col = createDoubleBullColumn(12.2, pal);
      col.position.set(s * 7.6, 0, z);
      scene.add(col);
      obstacles.push({ x: s * 7.6, z, r: 1.38 });

      // Extinguishable Fire Braziers beside alternating columns
      if ((Math.abs(z) / 26) % 2 < 1.2) {
        addTorch(s * 5.2, 0, z + 3.2, 'brazier');
      }
    }

    // Timber cross-beams spanning between the Double-Bull capitals overhead
    const beam = new THREE.Mesh(new THREE.BoxGeometry(28, 0.65, 1.1), pal.wood);
    beam.position.set(0, 12.8, z);
    scene.add(beam);
    addSolidBox(0, 12.8, z, 28, 0.75, 1.2);
  }

  // Additional wall sconces in Act II for stealth extinguishing (both E and Bow Q!)
  addTorch(-14.6, 2.2, -166, 'sconce');
  addTorch(14.6, 2.2, -192, 'sconce');
  addTorch(-14.6, 2.2, -218, 'sconce');
  addTorch(14.6, 2.2, -244, 'sconce');

  // Sanctum Dividing Portal Wall (z = -284)
  for (const s of [-1, 1]) {
    const portalPillar = new THREE.Mesh(new THREE.BoxGeometry(10.6, 15.5, 4.8), pal.limestone);
    portalPillar.position.set(s * 12.2, 7.75, -284);
    scene.add(portalPillar);
    addSolidBox(s * 12.2, 7.75, -284, 10.6, 15.5, 4.8);

    const lbSanctum = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 3.5), lionBullMat);
    lbSanctum.position.set(s * 12.2, 3.0, -281.52);
    scene.add(lbSanctum);

    const ub = createUsurperBanner(tx, pal, 2.0, 4.8);
    ub.root.position.set(s * 12.2, 12.2, -281.02);
    scene.add(ub.root);
    usurperBanners.push({ root: ub.root, cloth: ub.cloth, baseY: 12.2 });
  }
  const sanctumLintel = new THREE.Mesh(new THREE.BoxGeometry(15, 5.2, 4.8), pal.limestone);
  sanctumLintel.position.set(0, 12.8, -284);
  scene.add(sanctumLintel);
  addSolidBox(0, 12.8, -284, 15, 5.2, 4.8);

  // =========================================================================
  // 5. ACT III: SANCTUM OF GAUMATA THE MAGUS (z = -290 .. -408)
  // =========================================================================
  // Enclosing Citadel Walls & Back Wall
  for (const s of [-1, 1]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(2.6, 18, 126), pal.limestone);
    sw.position.set(s * 18.2, 9, -348);
    scene.add(sw);
    addSolidBox(s * 18.2, 9, -348, 2.6, 18, 126);
    const sFrieze = new THREE.Mesh(new THREE.PlaneGeometry(24, 4.4), immortalFriezeMat);
    sFrieze.position.set(s * 16.82, 3.0, -344);
    sFrieze.rotation.y = s === -1 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(sFrieze);
  }
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(39, 19, 3.2), pal.limestone);
  backWall.position.set(0, 9.5, -409);
  scene.add(backWall);
  addSolidBox(0, 9.5, -409, 39, 19, 3.2);

  // Grand Carved Faravahar above the Stolen Throne
  const sanctumFaravahar = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), faravaharMat);
  sanctumFaravahar.position.set(0, 11.4, -407.3);
  scene.add(sanctumFaravahar);

  // 6 Monumental Double-Bull Columns framing the Boss Arena
  for (const z of [-314, -346, -378]) {
    for (const s of [-1, 1]) {
      const col = createDoubleBullColumn(14.5, pal);
      col.position.set(s * 11.5, 0, z);
      scene.add(col);
      obstacles.push({ x: s * 11.5, z, r: 1.4 });
    }
  }

  // Central Ceremonial Fire Altar & Stolen Royal Throne Dais
  const altarBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.35, 2.8), pal.limestone);
  altarBase.position.set(0, 0.68, -338);
  scene.add(altarBase);
  obstacles.push({ x: 0, z: -338, r: 1.75 });
  addTorch(0, 0.85, -338, 'brazier');

  const dais1 = new THREE.Mesh(new THREE.BoxGeometry(11, 0.6, 8.5), pal.limestone);
  dais1.position.set(0, 0.3, -388);
  scene.add(dais1);
  const dais2 = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.6, 6.5), pal.limestone);
  dais2.position.set(0, 0.9, -389);
  scene.add(dais2);

  // Stolen Achaemenid Throne (gold & purple)
  const throneSeat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 1.8), pal.gold);
  throneSeat.position.set(0, 1.85, -390.5);
  scene.add(throneSeat);
  const throneBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.2, 0.36), pal.gold);
  throneBack.position.set(0, 3.2, -391.3);
  scene.add(throneBack);
  const throneCushion = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 1.5), pal.usurperPurple);
  throneCushion.position.set(0, 2.55, -390.5);
  scene.add(throneCushion);

  // Boss Sanctum Banners (Usurper purple banners that drop on victory + Hidden Persian Derafsh Standards that rise!)
  for (const s of [-1, 1]) {
    const b = createUsurperBanner(tx, pal, 2.4, 6.2);
    b.root.position.set(s * 7.6, 13.8, -406.75);
    scene.add(b.root);
    usurperBanners.push({ root: b.root, cloth: b.cloth, baseY: 13.8 });

    const pStd = createPersianStandard(tx, pal);
    pStd.root.position.set(s * 5.8, 0.6, -386);
    pStd.root.visible = false;
    scene.add(pStd.root);
    victoryStandards.push(pStd);

    addTorch(s * 9.5, 0, -320, 'brazier');
    addTorch(s * 9.5, 0, -366, 'brazier');
  }

  // =========================================================================
  // 6. PASARGADAE PROLOGUE SET: TOMB OF CYRUS THE GREAT (at x = 220, z = 0)
  // =========================================================================
  const pasargadaePad = new THREE.Mesh(regGeo(new THREE.CircleGeometry(36, 28)), roadMat);
  pasargadaePad.rotation.x = -Math.PI / 2;
  pasargadaePad.position.set(220, 0.04, 0);
  scene.add(pasargadaePad);

  const tomb = createTombOfCyrus(pal);
  tomb.position.set(220, 0, 0);
  scene.add(tomb);

  // Twin solemn eternal flame braziers flanking the Tomb of Cyrus
  for (const s of [-1, 1]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 1.6, 8), pal.tombStone);
    st.position.set(220 + s * 8.2, 0.8, 8.6);
    scene.add(st);
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.position.set(220 + s * 8.2, 1.9, 8.6);
    scene.add(fl);
    const gl = new THREE.Sprite(glowMat);
    gl.position.set(220 + s * 8.2, 2.0, 8.6);
    gl.scale.set(2.8, 2.8, 1);
    scene.add(gl);
  }

  // =========================================================================
  // 7. MOUNT BEHISTUN DAWN FINALE SET (at x = -220, z = -340)
  // =========================================================================
  const behPlateau = new THREE.Mesh(regGeo(new THREE.CircleGeometry(34, 28)), roadMat);
  behPlateau.rotation.x = -Math.PI / 2;
  behPlateau.position.set(-220, 0.05, -340);
  scene.add(behPlateau);

  // Sheer Monumental Limestone Cliff of Mount Behistun
  const cliffFace = new THREE.Mesh(new THREE.BoxGeometry(46, 28, 12), pal.darkStone);
  cliffFace.position.set(-220, 13.5, -359);
  scene.add(cliffFace);

  // Carved Stone Frame + User's Color-Balanced Behistun Inscription & Relief!
  const reliefFrame = new THREE.Mesh(new THREE.BoxGeometry(25.2, 13.2, 0.8), pal.limestone);
  reliefFrame.position.set(-220, 10.6, -352.9);
  scene.add(reliefFrame);
  const reliefMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), behistunMat);
  reliefMesh.position.set(-220, 10.6, -352.42);
  scene.add(reliefMesh);

  // Stone podium & Hero Darius the Great standing before Mount Behistun
  const podium = new THREE.Mesh(new THREE.BoxGeometry(8, 0.7, 5), pal.limestone);
  podium.position.set(-220, 0.35, -342);
  scene.add(podium);

  const dariusFinale = createDariusHero(pal);
  dariusFinale.position.set(-220, 0.7, -342);
  scene.add(dariusFinale);

  // Authentic Derafsh Shahbaz Standards flanking Darius at Dawn on Mount Behistun!
  for (const s of [-1, 1]) {
    const std = createPersianStandard(tx, pal);
    std.root.position.set(-220 + s * 5.2, 0.05, -344.5);
    scene.add(std.root);
    behistunStandards.push(std);
  }

  return {
    torches,
    obstacles,
    solidBoxes,
    usurperBanners,
    victoryStandards,
    behistunStandards,
    dariusFinale,
    starField,
    moon,
    disposables,
  };
}
