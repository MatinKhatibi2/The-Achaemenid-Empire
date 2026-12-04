import * as THREE from 'three';
import {
  createChaparkhanehCourtyard,
  createDaricAndSealShowcase,
  createRoadObstacleMesh,
  type ChaparkhanehInstance,
  type DaricSealShowcase,
  type ObstacleKind,
  type RoyalRoadPalette,
} from './royalRoadModels';
import type { RoyalRoadTextures } from './royalRoadTextures';
import type { RoyalBranch } from './types';

export const ROYAL_ROAD_START_Z = 6;
export const ROYAL_ROAD_FINISH_Z = -1542;
export const ROYAL_ROAD_TOTAL_DIST = Math.abs(ROYAL_ROAD_FINISH_Z - ROYAL_ROAD_START_Z);

export interface ForkSegment {
  index: number;
  zWarnStart: number; // Show fork UI banner
  zSplitStart: number;
  zParallelStart: number;
  zParallelEnd: number;
  zMergeEnd: number;
}

export const FORK_SEGMENTS: ForkSegment[] = [
  { index: 0, zWarnStart: -62, zSplitStart: -100, zParallelStart: -132, zParallelEnd: -288, zMergeEnd: -320 },
  { index: 1, zWarnStart: -480, zSplitStart: -515, zParallelStart: -547, zParallelEnd: -755, zMergeEnd: -787 },
  { index: 2, zWarnStart: -912, zSplitStart: -945, zParallelStart: -977, zParallelEnd: -1175, zMergeEnd: -1207 },
];

export const CHAPARKHANEH_Z: [number, number, number] = [-370, -840, -1260];

export interface RoadBoundsInfo {
  minX: number;
  maxX: number;
  branch: RoyalBranch;
  forkAhead: boolean;
  inCourtyardIndex: number; // -1 if not in a Chaparkhaneh
}

/**
 * Pure geometric road & fork bounds calculator.
 * Ensures rider and mounted AI smoothly navigate main road, both fork lanes, and Chaparkhaneh arches.
 */
export function getRoadBoundsAt(z: number, x: number): RoadBoundsInfo {
  // Check Chaparkhaneh gateways & courtyards
  for (let i = 0; i < CHAPARKHANEH_Z.length; i++) {
    const cz = CHAPARKHANEH_Z[i];
    const dz = Math.abs(z - cz);
    if (dz < 22.5) {
      // Narrow slightly at the front/rear stone arch portals (dz 17..22.5)
      if (dz > 16.5) {
        return { minX: -5.0, maxX: 5.0, branch: 'main', forkAhead: false, inCourtyardIndex: i };
      }
      return { minX: -6.8, maxX: 6.8, branch: 'main', forkAhead: false, inCourtyardIndex: i };
    }
  }

  let forkAhead = false;
  for (const f of FORK_SEGMENTS) {
    if (z <= f.zWarnStart && z >= f.zParallelStart + 6) {
      forkAhead = true;
    }
    // Split transition zone (smoothly opens from ±6.5 to ±17.8)
    if (z < f.zSplitStart && z >= f.zParallelStart) {
      const t = (f.zSplitStart - z) / (f.zSplitStart - f.zParallelStart);
      const half = 6.5 + t * 11.2;
      return { minX: -half, maxX: half, branch: 'main', forkAhead: true, inCourtyardIndex: -1 };
    }
    // Parallel separated branches (Left: Storm Pass [-17.6..-6.4], Right: Caravan Road [+6.4..+17.6])
    if (z < f.zParallelStart && z >= f.zParallelEnd) {
      if (x < 0) {
        return { minX: -17.6, maxX: -6.4, branch: 'weather', forkAhead: false, inCourtyardIndex: -1 };
      }
      return { minX: 6.4, maxX: 17.6, branch: 'ambush', forkAhead: false, inCourtyardIndex: -1 };
    }
    // Merge transition zone (smoothly narrows from ±17.8 back to ±6.5)
    if (z < f.zParallelEnd && z >= f.zMergeEnd) {
      const t = (f.zParallelEnd - z) / (f.zParallelEnd - f.zMergeEnd);
      const half = 17.7 - t * 11.2;
      return { minX: -half, maxX: half, branch: 'main', forkAhead: false, inCourtyardIndex: -1 };
    }
  }

  return { minX: -6.6, maxX: 6.6, branch: 'main', forkAhead, inCourtyardIndex: -1 };
}

