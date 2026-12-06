import * as THREE from 'three';
import type { IndusTextures } from './indusTextures';

export interface ElephantRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  trunkSegs: [THREE.Group, THREE.Group, THREE.Group];
  earL: THREE.Mesh;
  earR: THREE.Mesh;
  legs: [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  howdahGroup: THREE.Group;
  pennant: THREE.Mesh;
  rajaRider?: THREE.Group;
  hpBarFill: THREE.Mesh;
  panicBarFill: THREE.Mesh;
  barGroup: THREE.Group;
  fireGlow: THREE.Sprite;
  hitMeshes: THREE.Mesh[];
}

export interface IndianWarriorRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armR: THREE.Group;
  armL: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  weapon: THREE.Object3D;
  shield?: THREE.Object3D;
  hpBarFill: THREE.Mesh;
  barGroup: THREE.Group;
  hitMeshes: THREE.Mesh[];
}

export interface IndusImmortalRig {
  root: THREE.Group;
  torso: THREE.Group;
  armR: THREE.Group;
  armL: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  shield: THREE.Group;
  spear: THREE.Group;
}

export interface BambooTowerRig {
  root: THREE.Group;
  pivot: THREE.Group;
  jarMesh: THREE.Mesh;
  fireSprites: THREE.Sprite[];
  archerPosOffsets: THREE.Vector3[];
}

export interface OilJarRig {
  root: THREE.Group;
  jarMesh: THREE.Mesh;
  wickGlow: THREE.Sprite;
}

export interface FireBrazierRig {
  root: THREE.Group;
  flame1: THREE.Mesh;
  flame2: THREE.Mesh;
  glow: THREE.Sprite;
}

export interface ScylaxShipRig {
  root: THREE.Group;
  sail: THREE.Mesh;
  oarsL: THREE.Group;
  oarsR: THREE.Group;
  flagMesh: THREE.Mesh;
}

export interface ApadanaShowcaseRig {
  root: THREE.Group;
  tabletGroup: THREE.Group;
  stoneBox: THREE.Group;
  glowLight: THREE.PointLight;
}

function makeBarPair(width: number, yPos: number, includePanic: boolean): {
  barGroup: THREE.Group;
  hpBarFill: THREE.Mesh;
  panicBarFill: THREE.Mesh;
} {
  const barGroup = new THREE.Group();
  barGroup.position.set(0, yPos, 0);

  // HP background + fill
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(width, 0.22),
    new THREE.MeshBasicMaterial({ color: 0x160a08, side: THREE.DoubleSide }),
  );
  barGroup.add(hpBg);

  const hpFillGeo = new THREE.PlaneGeometry(width - 0.06, 0.14);
  hpFillGeo.translate((width - 0.06) / 2, 0, 0);
  const hpBarFill = new THREE.Mesh(
    hpFillGeo,
    new THREE.MeshBasicMaterial({ color: 0xd93829, side: THREE.DoubleSide }),
  );
  hpBarFill.position.set(-(width - 0.06) / 2, 0, 0.01);
  barGroup.add(hpBarFill);

  // Panic bar below HP (only visible for elephants)
  const panicFillGeo = new THREE.PlaneGeometry(width - 0.06, 0.13);
  panicFillGeo.translate((width - 0.06) / 2, 0, 0);
  const panicBarFill = new THREE.Mesh(
    panicFillGeo,
    new THREE.MeshBasicMaterial({ color: 0xffa629, side: THREE.DoubleSide }),
  );
  if (includePanic) {
    const pBg = new THREE.Mesh(
      new THREE.PlaneGeometry(width, 0.19),
      new THREE.MeshBasicMaterial({ color: 0x1b1206, side: THREE.DoubleSide }),
    );
    pBg.position.set(0, -0.26, 0);
    barGroup.add(pBg);
    panicBarFill.position.set(-(width - 0.06) / 2, -0.26, 0.01);
    panicBarFill.scale.x = 0.001;
    barGroup.add(panicBarFill);
  }

  return { barGroup, hpBarFill, panicBarFill };
}

/**
 * High-detail articulated Indian War Elephant with bronze/gilded armor,
 * crimson-gold brocade caparison, timber battlement howdah, hung shields,
 * mahout driver, bamboo-bow crew (or Raja of Hindush on Royal boss elephant),
 * animated trunk, flapping ears, and 4 striding pillar legs.
 */
