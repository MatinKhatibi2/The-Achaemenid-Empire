import * as THREE from 'three';
import {
  createChaparkhanehCourtyard,
  createDaricAndSealShowcase,
  createDariusDispatchHero,
  createDoubleBullColumn,
  createImmortalHonorGuard,
  createRoadObstacleMesh,
  createSatrapOfSardis,
  createWingedSunRelief,
  type ChaparkhanehInstance,
  type DaricSealShowcase,
  type DariusDispatchRig,
  type ObstacleKind,
  type RoyalRoadPalette,
  type SatrapRig,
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
  darius: DariusDispatchRig;
  satrap: SatrapRig;
  sardisGateBarrier: THREE.Group;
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

  // 1. Continuous Ground Steppe & Terrain Plane with bump relief
  const groundMat = new THREE.MeshStandardMaterial({
    map: tx.sandGround,
    bumpMap: tx.sandBump,
    bumpScale: 0.08,
    roughness: 0.94,
    metalness: 0.02,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(380, 1850), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.22, -770);
  ground.receiveShadow = true;
  scene.add(ground);

  // 2. Paved Flagstone Main Highway Ribbon + Fork Lanes (strictly non-overlapping in Z to eliminate Z-fighting!)
  const addRoadRibbon = (x: number, zStart: number, zEnd: number, width: number, mat: THREE.Material) => {
    const len = Math.abs(zEnd - zStart);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, len), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.02, (zStart + zEnd) * 0.5);
    mesh.receiveShadow = true;
    scene.add(mesh);
  };

  // Main continuous road stretches cleanly split around Chaparkhanehs (-370,-840,-1260 ±21) & Bridges (-455,-898 ±21)
  const mainRanges: Array<[number, number]> = [
    [35, -100],
    [-320, -349],
    [-391, -434],
    [-476, -515],
    [-787, -819],
    [-861, -877],
    [-919, -945],
    [-1207, -1239],
    [-1281, -1546],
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
    // Split & merge paved plazas (exact Z abutment — zero overlap!)
    addRoadRibbon(0, f.zSplitStart, f.zParallelStart, 36.5, pal.flagstone);
    addRoadRibbon(0, f.zParallelEnd, f.zMergeEnd, 36.5, pal.flagstone);

    // Left Storm Pass lane (x = -12) & Right Caravan Ambush lane (x = +12)
    addRoadRibbon(-12, f.zParallelStart, f.zParallelEnd, 12.2, pal.flagstone);
    addRoadRibbon(12, f.zParallelStart, f.zParallelEnd, 12.2, pal.flagstone);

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

      // Towering authentic SQUARE Derafsh Shahbaz imperial banners (pivoted at top & clear of tower face)
      const banGeo = new THREE.PlaneGeometry(3.0, 3.0);
      banGeo.translate(0, -1.5, 0);
      const ban = new THREE.Mesh(banGeo, bannerMat);
      ban.position.set(sx * 10.6, (isSardis ? 11.4 : 8.6) + 1.5, 3.55);
      ban.userData.wallMounted = true;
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
      // Iconic Achaemenid Double-Bull Columns flanking the outer Gate of Sardis
      for (const sx of [-1, 1]) {
        const col = createDoubleBullColumn(12.2, pal);
        col.position.set(sx * 7.6, 0, 5.2);
        gate.add(col);
      }

      // Grand Achaemenid Satrapal Palace Courtyard of Sardis (کاخ ساتراپ سارد) directly behind the Gate!
      // Front edge meets Sardis Gate at local z = 0 (world z = -1546) with top flush at y = +0.02 (zero Z-fighting!)
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(44, 0.24, 58), pal.flagstone);
      plaza.position.set(0, -0.1, -29);
      plaza.receiveShadow = true;
      gate.add(plaza);

      // Crimson & gold imperial reception carpet leading straight from the Gate to the Satrap's Apadana Dais
      const runner = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 32), pal.crimson);
      runner.position.set(0, 0.06, -15);
      gate.add(runner);
      for (const sx of [-2.96, 2.96]) {
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 32), pal.gold);
        trim.position.set(sx, 0.06, -15);
        gate.add(trim);
      }

      // Monumental Persepolis-style Stepped Apadana Palace Terrace & Back Sanctuary Wall (at local z = -34 -> world z = -1580)
      const terrace1 = new THREE.Mesh(new THREE.BoxGeometry(30, 0.7, 16), pal.adobeTrim);
      terrace1.position.set(0, 0.35, -34);
      terrace1.receiveShadow = true;
      gate.add(terrace1);

      const terrace2 = new THREE.Mesh(new THREE.BoxGeometry(24, 0.65, 11.5), pal.adobeTrim);
      terrace2.position.set(0, 1.02, -35);
      terrace2.receiveShadow = true;
      gate.add(terrace2);

      // Carved limestone back palace facade wall with lapis & gold frieze + Winged Sun-Disc Relief!
      const palaceBack = new THREE.Mesh(new THREE.BoxGeometry(28, 12.8, 3.2), pal.adobe);
      palaceBack.position.set(0, 6.9, -41.5);
      palaceBack.castShadow = true;
      gate.add(palaceBack);

      const lapisBand = new THREE.Mesh(new THREE.BoxGeometry(28.3, 1.15, 3.35), pal.lapis);
      lapisBand.position.set(0, 11.4, -41.5);
      gate.add(lapisBand);

      const goldRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(29.2, 0.65, 3.8), pal.gold);
      goldRoofTrim.position.set(0, 13.4, -41.5);
      gate.add(goldRoofTrim);

      // Crowned with Persepolis Crenellations along the palace roof
      for (let mx = -12.8; mx <= 12.8; mx += 2.13) {
        const mer = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.7), pal.adobeTrim);
        mer.position.set(mx, 14.2, -39.9);
        gate.add(mer);
      }

      // Giant Sculpted Gilded Winged Sun-Disc / Faravahar Relief centered on the Sardis Apadana Facade!
      const wingedSun = createWingedSunRelief(pal);
      wingedSun.position.set(0, 9.2, -39.7);
      wingedSun.scale.setScalar(1.38);
      gate.add(wingedSun);

      // Six towering Achaemenid Double-Bull Apadana Columns framing the Satrapal Court!
      for (const sx of [-1, 1]) {
        for (const cz of [-14, -23, -31]) {
          const apCol = createDoubleBullColumn(cz === -31 ? 11.8 : 10.6, pal);
          apCol.position.set(sx * (cz === -31 ? 7.8 : 9.4), cz === -31 ? 0.7 : 0, cz);
          gate.add(apCol);
        }

        // Flanking Palace Square Derafsh Shahbaz imperial banners on back wall (pivoted at top & clear of masonry)
        const wallBannerGeo = new THREE.PlaneGeometry(3.2, 3.2);
        wallBannerGeo.translate(0, -1.6, 0);
        const wallBanner = new THREE.Mesh(wallBannerGeo, bannerMat);
        wallBanner.position.set(sx * 9.8, 7.6 + 1.6, -39.42);
        wallBanner.userData.wallMounted = true;
        gate.add(wallBanner);
        worldBanners.push(wallBanner);

        // Two pairs of Persian Immortal Honor Guards lining the royal reception carpet
        for (const gz of [-11.5, -20.5]) {
          const guard = createImmortalHonorGuard(pal, tx, gz === -20.5);
          guard.group.position.set(sx * 5.2, 0, gz);
          guard.group.rotation.y = sx > 0 ? -Math.PI * 0.42 : Math.PI * 0.42;
          gate.add(guard.group);
          if (guard.bannerCloth) worldBanners.push(guard.bannerCloth);
        }

        // Blazing Achaemenid Fire-Altars illuminating the courtyard!
        for (const fz of [-15.5, -26.5]) {
          const altarBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.45, 1.5), pal.adobeTrim);
          altarBase.position.set(sx * 6.4, 0.22, fz);
          gate.add(altarBase);
          const altarShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.5, 8), pal.adobeTrim);
          altarShaft.position.set(sx * 6.4, 1.15, fz);
          gate.add(altarShaft);
          const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.46, 0.55, 10), pal.bronze);
          bowl.position.set(sx * 6.4, 2.1, fz);
          gate.add(bowl);
          const fGlow = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: tx.glow,
              color: 0xffb342,
              transparent: true,
              opacity: 0.95,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          );
          fGlow.position.set(sx * 6.4, 3.05, fz);
          fGlow.scale.set(3.4, 3.4, 1);
          gate.add(fGlow);
          sardisTorches.push(fGlow);
        }
      }

      // Carved Royal Marble Pedestal in front of the Satrap (world z = -1570) where the Seal & Daric gleam
      const pedBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 2.2), pal.adobeTrim);
      pedBase.position.set(0, 0.92, -24.5);
      gate.add(pedBase);
      const pedShaft = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.25, 1.5), pal.lapis);
      pedShaft.position.set(0, 1.75, -24.5);
      gate.add(pedShaft);
      const pedTop = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.22, 1.8), pal.gold);
      pedTop.position.set(0, 2.48, -24.5);
      gate.add(pedTop);

      // Lydian Acropolis Cliff & Citadel rising majestically behind the Sardis Apadana Palace
      const acropolis = new THREE.Mesh(new THREE.ConeGeometry(62, 54, 7), pal.rock);
      acropolis.position.set(0, 24, -92);
      gate.add(acropolis);

      const citadelKeep = new THREE.Mesh(new THREE.BoxGeometry(28, 12, 18), pal.adobeTrim);
      citadelKeep.position.set(0, 51, -92);
      gate.add(citadelKeep);
    }

    scene.add(gate);
  };
  buildImperialGate(26, false);
  buildImperialGate(-1546, true);

  // Satrap Artaphernes of Sardis standing proudly on the stepped Apadana terrace (world z = -1577.5)
  const satrap = createSatrapOfSardis(pal);
  satrap.root.position.set(0, 1.36, -1577.5);
  satrap.root.rotation.y = 0; // Faces +Z toward the arriving Royal Courier!
  scene.add(satrap.root);

  // 4B. Susa Royal Dispatch Dais — King Darius the Great personally hands the Royal Cylinder Seal & Gold Daric to the Courier!
  // Positioned cleanly on the left flank of Susa Plaza (x = -5.6, z = 6.2) so it never obstructs riding forward along -Z.
  const susaDais = new THREE.Group();
  susaDais.position.set(-5.8, 0, 6.2);
  scene.add(susaDais);

  // Stepped Susa limestone dais & crimson royal runner
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.5, 8.2), pal.adobeTrim);
  step1.position.set(0, 0.25, 0);
  step1.receiveShadow = true;
  step1.castShadow = true;
  susaDais.add(step1);

  const step2 = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, 5.4), pal.adobeTrim);
  step2.position.set(-0.3, 0.72, 0);
  step2.receiveShadow = true;
  step2.castShadow = true;
  susaDais.add(step2);

  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.1, 5.52), pal.gold);
  goldTrim.position.set(-0.3, 0.96, 0);
  susaDais.add(goldTrim);

  const carpet = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.04, 2.2), pal.crimson);
  carpet.position.set(0.3, 0.52, 0);
  susaDais.add(carpet);

  // Two monumental Apadana Double-Bull Columns framing King Darius at Susa!
  for (const dz of [-4.2, 4.2]) {
    const col = createDoubleBullColumn(10.8, pal);
    col.position.set(-1.7, 0, dz);
    col.rotation.y = Math.PI / 2;
    susaDais.add(col);
  }

  // Two Persian Immortal Honor Guards bearing real square Derafsh Shahbaz standards
  for (const dz of [-2.4, 2.4]) {
    const guard = createImmortalHonorGuard(pal, tx, true);
    guard.group.position.set(0.2, 0.5, dz);
    guard.group.rotation.y = Math.PI * 0.5;
    susaDais.add(guard.group);
    if (guard.bannerCloth) worldBanners.push(guard.bannerCloth);

    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.28, 1.1, 8), pal.bronze);
    br.position.set(1.75, 0.55, dz * 1.12);
    susaDais.add(br);
    const gl = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tx.glow,
        color: 0xffc055,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    gl.position.set(1.75, 1.55, dz * 1.12);
    gl.scale.set(2.4, 2.4, 1);
    susaDais.add(gl);
  }

  // King Darius the Great (Chapter II Hero Model) facing +X toward the mounted Courier at (0, 6)!
  const darius = createDariusDispatchHero(pal, tx);
  darius.root.position.set(0.55, 0.98, 0);
  darius.root.rotation.y = Math.PI * 0.5;
  susaDais.add(darius.root);

  // Sardis Gate Bronze & Iron Siege Portcullis (remains barred until the Rebel Captain is defeated!)
  const sardisGateBarrier = new THREE.Group();
  sardisGateBarrier.position.set(0, 0, -1543.5);
  for (let bx = -5.8; bx <= 5.8; bx += 1.45) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 8.8, 8), pal.smokedBronze);
    bar.position.set(bx, 4.4, 0);
    sardisGateBarrier.add(bar);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 6), pal.gold);
    tip.position.set(bx, 0.22, 0);
    tip.rotation.x = Math.PI;
    sardisGateBarrier.add(tip);
  }
  for (const by of [1.8, 4.4, 7.0]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.34, 0.36), pal.woodDark);
    beam.position.set(0, by, 0);
    sardisGateBarrier.add(beam);
    const rivetBand = new THREE.Mesh(new THREE.BoxGeometry(13.25, 0.12, 0.4), pal.gold);
    rivetBand.position.set(0, by, 0);
    sardisGateBarrier.add(rivetBand);
  }
  scene.add(sardisGateBarrier);

  // 5. Monumental Arched River Bridges (Tigris at z = -455, Euphrates at z = -898)
  const buildRiverCrossing = (zRiver: number) => {
    const water = new THREE.Mesh(new THREE.PlaneGeometry(340, 38), pal.water);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -0.08, zRiver);
    scene.add(water);
    waterMeshes.push(water);

    // Bridge stone deck cleanly abutting road ribbons (top at y = +0.04, zero Z-overlap!)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.36, 42), pal.flagstone);
    deck.position.set(0, -0.14, zRiver);
    deck.receiveShadow = true;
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

  // 6. InstancedMesh Sculptural Scenery (Multi-tier Persian Cypresses, Multi-frond Date Palms, Zagros Crags, Milestones)
  const cypressTrunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 2.2, 7);
  const cypressLowerGeo = new THREE.ConeGeometry(1.48, 5.2, 9);
  const cypressUpperGeo = new THREE.ConeGeometry(1.02, 5.8, 9);
  const cypressCoords: Array<[number, number, number]> = [];
  const palmCoords: Array<[number, number, number]> = [];
  const cragCoords: Array<[number, number, number, number]> = [];
  const milestoneCoords: Array<[number, number]> = [];

  for (let z = -10; z > -1530; z -= 14) {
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

  // Instanced Multi-Tier Sculpted Persian Cypresses
  const cyTrunks = new THREE.InstancedMesh(cypressTrunkGeo, pal.woodDark, cypressCoords.length);
  const cyLower = new THREE.InstancedMesh(cypressLowerGeo, pal.cypress, cypressCoords.length);
  const cyUpper = new THREE.InstancedMesh(cypressUpperGeo, pal.cypress, cypressCoords.length);
  cypressCoords.forEach(([x, z, s], i) => {
    dummy.position.set(x, 1.1 * s, z);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    cyTrunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 4.2 * s, z);
    dummy.updateMatrix();
    cyLower.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 7.1 * s, z);
    dummy.rotation.set(0, i * 0.7 + 0.4, 0);
    dummy.updateMatrix();
    cyUpper.setMatrixAt(i, dummy.matrix);
  });
  scene.add(cyTrunks, cyLower, cyUpper);

  // Instanced Multi-Frond Arched Date Palms (6 radiating arched fronds per tree)
  if (palmCoords.length > 0) {
    const pTrunks = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.22, 0.38, 6.8, 8),
      pal.wood,
      palmCoords.length
    );
    const frondGeo = new THREE.BoxGeometry(0.58, 0.08, 3.2);
    frondGeo.translate(0, 0, 1.5);
    const pFronds = new THREE.InstancedMesh(frondGeo, pal.palm, palmCoords.length * 6);
    let fIdx = 0;
    palmCoords.forEach(([x, z, s], i) => {
      dummy.position.set(x, 3.4 * s, z);
      dummy.rotation.set(0.05, i * 1.1, 0.04);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      pTrunks.setMatrixAt(i, dummy.matrix);

      for (let f = 0; f < 6; f++) {
        const ang = (f / 6) * Math.PI * 2 + i * 0.45;
        dummy.position.set(x, 6.75 * s, z);
        dummy.rotation.set(0.36 + (f % 2) * 0.14, ang, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        pFronds.setMatrixAt(fIdx++, dummy.matrix);
      }
    });
    scene.add(pTrunks, pFronds);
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

  // 7. Strictly Natural Jumpable Road Hazards (storm-felled logs, fallen boulders & mountain rockslides — zero man-made barriers!)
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
      halfW: kind === 'boulder' ? 1.95 : 2.35,
      height: kind === 'rockslide' ? 1.0 : 0.95,
      kind,
      mesh,
      cleared: false,
      hit: false,
    });
  };

  // Intro natural fallen tree trunk on Susa main road
  addObstacle(0, -56, 'log');

  // Fork 1 (Elamite Plains): Storm Pass (Left x = -12) has dense treacherous rockfalls; Caravan Road (Right x = +12) is smooth & fast
  addObstacle(-12.2, -152, 'boulder');
  addObstacle(-9.2, -178, 'rockslide');
  addObstacle(-14.2, -200, 'log');
  addObstacle(-11.4, -226, 'rockslide');
  addObstacle(-13.8, -252, 'boulder');
  addObstacle(-10.2, -274, 'rockslide');
  addObstacle(12.0, -214, 'boulder');

  // Zagros Main Approach
  addObstacle(-1.2, -422, 'log');
  addObstacle(1.0, -492, 'rockslide');

  // Fork 2 (Zagros Rainstorm): Storm Pass (Left x = -12) has heavy mountain landslides; Caravan Road (Right x = +12) stays clear & fast
  addObstacle(-11.8, -564, 'rockslide');
  addObstacle(-14.4, -592, 'boulder');
  addObstacle(-9.6, -618, 'log');
  addObstacle(-12.8, -646, 'rockslide');
  addObstacle(-10.2, -674, 'boulder');
  addObstacle(-14.0, -704, 'rockslide');
  addObstacle(-11.4, -734, 'log');
  addObstacle(12.4, -662, 'log');

  // Fork 3 (Anatolian Night Fog): Storm Pass (Left x = -12) has fog-shrouded landslides; Caravan Road (Right x = +12) stays clear & fast
  addObstacle(-12.0, -994, 'rockslide');
  addObstacle(-9.4, -1022, 'boulder');
  addObstacle(-14.2, -1050, 'log');
  addObstacle(-11.6, -1078, 'rockslide');
  addObstacle(-13.8, -1108, 'boulder');
  addObstacle(-9.8, -1134, 'rockslide');
  addObstacle(-12.4, -1160, 'log');
  addObstacle(11.8, -1086, 'boulder');

  // Final Sardis Dawn Sprint natural stormfall hazards
  addObstacle(0.4, -1352, 'boulder');
  addObstacle(-0.8, -1445, 'log');

  // 8. 3D Gold Daric Coin & Darius Cylinder Seal Showcase hovering directly above the Sardis Palace Pedestal!
  const showcase = createDaricAndSealShowcase(pal, tx);
  showcase.group.position.set(0, 4.15, -1570.5);
  scene.add(showcase.group);

  return {
    chaparkhanehs,
    obstacles,
    showcase,
    darius,
    satrap,
    sardisGateBarrier,
    waterMeshes,
    worldBanners,
    sardisTorches,
  };
}