export interface RoadObstacle {
  id: number;
  x: number;
  z: number;
  halfW: number;
  height: number;
  kind: ObstacleKind;
  mesh: THREE.Group;
  cleared: boolean;
  hit: boolean;
}

export interface RoyalRoadWorld {
  chaparkhanehs: ChaparkhanehInstance[];
  obstacles: RoadObstacle[];
  showcase: DaricSealShowcase;
  waterMeshes: THREE.Mesh[];
  worldBanners: THREE.Mesh[];
  sardisTorches: THREE.Sprite[];
}

function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildRoyalRoadWorld(
  scene: THREE.Scene,
  pal: RoyalRoadPalette,
  tx: RoyalRoadTextures
): RoyalRoadWorld {
  const rand = seeded(5150);
  const waterMeshes: THREE.Mesh[] = [];
  const worldBanners: THREE.Mesh[] = [];
  const sardisTorches: THREE.Sprite[] = [];

  // 1. Continuous Ground Steppe & Terrain Plane
  const groundMat = new THREE.MeshStandardMaterial({
    map: tx.sandGround,
    roughness: 0.94,
    metalness: 0.02,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(380, 1850), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.05, -770);
  ground.receiveShadow = true;
  scene.add(ground);

  // 2. Paved Flagstone Main Highway Ribbon + Fork Lanes
  const addRoadRibbon = (x: number, zStart: number, zEnd: number, width: number, mat: THREE.Material) => {
    const len = Math.abs(zEnd - zStart);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, len), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.03, (zStart + zEnd) * 0.5);
    mesh.receiveShadow = true;
    scene.add(mesh);
  };

  // Main continuous road stretches
  const mainRanges: Array<[number, number]> = [
    [35, -100],
    [-320, -515],
    [-787, -945],
    [-1207, -1590],
  ];
  for (const [zs, ze] of mainRanges) {
    addRoadRibbon(0, zs, ze, 13.6, pal.flagstone);
  }

  // Fork split aprons, dual parallel lanes, dividing rocky median ridges & directional fork arches
  const bannerMat = new THREE.MeshStandardMaterial({
    map: tx.persianBanner,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  for (const f of FORK_SEGMENTS) {
    // Split & merge paved plazas
    addRoadRibbon(0, f.zSplitStart + 2, f.zParallelStart - 2, 36.5, pal.flagstone);
    addRoadRibbon(0, f.zParallelEnd + 2, f.zMergeEnd - 2, 36.5, pal.flagstone);

    // Left Storm Pass lane (x = -12) & Right Caravan Ambush lane (x = +12)
    addRoadRibbon(-12, f.zParallelStart + 2, f.zParallelEnd - 2, 12.2, pal.flagstone);
    addRoadRibbon(12, f.zParallelStart + 2, f.zParallelEnd - 2, 12.2, pal.flagstone);

    // Sculpted Rock / Canyon Divider Ridge along x = 0 between the two branches
    const ridgeLen = Math.abs(f.zParallelEnd - f.zParallelStart) - 6;
    const ridgeCenterZ = (f.zParallelStart + f.zParallelEnd) * 0.5;
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(8.8, 5.4, ridgeLen), pal.rock);
    ridge.position.set(0, 2.6, ridgeCenterZ);
    ridge.castShadow = true;
    ridge.receiveShadow = true;
    scene.add(ridge);

    // Jagged peaks crowning the central divider ridge
    for (let rz = f.zParallelStart - 12; rz > f.zParallelEnd + 12; rz -= 24) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(4.2, 4.8 + rand() * 3.5, 6), pal.rock);
      peak.position.set((rand() - 0.5) * 2.2, 6.2, rz);
      peak.rotation.y = rand() * Math.PI;
      scene.add(peak);
    }

    // Visual Fork Entrance Marker Cairn & Twin Color-Coded Banners at z = f.zParallelStart + 10
    const markerZ = f.zParallelStart + 10;
    const cairn = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.0, 4.4, 8), pal.adobe);
    cairn.position.set(0, 2.2, markerZ);
    scene.add(cairn);
    const cairnCap = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.5, 0.5, 8), pal.gold);
    cairnCap.position.set(0, 4.5, markerZ);
    scene.add(cairnCap);

    // Left (Storm Pass — Lapis Wind Standard) vs Right (Ambush Road — Crimson Steel Standard)
    const buildForkSign = (sx: number, colorMat: THREE.Material) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 7.6, 8), pal.woodDark);
      pole.position.set(sx * 12, 3.8, f.zParallelStart + 3);
      scene.add(pole);
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 0.2), pal.gold);
      crossbar.position.set(sx * 12, 7.2, f.zParallelStart + 3);
      scene.add(crossbar);
      const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7), colorMat);
      cloth.position.set(sx * 12, 6.2, f.zParallelStart + 3.15);
      scene.add(cloth);
      worldBanners.push(cloth);
    };
    buildForkSign(-1, pal.lapis);
    buildForkSign(1, pal.crimson);
  }

  // 3. Three Authentic Meybod-Inspired Adobe Chaparkhaneh Relay Courtyards
  const chaparkhanehs: ChaparkhanehInstance[] = CHAPARKHANEH_Z.map((cz, idx) => {
    const ch = createChaparkhanehCourtyard(pal, tx, cz, idx);
    scene.add(ch.group);
    return ch;
  });

  // 4. Starting Gate of Susa (z = +26 behind player) & Grand Imperial Gate of Sardis (z = -1546)
  const buildImperialGate = (zPos: number, isSardis: boolean) => {
    const gate = new THREE.Group();
    gate.position.set(0, 0, zPos);

    for (const sx of [-1, 1]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(7.8, isSardis ? 17 : 13, 6.4), pal.adobe);
      tower.position.set(sx * 10.6, isSardis ? 8.5 : 6.5, 0);
      tower.castShadow = true;
      gate.add(tower);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(8.1, 0.55, 6.7), pal.gold);
      trim.position.set(sx * 10.6, isSardis ? 16.2 : 12.2, 0);
      gate.add(trim);

      // Crenelations
      for (let m = -2.6; m <= 2.6; m += 1.7) {
        const mer = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.9), pal.adobeTrim);
        mer.position.set(sx * 10.6 + m, isSardis ? 17.5 : 13.5, 2.7);
        gate.add(mer);
      }

      // Towering Derafsh Shahbaz imperial banners
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), bannerMat);
      ban.position.set(sx * 10.6, isSardis ? 11.4 : 8.6, 3.35);
      gate.add(ban);
      worldBanners.push(ban);

      // Gate braziers & warm fire glow
      const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.5, 1.6, 8), pal.bronze);
      brazier.position.set(sx * 6.9, 0.8, 3.8);
      gate.add(brazier);
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tx.glow,
          color: 0xffb84d,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glow.position.set(sx * 6.9, 2.4, 3.8);
      glow.scale.set(4.0, 4.0, 1);
      gate.add(glow);
      if (isSardis) sardisTorches.push(glow);
    }

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(14.0, 4.4, 5.8), pal.adobe);
    lintel.position.set(0, isSardis ? 13.6 : 10.6, 0);
    gate.add(lintel);

    const goldFrieze = new THREE.Mesh(new THREE.BoxGeometry(14.2, 0.65, 6.0), pal.gold);
    goldFrieze.position.set(0, isSardis ? 11.5 : 8.5, 0);
    gate.add(goldFrieze);

    if (isSardis) {
      // Lydian Acropolis Cliff & Citadel rising majestically behind the Gate of Sardis
      const acropolis = new THREE.Mesh(new THREE.ConeGeometry(54, 48, 7), pal.rock);
      acropolis.position.set(0, 22, -74);
      gate.add(acropolis);

      const citadelKeep = new THREE.Mesh(new THREE.BoxGeometry(26, 12, 18), pal.adobeTrim);
      citadelKeep.position.set(0, 46, -74);
      gate.add(citadelKeep);

      // Golden finish reception plaza beyond Sardis gate
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(38, 0.25, 48), pal.flagstone);
      plaza.position.set(0, -0.05, -24);
      gate.add(plaza);
    }

    scene.add(gate);
  };
  buildImperialGate(26, false);
  buildImperialGate(-1546, true);

  // 5. Monumental Arched River Bridges (Tigris at z = -455, Euphrates at z = -898)
  const buildRiverCrossing = (zRiver: number) => {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(340, 38), pal.water);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.01, zRiver);
    scene.add(water);
    waterMeshes.push(water);

    // Bridge stone deck slightly elevated above water
    const deck = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.5, 42), pal.flagstone);
    deck.position.set(0, -0.1, zRiver);
    scene.add(deck);

    // Low stone bridge parapets & bronze lanterns
    for (const sx of [-7.4, 7.4]) {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 42), pal.adobeTrim);
      parapet.position.set(sx, 0.72, zRiver);
      scene.add(parapet);

      for (const lz of [-15, 0, 15]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.3, 1.15), pal.adobe);
        post.position.set(sx, 1.2, zRiver + lz);
        scene.add(post);

        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: tx.glow,
            color: 0xffc055,
            transparent: true,
            opacity: 0.78,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        glow.position.set(sx, 2.8, zRiver + lz);
        glow.scale.set(2.5, 2.5, 1);
        scene.add(glow);
      }
    }
  };
  buildRiverCrossing(-455);
  buildRiverCrossing(-898);

  // 6. InstancedMesh Scenery (Persian Cypresses, Date Palms, Zagros Mountain Crags, Parasang Milestones)
  const cypressTrunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 2.2, 6);
  const cypressFoliageGeo = new THREE.ConeGeometry(1.35, 8.2, 7);
  const cypressCoords: Array<[number, number, number]> = [];
  const palmCoords: Array<[number, number, number]> = [];
  const cragCoords: Array<[number, number, number, number]> = [];
  const milestoneCoords: Array<[number, number]> = [];

  for (let z = 14; z > -1530; z -= 14) {
    // Skip river beds & Chaparkhaneh footprints
    if (Math.abs(z + 455) < 24 || Math.abs(z + 898) < 24) continue;
    const nearChapar = CHAPARKHANEH_Z.some((cz) => Math.abs(z - cz) < 27);
    if (nearChapar) continue;

    const inFork = FORK_SEGMENTS.some((f) => z < f.zSplitStart + 8 && z > f.zMergeEnd - 8);
    const outerOffset = inFork ? 21.5 : 9.4;

    // Carved Achaemenid parasang milestones along the right edge every 42m
    if (Math.abs(z) % 42 < 14) {
      milestoneCoords.push([outerOffset - 1.2, z]);
    }

    for (const sx of [-1, 1]) {
      const treeX = sx * (outerOffset + 1.2 + rand() * 5.5);
      const treeZ = z + (rand() - 0.5) * 6;
      const scale = 0.85 + rand() * 0.55;

      // Elamite plains (0..-420) mix Date Palms + Cypresses; Zagros/Anatolia feature Cypresses & Cliffs
      if (z > -440 && rand() < 0.45) {
        palmCoords.push([treeX, treeZ, scale]);
      } else if (rand() < 0.72) {
        cypressCoords.push([treeX, treeZ, scale]);
      }

      // Dramatic mountain cliffs & rocky outcrops framing the horizon
      const isZagros = z < -390 && z > -920;
      if (rand() < (isZagros ? 0.88 : 0.45)) {
        const cragX = sx * (outerOffset + 14 + rand() * 32);
        const cragScale = isZagros ? 1.5 + rand() * 2.4 : 0.8 + rand() * 1.4;
        cragCoords.push([cragX, z + (rand() - 0.5) * 12, cragScale, rand() * Math.PI]);
      }
    }
  }

  const dummy = new THREE.Object3D();

  // Instanced Cypresses
  const cyTrunks = new THREE.InstancedMesh(cypressTrunkGeo, pal.woodDark, cypressCoords.length);
  const cyCrowns = new THREE.InstancedMesh(cypressFoliageGeo, pal.cypress, cypressCoords.length);
  cypressCoords.forEach(([x, z, s], i) => {
    dummy.position.set(x, 1.1 * s, z);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    cyTrunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 5.4 * s, z);
    dummy.updateMatrix();
    cyCrowns.setMatrixAt(i, dummy.matrix);
  });
  scene.add(cyTrunks, cyCrowns);

  // Instanced Date Palms
  if (palmCoords.length > 0) {
    const pTrunks = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.24, 0.38, 6.8, 6),
      pal.wood,
      palmCoords.length
    );
    const pCrowns = new THREE.InstancedMesh(
      new THREE.ConeGeometry(3.2, 2.2, 7),
      pal.palm,
      palmCoords.length
    );
    palmCoords.forEach(([x, z, s], i) => {
      dummy.position.set(x, 3.4 * s, z);
      dummy.rotation.set(0.06, i * 1.1, 0.05);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      pTrunks.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 7.2 * s, z);
      dummy.rotation.set(Math.PI, i * 1.1, 0);
      dummy.updateMatrix();
      pCrowns.setMatrixAt(i, dummy.matrix);
    });
    scene.add(pTrunks, pCrowns);
  }

  // Instanced Cliffs & Crags
  if (cragCoords.length > 0) {
    const cragMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(6.8, 0), pal.rock, cragCoords.length);
    cragCoords.forEach(([x, z, s, rot], i) => {
      dummy.position.set(x, 4.2 * s, z);
      dummy.rotation.set(0.1, rot, 0.08);
      dummy.scale.set(s * 1.15, s * 1.35, s * 1.05);
      dummy.updateMatrix();
      cragMesh.setMatrixAt(i, dummy.matrix);
    });
    scene.add(cragMesh);
  }

  // Instanced Parasang Milestones
  if (milestoneCoords.length > 0) {
    const msMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.65, 1.85, 0.65),
      pal.adobeTrim,
      milestoneCoords.length
    );
    milestoneCoords.forEach(([x, z], i) => {
      dummy.position.set(x, 0.92, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      msMesh.setMatrixAt(i, dummy.matrix);
    });
    scene.add(msMesh);
  }

  // 7. Jumpable Road Obstacles (Heavier on Left Storm Pass, lighter on Right Ambush Road, plus main road tests)
  const obstacles: RoadObstacle[] = [];
  let nextObsId = 1;
  const addObstacle = (x: number, z: number, kind: ObstacleKind) => {
    const mesh = createRoadObstacleMesh(pal, kind);
    mesh.position.set(x, 0, z);
    scene.add(mesh);
    obstacles.push({
      id: nextObsId++,
      x,
      z,
      halfW: kind === 'boulder' ? 1.9 : 2.35,
      height: kind === 'barricade' ? 1.05 : 0.95,
      kind,
      mesh,
      cleared: false,
      hit: false,
    });
  };

  // Intro practice log on Susa main road
  addObstacle(0, -56, 'log');

  // Fork 1 (Elamite Plains): Storm Pass (Left x = -12) has 4 obstacles; Caravan Road (Right x = +12) has 1 barricade
  addObstacle(-12.2, -158, 'boulder');
  addObstacle(-11.4, -196, 'log');
  addObstacle(-13.0, -234, 'boulder');
  addObstacle(-11.8, -268, 'barricade');
  addObstacle(12.0, -214, 'barricade');

  // Zagros Main Approach
  addObstacle(-1.2, -422, 'log');
  addObstacle(1.0, -492, 'boulder');

  // Fork 2 (Zagros Rainstorm): Storm Pass (Left x = -12) has 5 obstacles; Caravan Road (Right x = +12) has 2
  addObstacle(-11.8, -574, 'boulder');
  addObstacle(-12.6, -612, 'log');
  addObstacle(-11.2, -650, 'boulder');
  addObstacle(-12.4, -692, 'barricade');
  addObstacle(-11.6, -732, 'log');
  addObstacle(11.8, -622, 'barricade');
  addObstacle(12.6, -708, 'log');

  // Fork 3 (Anatolian Night Fog): Storm Pass (Left x = -12) has 5 obstacles; Caravan Road (Right x = +12) has 2
  addObstacle(-12.0, -1004, 'barricade');
  addObstacle(-11.2, -1042, 'log');
  addObstacle(-12.8, -1082, 'boulder');
  addObstacle(-11.6, -1122, 'barricade');
  addObstacle(-12.2, -1158, 'log');
  addObstacle(12.2, -1056, 'barricade');
  addObstacle(11.6, -1138, 'barricade');

  // Final Sardis Dawn Sprint barricades
  addObstacle(0.4, -1352, 'barricade');
  addObstacle(-0.8, -1445, 'log');

  // 8. 3D Gold Daric Coin & Darius Cylinder Seal Victory Showcase (beyond Sardis Gate)
  const showcase = createDaricAndSealShowcase(pal, tx);
  showcase.group.position.set(0, 3.6, -1566);
  scene.add(showcase.group);

  return {
    chaparkhanehs,
    obstacles,
    showcase,
    waterMeshes,
    worldBanners,
    sardisTorches,
  };
}