export function createWarElephantRig(tex: IndusTextures, isRoyalBoss: boolean): ElephantRig {
  const s = isRoyalBoss ? 1.24 : 1.0;
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const regHit = (m: THREE.Mesh) => {
    hitMeshes.push(m);
    return m;
  };

  // Contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8 * s, 6.2 * s),
    new THREE.MeshBasicMaterial({
      map: tex.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  const hideMat = new THREE.MeshStandardMaterial({
    map: tex.elephantHide,
    bumpMap: tex.elephantBump,
    bumpScale: 0.09,
    color: isRoyalBoss ? 0x62656b : 0x727477,
    roughness: 0.88,
    metalness: 0.04,
  });

  const armorMat = new THREE.MeshStandardMaterial({
    color: isRoyalBoss ? 0xd9a838 : 0x8a6d43,
    roughness: isRoyalBoss ? 0.32 : 0.44,
    metalness: isRoyalBoss ? 0.82 : 0.68,
  });

  const caparisonMat = new THREE.MeshStandardMaterial({
    map: tex.caparison,
    roughness: 0.72,
    metalness: 0.14,
  });

  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecd6,
    roughness: 0.34,
    metalness: 0.05,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a1e,
    roughness: 0.82,
    metalness: 0.08,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6bc4f,
    roughness: 0.28,
    metalness: 0.86,
  });

  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 2.35 * s, 0);
  root.add(bodyGroup);

  // Sculpted muscular barrel torso (+Z is forward)
  const mainBarrel = regHit(new THREE.Mesh(new THREE.SphereGeometry(1.38 * s, 16, 12), hideMat));
  mainBarrel.scale.set(0.95, 0.92, 1.58);
  mainBarrel.castShadow = true;
  mainBarrel.receiveShadow = true;
  bodyGroup.add(mainBarrel);

  // Broad muscular shoulders & sloped rump
  const shoulders = regHit(new THREE.Mesh(new THREE.SphereGeometry(1.18 * s, 14, 10), hideMat));
  shoulders.position.set(0, 0.18 * s, 1.12 * s);
  shoulders.scale.set(1.02, 1.05, 0.92);
  shoulders.castShadow = true;
  bodyGroup.add(shoulders);

  const rump = regHit(new THREE.Mesh(new THREE.SphereGeometry(1.12 * s, 14, 10), hideMat));
  rump.position.set(0, -0.04 * s, -1.25 * s);
  rump.scale.set(0.96, 0.95, 1.0);
  bodyGroup.add(rump);

  // Tail with tufted tip
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.04 * s, 1.15 * s, 6), hideMat);
  tail.position.set(0, -0.32 * s, -2.32 * s);
  tail.rotation.x = 0.38;
  bodyGroup.add(tail);

  // Draped Crimson & Gold Caparison Blanket over torso flanks
  const blanketTop = new THREE.Mesh(new THREE.CylinderGeometry(1.32 * s, 1.38 * s, 2.55 * s, 14, 1, true, -Math.PI * 0.72, Math.PI * 1.44), caparisonMat);
  blanketTop.rotation.x = Math.PI / 2;
  blanketTop.position.set(0, 0.08 * s, -0.05 * s);
  blanketTop.scale.set(1.04, 1.0, 0.98);
  bodyGroup.add(blanketTop);

  // Armored chest apron / pectoral plate
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(1.65 * s, 1.08 * s, 0.32 * s), armorMat);
  chestPlate.position.set(0, -0.22 * s, 2.02 * s);
  chestPlate.rotation.x = 0.22;
  bodyGroup.add(chestPlate);

  // --- SCULPTED HEAD, EARS, TUSKS & ARTICULATED TRUNK ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.45 * s, 2.18 * s);
  bodyGroup.add(headGroup);

  const cranium = regHit(new THREE.Mesh(new THREE.SphereGeometry(0.92 * s, 14, 12), hideMat));
  cranium.scale.set(0.95, 1.08, 1.02);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Twin upper dome bosses characteristic of Asian/Indian elephants
  for (const side of [-1, 1]) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 10, 8), hideMat);
    dome.position.set(side * 0.28 * s, 0.56 * s, -0.06 * s);
    headGroup.add(dome);
  }

  // Riveted bronze/gold forehead chamfron armor plate
  const chamfron = new THREE.Mesh(new THREE.BoxGeometry(0.98 * s, 1.24 * s, 0.22 * s), armorMat);
  chamfron.position.set(0, 0.14 * s, 0.84 * s);
  chamfron.rotation.x = -0.18;
  headGroup.add(chamfron);

  // Sun-crest boss on forehead armor
  const foreheadCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * s, 0.28 * s, 0.12 * s, 10), goldMat);
  foreheadCrest.rotation.x = Math.PI / 2 - 0.18;
  foreheadCrest.position.set(0, 0.34 * s, 0.96 * s);
  headGroup.add(foreheadCrest);

  // Fierce eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: isRoyalBoss ? 0xffbb44 : 0x1b120b });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.09 * s, 8, 6), eyeMat);
    eye.position.set(side * 0.62 * s, 0.1 * s, 0.66 * s);
    headGroup.add(eye);
  }

  // Large flapping ears
  const earGeo = new THREE.SphereGeometry(0.76 * s, 10, 8);
  earGeo.scale(0.14, 1.05, 0.86);
  const earL = new THREE.Mesh(earGeo, hideMat);
  earL.position.set(0.94 * s, 0.16 * s, -0.14 * s);
  earL.rotation.y = 0.45;
  headGroup.add(earL);

  const earR = new THREE.Mesh(earGeo, hideMat);
  earR.position.set(-0.94 * s, 0.16 * s, -0.14 * s);
  earR.rotation.y = -0.45;
  headGroup.add(earR);

  // Dramatic curved ivory war tusks with gold/bronze combat sheaths
  for (const side of [-1, 1]) {
    const tuskCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.42 * s, -0.44 * s, 0.56 * s),
      new THREE.Vector3(side * 0.58 * s, -0.68 * s, 1.38 * s),
      new THREE.Vector3(side * 0.52 * s, -0.32 * s, 2.18 * s),
      new THREE.Vector3(side * 0.42 * s, 0.24 * s, 2.52 * s),
    ]);
    const tusk = new THREE.Mesh(new THREE.TubeGeometry(tuskCurve, 12, 0.11 * s, 8, false), ivoryMat);
    tusk.castShadow = true;
    headGroup.add(tusk);

    // Gilded war-blade tip on each tusk
    const sheath = new THREE.Mesh(new THREE.ConeGeometry(0.125 * s, 0.56 * s, 8), goldMat);
    sheath.position.set(side * 0.41 * s, 0.34 * s, 2.58 * s);
    sheath.rotation.x = 0.56;
    headGroup.add(sheath);
  }

  // Multi-segment articulated swinging trunk
  const trunk1 = new THREE.Group();
  trunk1.position.set(0, -0.34 * s, 0.82 * s);
  headGroup.add(trunk1);
  const tMesh1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * s, 0.23 * s, 0.92 * s, 9), hideMat);
  tMesh1.position.set(0, -0.42 * s, 0.16 * s);
  tMesh1.rotation.x = 0.28;
  trunk1.add(tMesh1);

  const trunk2 = new THREE.Group();
  trunk2.position.set(0, -0.82 * s, 0.32 * s);
  trunk1.add(trunk2);
  const tMesh2 = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.16 * s, 0.86 * s, 9), hideMat);
  tMesh2.position.set(0, -0.4 * s, 0.08 * s);
  tMesh2.rotation.x = 0.12;
  trunk2.add(tMesh2);

  const trunk3 = new THREE.Group();
  trunk3.position.set(0, -0.8 * s, 0.14 * s);
  trunk2.add(trunk3);
  const tMesh3 = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * s, 0.1 * s, 0.72 * s, 8), hideMat);
  tMesh3.position.set(0, -0.34 * s, 0.02 * s);
  tMesh3.rotation.x = -0.18;
  trunk3.add(tMesh3);

  // --- 4 ARTICULATED PILLAR LEGS ---
  const legOffsets: Array<[number, number]> = [
    [0.74 * s, 1.15 * s],
    [-0.74 * s, 1.15 * s],
    [0.72 * s, -1.12 * s],
    [-0.72 * s, -1.12 * s],
  ];
  const legs = legOffsets.map(([lx, lz]) => {
    const lg = new THREE.Group();
    lg.position.set(lx, 1.85 * s, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.39 * s, 0.34 * s, 1.12 * s, 10), hideMat);
    upper.position.y = -0.52 * s;
    upper.castShadow = true;
    lg.add(upper);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.33 * s, 0.38 * s, 0.86 * s, 10), hideMat);
    lower.position.y = -1.42 * s;
    lower.castShadow = true;
    lg.add(lower);

    // Bronze ankle guard band
    const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.37 * s, 0.39 * s, 0.34 * s, 10), armorMat);
    greave.position.y = -1.36 * s;
    lg.add(greave);

    root.add(lg);
    return lg;
  }) as [THREE.Group, THREE.Group, THREE.Group, THREE.Group];

  // --- TIMBER BATTLEMENT HOWDAH + MAHOUT + ARCHERS / RAJA ---
  const howdahGroup = new THREE.Group();
  howdahGroup.position.set(0, 1.28 * s, -0.06 * s);
  bodyGroup.add(howdahGroup);

  const howdahBase = regHit(new THREE.Mesh(new THREE.BoxGeometry(1.88 * s, 0.34 * s, 2.38 * s), woodMat));
  howdahBase.castShadow = true;
  howdahGroup.add(howdahBase);

  // Battlement parapet walls with gilded trim
  const wallGeoSide = new THREE.BoxGeometry(0.14 * s, 0.96 * s, 2.38 * s);
  const wallGeoFront = new THREE.BoxGeometry(1.88 * s, 0.96 * s, 0.14 * s);
  for (const side of [-1, 1]) {
    const w = regHit(new THREE.Mesh(wallGeoSide, woodMat));
    w.position.set(side * 0.88 * s, 0.56 * s, 0);
    howdahGroup.add(w);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.18 * s, 0.12 * s, 2.42 * s), goldMat);
    trim.position.set(side * 0.88 * s, 1.04 * s, 0);
    howdahGroup.add(trim);

    // Ornate round Indian dhal shields mounted along the howdah flanks
    for (const sz of [-0.62 * s, 0.58 * s]) {
      const dhal = new THREE.Mesh(new THREE.CylinderGeometry(0.36 * s, 0.36 * s, 0.08 * s, 12), armorMat);
      dhal.rotation.z = Math.PI / 2;
      dhal.position.set(side * 0.99 * s, 0.55 * s, sz);
      howdahGroup.add(dhal);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.11 * s, 8, 6), goldMat);
      boss.position.set(side * 1.04 * s, 0.55 * s, sz);
      howdahGroup.add(boss);
    }
  }
  for (const dir of [-1, 1]) {
    const wf = regHit(new THREE.Mesh(wallGeoFront, woodMat));
    wf.position.set(0, 0.56 * s, dir * 1.12 * s);
    howdahGroup.add(wf);
  }

  // Corner wooden posts & saffron war pennant
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3f2410, roughness: 0.78 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.06 * s, 2.6 * s, 6), poleMat);
  pole.position.set(0.84 * s, 1.85 * s, -1.04 * s);
  howdahGroup.add(pole);

  const pennantMat = new THREE.MeshStandardMaterial({
    color: isRoyalBoss ? 0xd92626 : 0xe87b1e,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const pennant = new THREE.Mesh(new THREE.PlaneGeometry(1.15 * s, 0.64 * s), pennantMat);
  pennant.position.set(0.84 * s, 2.72 * s, -1.62 * s);
  pennant.rotation.y = Math.PI / 2;
  howdahGroup.add(pennant);

  // Royal crimson-and-gold umbrella parasol (Chatra) on the Boss Elephant
  if (isRoyalBoss) {
    const parasolPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.065 * s, 2.9 * s, 8), goldMat);
    parasolPole.position.set(-0.62 * s, 1.95 * s, -0.78 * s);
    howdahGroup.add(parasolPole);

    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.48 * s, 0.58 * s, 14, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xb81919, roughness: 0.6, side: THREE.DoubleSide }),
    );
    canopy.position.set(-0.62 * s, 3.36 * s, -0.78 * s);
    howdahGroup.add(canopy);

    const fringe = new THREE.Mesh(new THREE.TorusGeometry(1.46 * s, 0.06 * s, 6, 16), goldMat);
    fringe.rotation.x = Math.PI / 2;
    fringe.position.set(-0.62 * s, 3.06 * s, -0.78 * s);
    howdahGroup.add(fringe);
  }

  // --- MAHOUT DRIVER perched on the elephant's neck ---
  const skinMat = new THREE.MeshStandardMaterial({ color: 0x7c4f31, roughness: 0.72 });
  const dhotiMat = new THREE.MeshStandardMaterial({ color: 0xf0eadb, roughness: 0.85 });
  const turbanMat = new THREE.MeshStandardMaterial({ color: isRoyalBoss ? 0xd92626 : 0xf4eee0, roughness: 0.8 });

  const mahout = new THREE.Group();
  mahout.position.set(0, 0.92 * s, 1.48 * s);
  bodyGroup.add(mahout);
  const mTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.2 * s, 0.62 * s, 8), skinMat);
  mTorso.position.y = 0.34 * s;
  mahout.add(mTorso);
  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.18 * s, 8, 8), skinMat);
  mHead.position.y = 0.78 * s;
  mahout.add(mHead);
  const mTurban = new THREE.Mesh(new THREE.TorusGeometry(0.16 * s, 0.08 * s, 6, 10), turbanMat);
  mTurban.rotation.x = Math.PI / 2;
  mTurban.position.y = 0.88 * s;
  mahout.add(mTurban);
  // Hooked iron ankus goad
  const ankus = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * s, 0.025 * s, 0.85 * s, 6), armorMat);
  ankus.position.set(0.26 * s, 0.56 * s, 0.28 * s);
  ankus.rotation.x = 0.7;
  mahout.add(ankus);

  // Crew inside howdah: Raja on Boss Elephant, or 2 Indian bamboo archers on standard war elephants
  let rajaRider: THREE.Group | undefined;
  if (isRoyalBoss) {
    rajaRider = new THREE.Group();
    rajaRider.position.set(0, 0.25 * s, 0.05 * s);
    const rTunic = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32 * s, 0.38 * s, 1.05 * s, 10),
      new THREE.MeshStandardMaterial({ color: 0x1e5c45, roughness: 0.58 }),
    );
    rTunic.position.y = 0.62 * s;
    rajaRider.add(rTunic);
    const rSash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34 * s, 0.36 * s, 0.24 * s, 10),
      new THREE.MeshStandardMaterial({ color: 0xc21c1c, roughness: 0.62 }),
    );
    rSash.position.y = 0.48 * s;
    rajaRider.add(rSash);
    const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 10, 8), skinMat);
    rHead.position.y = 1.32 * s;
    rajaRider.add(rHead);
    const rTurban = new THREE.Mesh(new THREE.SphereGeometry(0.25 * s, 10, 8), goldMat);
    rTurban.scale.set(1.0, 0.78, 1.05);
    rTurban.position.y = 1.48 * s;
    rajaRider.add(rTurban);
    const rPlume = new THREE.Mesh(
      new THREE.ConeGeometry(0.08 * s, 0.38 * s, 6),
      new THREE.MeshStandardMaterial({ color: 0xf8f1dc, roughness: 0.7 }),
    );
    rPlume.position.set(0, 1.76 * s, 0.06 * s);
    rajaRider.add(rPlume);
    howdahGroup.add(rajaRider);
  } else {
    for (const az of [-0.45 * s, 0.45 * s]) {
      const arch = new THREE.Group();
      arch.position.set(az > 0 ? 0.32 * s : -0.32 * s, 0.22 * s, az);
      const aBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.22 * s, 0.74 * s, 8), skinMat);
      aBody.position.y = 0.46 * s;
      arch.add(aBody);
      const aWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.24 * s, 0.32 * s, 8), dhotiMat);
      aWrap.position.y = 0.2 * s;
      arch.add(aWrap);
      const aHead = new THREE.Mesh(new THREE.SphereGeometry(0.17 * s, 8, 8), skinMat);
      aHead.position.y = 0.96 * s;
      arch.add(aHead);
      const aTurb = new THREE.Mesh(new THREE.TorusGeometry(0.15 * s, 0.07 * s, 6, 8), turbanMat);
      aTurb.rotation.x = Math.PI / 2;
      aTurb.position.y = 1.06 * s;
      arch.add(aTurb);
      howdahGroup.add(arch);
    }
  }

  // Fire panic glow sprite (visible when panicked or scorched)
  const fireGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glow,
      color: 0xff8c24,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  fireGlow.scale.set(4.6 * s, 4.6 * s, 1);
  fireGlow.position.set(0, 2.8 * s, 0.4 * s);
  root.add(fireGlow);

  // World-space HP + Panic Meter bar floating above the howdah
  const { barGroup, hpBarFill, panicBarFill } = makeBarPair(2.8 * s, 5.55 * s, true);
  root.add(barGroup);

  return {
    root,
    bodyGroup,
    headGroup,
    trunkSegs: [trunk1, trunk2, trunk3],
    earL,
    earR,
    legs,
    howdahGroup,
    pennant,
    rajaRider,
    hpBarFill,
    panicBarFill,
    barGroup,
    fireGlow,
    hitMeshes,
  };
}

/**
 * Procedurally sculpted ancient Indian warriors inspired by reference artworks:
 * - 'spearman': bare bronzed torso with leather cross-straps, white cotton dhoti, turban, spear, tall lotus wicker shield
 * - 'archer': white/crimson turban, white dhoti, leather quiver, tall curved bamboo longbow
 * - 'raja': Boss Phase 2 on foot — plumed royal turban, emerald & gold brocade tunic, flowing crimson sash, curved Khanda broadsword, ornate round dhal shield
 */
export function createIndianWarriorRig(
  tex: IndusTextures,
  role: 'spearman' | 'archer' | 'raja',
): IndianWarriorRig {
  const isRaja = role === 'raja';
  const s = isRaja ? 1.18 : 1.0;
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const regHit = (m: THREE.Mesh) => {
    hitMeshes.push(m);
    return m;
  };

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15 * s, 1.15 * s),
    new THREE.MeshBasicMaterial({ map: tex.contactShadow, transparent: true, depthWrite: false, opacity: 0.65 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0x7b4c2d, roughness: 0.72 });
  const dhotiMat = new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.85 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x5c361a, roughness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6bb4c, roughness: 0.32, metalness: 0.82 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xc2c8ce, roughness: 0.34, metalness: 0.86 });
  const turbanColor = isRaja ? 0xe8c468 : role === 'archer' ? 0xb52420 : 0xf4efe2;
  const turbanMat = new THREE.MeshStandardMaterial({ color: turbanColor, roughness: 0.78 });

  // Legs
  const makeLeg = (x: number) => {
    const lg = new THREE.Group();
    lg.position.set(x * s, 0.82 * s, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.095 * s, 0.44 * s, 8), dhotiMat);
    thigh.position.y = -0.2 * s;
    lg.add(thigh);
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085 * s, 0.072 * s, 0.42 * s, 8),
      isRaja ? leatherMat : skinMat,
    );
    shin.position.y = -0.6 * s;
    lg.add(shin);
    root.add(lg);
    return lg;
  };
  const legL = makeLeg(0.14);
  const legR = makeLeg(-0.14);

  // Torso
  const torso = new THREE.Group();
  torso.position.set(0, 0.86 * s, 0);
  root.add(torso);

  if (isRaja) {
    // Embroidered emerald-teal brocade royal tunic + crimson flowing waist sash
    const tunicMat = new THREE.MeshStandardMaterial({ color: 0x1a5440, roughness: 0.56, metalness: 0.14 });
    const chest = regHit(new THREE.Mesh(new THREE.CylinderGeometry(0.27 * s, 0.24 * s, 0.68 * s, 10), tunicMat));
    chest.position.y = 0.36 * s;
    chest.castShadow = true;
    torso.add(chest);

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.36 * s, 0.46 * s, 10), tunicMat);
    skirt.position.y = -0.14 * s;
    torso.add(skirt);

    const sash = new THREE.Mesh(
      new THREE.CylinderGeometry(0.265 * s, 0.27 * s, 0.18 * s, 10),
      new THREE.MeshStandardMaterial({ color: 0xbd1d24, roughness: 0.64 }),
    );
    sash.position.y = 0.08 * s;
    torso.add(sash);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19 * s, 0.045 * s, 6, 12), goldMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.66 * s;
    torso.add(collar);
  } else {
    // Authentic Hindush bare chest with leather cross-straps, gold medallion & white dhoti kilt
    const chest = regHit(new THREE.Mesh(new THREE.CylinderGeometry(0.23 * s, 0.19 * s, 0.62 * s, 10), skinMat));
    chest.position.y = 0.34 * s;
    chest.castShadow = true;
    torso.add(chest);

    // Cross-straps
    for (const rot of [0.55, -0.55]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06 * s, 0.66 * s, 0.42 * s), leatherMat);
      strap.position.y = 0.35 * s;
      strap.rotation.z = rot;
      torso.add(strap);
    }
    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.065 * s, 0.065 * s, 0.04 * s, 8), goldMat);
    medallion.rotation.x = Math.PI / 2;
    medallion.position.set(0, 0.38 * s, 0.22 * s);
    torso.add(medallion);

    // Draped white dhoti wrap
    const dhoti = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.28 * s, 0.48 * s, 10), dhotiMat);
    dhoti.position.y = -0.12 * s;
    torso.add(dhoti);
  }

  // Head + beard + turban
  const head = new THREE.Group();
  head.position.set(0, 0.78 * s, 0);
  torso.add(head);

  const skull = regHit(new THREE.Mesh(new THREE.SphereGeometry(0.165 * s, 10, 8), skinMat));
  head.add(skull);

  const beard = new THREE.Mesh(
    new THREE.SphereGeometry(0.13 * s, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0x161210, roughness: 0.92 }),
  );
  beard.position.set(0, -0.07 * s, 0.09 * s);
  beard.scale.set(0.95, 0.85, 0.72);
  head.add(beard);

  const turban = new THREE.Mesh(new THREE.SphereGeometry(0.195 * s, 10, 8), turbanMat);
  turban.scale.set(1.06, 0.76, 1.08);
  turban.position.set(0, 0.1 * s, -0.01 * s);
  head.add(turban);

  if (isRaja) {
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.055 * s, 0), new THREE.MeshBasicMaterial({ color: 0xff4444 }));
    jewel.position.set(0, 0.14 * s, 0.19 * s);
    head.add(jewel);
    const plume = new THREE.Mesh(
      new THREE.ConeGeometry(0.06 * s, 0.34 * s, 6),
      new THREE.MeshStandardMaterial({ color: 0xfff5db, roughness: 0.6 }),
    );
    plume.position.set(0, 0.34 * s, 0.06 * s);
    plume.rotation.x = -0.15;
    head.add(plume);
  }

  // Arms
  const armMat = isRaja ? new THREE.MeshStandardMaterial({ color: 0x1a5440, roughness: 0.56 }) : skinMat;
  const armR = new THREE.Group();
  armR.position.set(-0.29 * s, 0.58 * s, 0);
  torso.add(armR);
  const armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.072 * s, 0.062 * s, 0.54 * s, 8), armMat);
  armRMesh.position.y = -0.24 * s;
  armR.add(armRMesh);

  const armL = new THREE.Group();
  armL.position.set(0.29 * s, 0.58 * s, 0);
  torso.add(armL);
  const armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.072 * s, 0.062 * s, 0.54 * s, 8), armMat);
  armLMesh.position.y = -0.24 * s;
  armL.add(armLMesh);

  let weapon: THREE.Object3D;
  let shield: THREE.Object3D | undefined;

  if (role === 'spearman') {
    const spear = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 2.35, 6), leatherMat);
    shaft.position.y = 0.4;
    spear.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 6), steelMat);
    tip.position.y = 1.65;
    spear.add(tip);
    spear.rotation.x = Math.PI * 0.42;
    spear.position.set(0, -0.46, 0.16);
    armR.add(spear);
    weapon = spear;

    // Iconic tall rectangular lotus-painted wicker tower shield (image_e2bad167.png)
    const towerShield = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 1.28, 0.06),
      new THREE.MeshStandardMaterial({ map: tex.wickerShield, roughness: 0.82 }),
    );
    towerShield.position.set(0.12, -0.26, 0.24);
    towerShield.rotation.y = 0.28;
    towerShield.castShadow = true;
    armL.add(towerShield);
    shield = towerShield;
  } else if (role === 'archer') {
    // Tall curved Indian bamboo longbow
    const bowGroup = new THREE.Group();
    const bowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.82, -0.14),
      new THREE.Vector3(0, -0.35, 0.16),
      new THREE.Vector3(0, 0.35, 0.16),
      new THREE.Vector3(0, 0.82, -0.14),
    ]);
    const bowWood = new THREE.Mesh(
      new THREE.TubeGeometry(bowCurve, 12, 0.025, 6, false),
      new THREE.MeshStandardMaterial({ map: tex.bamboo, roughness: 0.72 }),
    );
    bowGroup.add(bowWood);
    const stringMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.005, 1.62, 4),
      new THREE.MeshBasicMaterial({ color: 0xe8dec2 }),
    );
    stringMesh.position.set(0, 0, -0.14);
    bowGroup.add(stringMesh);
    bowGroup.position.set(0.05, -0.34, 0.32);
    armL.add(bowGroup);
    weapon = bowGroup;

    // Quiver on back
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.56, 8), leatherMat);
    quiver.position.set(-0.14, 0.42, -0.22);
    quiver.rotation.z = -0.32;
    torso.add(quiver);
  } else {
    // Raja of Hindush: Broad Indian Khanda Sword + Ornate Gold-Boss Round Dhal Shield
    const sword = new THREE.Group();
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.026 * s, 0.03 * s, 0.24 * s, 6), goldMat);
    sword.add(hilt);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.045 * s, 0.06 * s), goldMat);
    guard.position.y = 0.12 * s;
    sword.add(guard);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.095 * s, 1.04 * s, 0.024 * s), steelMat);
    blade.position.y = 0.64 * s;
    sword.add(blade);
    sword.rotation.x = Math.PI * 0.42;
    sword.position.set(0, -0.46 * s, 0.14 * s);
    armR.add(sword);
    weapon = sword;

    const dhalGroup = new THREE.Group();
    const dhalDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 * s, 0.42 * s, 0.06 * s, 16),
      new THREE.MeshStandardMaterial({ color: 0x3b4852, roughness: 0.38, metalness: 0.72 }),
    );
    dhalDisc.rotation.x = Math.PI / 2;
    dhalGroup.add(dhalDisc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.41 * s, 0.032 * s, 6, 16), goldMat);
    dhalGroup.add(rim);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.13 * s, 10, 8), goldMat);
    boss.position.z = 0.04 * s;
    dhalGroup.add(boss);
    dhalGroup.position.set(0.14 * s, -0.32 * s, 0.24 * s);
    armL.add(dhalGroup);
    shield = dhalGroup;
  }

  const { barGroup, hpBarFill } = makeBarPair(isRaja ? 1.5 : 0.95, 2.25 * s, false);
  if (isRaja) barGroup.visible = false; // Boss uses top-center HUD bar
  root.add(barGroup);

  return {
    root,
    torso,
    head,
    armR,
    armL,
    legL,
    legR,
    weapon,
    shield,
    hpBarFill,
    barGroup,
    hitMeshes,
  };
}

/**
 * Active Vanguard Persian Immortals (8 soldiers obeying 1: Shield Wall, 2: Split Gap, 3: Charge)
 */
export function createIndusImmortalRig(tex: IndusTextures): IndusImmortalRig {
  const root = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 1.1),
    new THREE.MeshBasicMaterial({ map: tex.contactShadow, transparent: true, depthWrite: false, opacity: 0.6 }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  const lapisMat = new THREE.MeshStandardMaterial({ color: 0x1a3875, roughness: 0.68 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x991e22, roughness: 0.66 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6bc4e, roughness: 0.3, metalness: 0.86 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc2936b, roughness: 0.72 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xd0d6dc, roughness: 0.3, metalness: 0.88 });

  const makeLeg = (x: number) => {
    const lg = new THREE.Group();
    lg.position.set(x, 0.78, 0);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.78, 8), crimsonMat);
    mesh.position.y = -0.39;
    lg.add(mesh);
    root.add(lg);
    return lg;
  };
  const legL = makeLeg(0.14);
  const legR = makeLeg(-0.14);

  const torso = new THREE.Group();
  torso.position.set(0, 0.82, 0);
  root.add(torso);

  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.92, 10), lapisMat);
  robe.position.y = 0.28;
  robe.castShadow = true;
  torso.add(robe);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.27, 0.14, 10), goldMat);
  belt.position.y = 0.08;
  torso.add(belt);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), skinMat);
  head.position.y = 0.88;
  torso.add(head);

  // Fluted Achaemenid tiara / kidaris helm
  const tiara = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.24, 10), goldMat);
  tiara.position.y = 1.05;
  torso.add(tiara);

  const armR = new THREE.Group();
  armR.position.set(-0.28, 0.58, 0);
  torso.add(armR);
  const armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.52, 8), lapisMat);
  armRMesh.position.y = -0.24;
  armR.add(armRMesh);

  // Persian gilded apple-butt spear
  const spear = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 2.3, 6), new THREE.MeshStandardMaterial({ color: 0x4f3018, roughness: 0.78 }));
  shaft.position.y = 0.35;
  spear.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.32, 6), steelMat);
  tip.position.y = 1.56;
  spear.add(tip);
  const appleButt = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), goldMat);
  appleButt.position.y = -0.82;
  spear.add(appleButt);
  spear.rotation.x = Math.PI * 0.42;
  spear.position.set(0, -0.45, 0.16);
  armR.add(spear);

  const armL = new THREE.Group();
  armL.position.set(0.28, 0.58, 0);
  torso.add(armL);
  const armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.52, 8), lapisMat);
  armLMesh.position.y = -0.24;
  armL.add(armLMesh);

  // Achaemenid notched shield
  const shield = new THREE.Group();
  const shieldBody = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.02, 0.06), crimsonMat);
  shield.add(shieldBody);
  const shieldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.06, 0.04), goldMat);
  shieldTrim.position.z = -0.01;
  shield.add(shieldTrim);
  const shieldBoss = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), goldMat);
  shieldBoss.position.z = 0.04;
  shield.add(shieldBoss);
  shield.position.set(0.12, -0.28, 0.28);
  armL.add(shield);

  return { root, torso, armR, armL, legL, legR, shield, spear };
}

/**
 * Interactive Fire Brazier — press [E] nearby to ignite 5 Fire Arrows
 */
export function createFireBrazier(tex: IndusTextures): FireBrazierRig {
  const root = new THREE.Group();
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x6b4e2b, roughness: 0.48, metalness: 0.72 });
  const stoneMat = new THREE.MeshStandardMaterial({ map: tex.sandstone, roughness: 0.85 });

  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.78, 8), stoneMat);
  ped.position.y = 0.39;
  ped.castShadow = true;
  root.add(ped);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.4, 0.42, 10), bronzeMat);
  bowl.position.y = 0.96;
  root.add(bowl);

  const coals = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.52, 0.14, 10),
    new THREE.MeshBasicMaterial({ color: 0xff6218 }),
  );
  coals.position.y = 1.15;
  root.add(coals);

  const flame1 = new THREE.Mesh(
    new THREE.ConeGeometry(0.36, 0.92, 7),
    new THREE.MeshBasicMaterial({ color: 0xff9d2e, transparent: true, opacity: 0.92 }),
  );
  flame1.position.y = 1.56;
  root.add(flame1);

  const flame2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.68, 6),
    new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.95 }),
  );
  flame2.position.y = 1.48;
  root.add(flame2);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glow,
      color: 0xffa838,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(2.9, 2.9, 1);
  glow.position.y = 1.68;
  root.add(glow);

  return { root, flame1, flame2, glow };
}

/**
 * Explosive Terracotta Oil Jar Cluster — shoot with a Fire Arrow to detonate!
 */
export function createOilJarCluster(tex: IndusTextures): OilJarRig {
  const root = new THREE.Group();
  const jarMat = new THREE.MeshStandardMaterial({
    color: 0x9c3e20,
    roughness: 0.42,
    metalness: 0.16,
    emissive: 0x260902,
    emissiveIntensity: 0.35,
  });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0xe6a632, roughness: 0.5 });

  // Main bulbous oil amphora (LatheGeometry silhouette)
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.36, 0.04),
    new THREE.Vector2(0.62, 0.56),
    new THREE.Vector2(0.56, 1.06),
    new THREE.Vector2(0.26, 1.32),
    new THREE.Vector2(0.32, 1.48),
    new THREE.Vector2(0.22, 1.48),
  ];
  const jarMesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), jarMat);
  jarMesh.castShadow = true;
  root.add(jarMesh);

  // Saffron hazard stripe around belly so player spots oil jars instantly across the battlefield
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.045, 6, 14), bandMat);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.72;
  root.add(band);

  // Two smaller flanking amphorae
  for (const [ox, oz] of [[0.64, 0.25], [-0.58, -0.28]]) {
    const small = new THREE.Mesh(new THREE.LatheGeometry(pts, 10), jarMat);
    small.scale.setScalar(0.66);
    small.position.set(ox, 0, oz);
    root.add(small);
  }

  // Subtle glowing oil-rag ember on top rim
  const wickGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex.glow,
      color: 0xff7b20,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  wickGlow.scale.set(1.5, 1.5, 1);
  wickGlow.position.y = 1.62;
  root.add(wickGlow);

  return { root, jarMesh, wickGlow };
}

/**
 * Collapsible Indian Bamboo Archer Watchtower (5.4m tall) with oil jar at base
 */
export function createBambooTower(tex: IndusTextures): BambooTowerRig {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const bambooMat = new THREE.MeshStandardMaterial({ map: tex.bamboo, roughness: 0.78 });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x624322, roughness: 0.85 });

  // 4 tall corner bamboo posts
  for (const sx of [-1.45, 1.45]) {
    for (const sz of [-1.45, 1.45]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 5.6, 8), bambooMat);
      post.position.set(sx, 2.8, sz);
      post.castShadow = true;
      pivot.add(post);
    }
  }

  // Cross-bracing struts
  for (const h of [1.4, 3.0, 4.4]) {
    const barF = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 0.14), bambooMat);
    barF.position.set(0, h, 1.45);
    pivot.add(barF);
    const barB = barF.clone();
    barB.position.z = -1.45;
    pivot.add(barB);
    const barL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.1), bambooMat);
    barL.position.set(-1.45, h, 0);
    pivot.add(barL);
    const barR = barL.clone();
    barR.position.x = 1.45;
    pivot.add(barR);
  }

  // Elevated archer platform deck + woven bamboo parapet walls
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.24, 3.45), timberMat);
  deck.position.y = 4.6;
  deck.castShadow = true;
  pivot.add(deck);

  for (const [px, pz, sx, sz] of [
    [0, 1.65, 3.45, 0.16],
    [0, -1.65, 3.45, 0.16],
    [1.65, 0, 0.16, 3.45],
    [-1.65, 0, 0.16, 3.45],
  ]) {
    const para = new THREE.Mesh(new THREE.BoxGeometry(sx, 1.05, sz), bambooMat);
    para.position.set(px, 5.2, pz);
    pivot.add(para);
  }

  // Saffron battle pennant atop tower
  const pen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.72),
    new THREE.MeshStandardMaterial({ color: 0xe67a1e, roughness: 0.7, side: THREE.DoubleSide }),
  );
  pen.position.set(1.45, 6.4, -0.65);
  pen.rotation.y = Math.PI / 2;
  pivot.add(pen);

  // Targetable oil jar placed right beneath the tower scaffolding
  const jarMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.56, 1.25, 10),
    new THREE.MeshStandardMaterial({
      color: 0xa83b1c,
      roughness: 0.45,
      emissive: 0x380c02,
      emissiveIntensity: 0.45,
    }),
  );
  jarMesh.position.set(0, 0.62, 0);
  pivot.add(jarMesh);

  // Fire sprites (hidden until ignited)
  const fireSprites: THREE.Sprite[] = [];
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex.glow,
        color: i % 2 === 0 ? 0xff7b1c : 0xffd25a,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    sp.position.set((i - 1.5) * 0.65, 1.4 + i * 1.15, (i % 2 === 0 ? 0.5 : -0.5));
    sp.scale.set(3.4, 3.8, 1);
    pivot.add(sp);
    fireSprites.push(sp);
  }

  return {
    root,
    pivot,
    jarMesh,
    fireSprites,
    archerPosOffsets: [new THREE.Vector3(-0.75, 4.74, 0.45), new THREE.Vector3(0.75, 4.74, -0.45)],
  };
}

/**
 * Scylax of Caryanda's Achaemenid Exploratory Galley sailing down the Indus River
 */
export function createScylaxShip(tex: IndusTextures): ScylaxShipRig {
  const root = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x5c361a, roughness: 0.78 });
  const deckMat = new THREE.MeshStandardMaterial({ color: 0x7c502b, roughness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6bc4e, roughness: 0.3, metalness: 0.85 });
  const sailMat = new THREE.MeshStandardMaterial({ color: 0xf4ebd2, roughness: 0.72, side: THREE.DoubleSide });

  // Elongated curved hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.35, 11.2), hullMat);
  hull.position.y = 0.55;
  root.add(hull);

  // Tapered prow + stern
  const prow = new THREE.Mesh(new THREE.ConeGeometry(1.75, 4.2, 4), hullMat);
  prow.rotation.x = Math.PI / 2;
  prow.rotation.y = Math.PI / 4;
  prow.position.set(0, 0.72, 7.6);
  root.add(prow);

  const stern = new THREE.Mesh(new THREE.ConeGeometry(1.65, 3.2, 4), hullMat);
  stern.rotation.x = -Math.PI / 2;
  stern.rotation.y = Math.PI / 4;
  stern.position.set(0, 0.88, -7.1);
  root.add(stern);

  // Bronze ram & gilded lion-head figurehead
  const ram = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.8, 6), goldMat);
  ram.rotation.x = Math.PI / 2;
  ram.position.set(0, 0.35, 9.8);
  root.add(ram);

  // Deck + mast + billowing square Achaemenid sail
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 10.6), deckMat);
  deck.position.y = 1.26;
  root.add(deck);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 8.6, 8), hullMat);
  mast.position.set(0, 5.4, 0.4);
  root.add(mast);

  const yard = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6.2, 6), hullMat);
  yard.rotation.z = Math.PI / 2;
  yard.position.set(0, 8.4, 0.4);
  root.add(yard);

  const sail = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.4, 8, 4), sailMat);
  // Subtle wind-billow curve
  const pos = sail.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const bulge = Math.cos((x / 2.8) * (Math.PI / 2)) * Math.cos((y / 2.2) * (Math.PI / 2)) * 0.95;
    pos.setZ(i, bulge);
  }
  sail.geometry.computeVertexNormals();
  sail.position.set(0, 6.1, 0.65);
  root.add(sail);

  // Authentic square Derafsh Shahbaz imperial flag flying at the stern
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 4.4, 6), goldMat);
  flagPole.position.set(0, 3.2, -5.8);
  root.add(flagPole);
  const flagMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.1),
    new THREE.MeshStandardMaterial({ map: tex.flag, roughness: 0.55, side: THREE.DoubleSide }),
  );
  flagMesh.position.set(0, 4.5, -6.9);
  flagMesh.rotation.y = Math.PI / 2;
  root.add(flagMesh);

  // Animated rowing oars on both sides
  const oarsL = new THREE.Group();
  const oarsR = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const oz = -3.4 + i * 1.4;
    const oarL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 3.6, 5), deckMat);
    oarL.rotation.z = 1.15;
    oarL.position.set(2.4, 0.55, oz);
    oarsL.add(oarL);
    const oarR = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 3.6, 5), deckMat);
    oarR.rotation.z = -1.15;
    oarR.position.set(-2.4, 0.55, oz);
    oarsR.add(oarR);
  }
  root.add(oarsL);
  root.add(oarsR);

  return { root, sail, oarsL, oarsR, flagMesh };
}

/**
 * 3D Ending Artifact Showcase: Authentic Apadana Gold Foundation Tablet of Darius I (DPh)
 * textured directly with the user's real cuneiform gold plaque photo (image_8997073f.png),
 * levitating above its carved Persepolis limestone foundation coffer (inspired by image_a653e271.png).
 */
export function createApadanaTabletShowcase(tex: IndusTextures): ApadanaShowcaseRig {
  const root = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    map: tex.sandstone,
    bumpMap: tex.sandstoneBump,
    bumpScale: 0.05,
    color: 0xa69d8e,
    roughness: 0.84,
    metalness: 0.06,
  });

  // Carved Persepolis Stone Foundation Box (open square coffer)
  const stoneBox = new THREE.Group();
  stoneBox.position.set(0, -1.25, 0);
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.36, 2.65), stoneMat);
  stoneBox.add(baseSlab);
  const wallN = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.52, 0.32), stoneMat);
  wallN.position.set(0, 0.38, -1.16);
  stoneBox.add(wallN);
  const wallS = wallN.clone();
  wallS.position.z = 1.16;
  stoneBox.add(wallS);
  const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 2.02), stoneMat);
  wallE.position.set(1.16, 0.38, 0);
  stoneBox.add(wallE);
  const wallW = wallE.clone();
  wallW.position.x = -1.16;
  stoneBox.add(wallW);
  root.add(stoneBox);

  // Gleaming 3D Pure Gold Apadana Foundation Tablet (DPh)
  const tabletGroup = new THREE.Group();
  tabletGroup.position.set(0, 0.35, 0);

  const goldEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xe6b942,
    roughness: 0.24,
    metalness: 0.92,
  });
  const goldFaceMat = new THREE.MeshStandardMaterial({
    map: tex.apadanaGold,
    color: 0xffe49c,
    roughness: 0.28,
    metalness: 0.78,
  });

  const tabletMesh = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.92, 0.1), [
    goldEdgeMat,
    goldEdgeMat,
    goldEdgeMat,
    goldEdgeMat,
    goldFaceMat,
    goldFaceMat,
  ]);
  tabletGroup.add(tabletMesh);
  root.add(tabletGroup);

  const glowLight = new THREE.PointLight(0xffd46b, 3.2, 10, 1.4);
  glowLight.position.set(0, 0.6, 2.4);
  root.add(glowLight);

  return { root, tabletGroup, stoneBox, glowLight };
}
