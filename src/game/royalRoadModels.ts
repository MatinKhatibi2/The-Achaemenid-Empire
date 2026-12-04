import * as THREE from 'three';
import type { RoyalRoadTextures } from './royalRoadTextures';

const PI = Math.PI;
const TAU = PI * 2;

export interface RoyalRoadPalette {
  gold: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  smokedBronze: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  adobe: THREE.MeshStandardMaterial;
  adobeTrim: THREE.MeshStandardMaterial;
  flagstone: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
  crimson: THREE.MeshStandardMaterial;
  crimsonDark: THREE.MeshStandardMaterial;
  dariusPurple: THREE.MeshStandardMaterial;
  whiteRobe: THREE.MeshStandardMaterial;
  lapis: THREE.MeshStandardMaterial;
  rebelDark: THREE.MeshStandardMaterial;
  rebelCloak: THREE.MeshStandardMaterial;
  skin: THREE.MeshStandardMaterial;
  beard: THREE.MeshStandardMaterial;
  cypress: THREE.MeshStandardMaterial;
  palm: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  daricGold: THREE.MeshStandardMaterial;
  cylinderClay: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  beaconGold: THREE.MeshBasicMaterial;
  horseCoats: [
    THREE.MeshStandardMaterial,
    THREE.MeshStandardMaterial,
    THREE.MeshStandardMaterial,
    THREE.MeshStandardMaterial,
  ];
  horseMane: THREE.MeshStandardMaterial;
  hoof: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createRoyalRoadPalette(tx: RoyalRoadTextures): RoyalRoadPalette {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  const gold = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe6bc4e,
      metalness: 0.88,
      roughness: 0.22,
      emissive: 0x241600,
    })
  );
  const bronze = reg(new THREE.MeshStandardMaterial({ color: 0xb2803a, metalness: 0.78, roughness: 0.34 }));
  const smokedBronze = reg(new THREE.MeshStandardMaterial({ color: 0x52453c, metalness: 0.78, roughness: 0.38 }));
  const steel = reg(new THREE.MeshStandardMaterial({ color: 0xd8e0ea, metalness: 0.92, roughness: 0.2 }));
  const adobe = reg(
    new THREE.MeshStandardMaterial({
      map: tx.adobe,
      bumpMap: tx.adobeBump,
      bumpScale: 0.1,
      roughness: 0.88,
      metalness: 0.03,
    })
  );
  const adobeTrim = reg(new THREE.MeshStandardMaterial({ color: 0xe8ddc6, roughness: 0.84, metalness: 0.03 }));
  const flagstone = reg(
    new THREE.MeshStandardMaterial({
      map: tx.roadFlagstone,
      bumpMap: tx.roadBump,
      bumpScale: 0.09,
      roughness: 0.82,
      metalness: 0.05,
    })
  );
  const wood = reg(new THREE.MeshStandardMaterial({ color: 0x6f4826, roughness: 0.82, metalness: 0.04 }));
  const woodDark = reg(new THREE.MeshStandardMaterial({ color: 0x422814, roughness: 0.86, metalness: 0.04 }));
  const leather = reg(new THREE.MeshStandardMaterial({ color: 0x4e2d18, roughness: 0.74, metalness: 0.08 }));
  const crimson = reg(new THREE.MeshStandardMaterial({ color: 0xa61d1c, roughness: 0.72, metalness: 0.08 }));
  const crimsonDark = reg(
    new THREE.MeshStandardMaterial({ color: 0x6f1112, roughness: 0.8, metalness: 0.05, side: THREE.DoubleSide })
  );
  const dariusPurple = reg(new THREE.MeshStandardMaterial({ color: 0x5d1946, roughness: 0.7, metalness: 0.14 }));
  const whiteRobe = reg(new THREE.MeshStandardMaterial({ color: 0xf1e8d6, roughness: 0.82, metalness: 0.02 }));
  const lapis = reg(new THREE.MeshStandardMaterial({ color: 0x1a4294, roughness: 0.58, metalness: 0.16 }));
  const rebelDark = reg(new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.84, metalness: 0.12 }));
  const rebelCloak = reg(
    new THREE.MeshStandardMaterial({ color: 0x6d291c, roughness: 0.78, metalness: 0.06, side: THREE.DoubleSide })
  );
  const skin = reg(new THREE.MeshStandardMaterial({ color: 0xc99469, roughness: 0.72, metalness: 0.02 }));
  const beard = reg(new THREE.MeshStandardMaterial({ color: 0x1b130e, roughness: 0.9, metalness: 0.03 }));
  const cypress = reg(new THREE.MeshStandardMaterial({ color: 0x234828, roughness: 0.88, metalness: 0.02 }));
  const palm = reg(new THREE.MeshStandardMaterial({ color: 0x3b632c, roughness: 0.84, metalness: 0.02 }));
  const rock = reg(
    new THREE.MeshStandardMaterial({
      map: tx.mountainRock,
      bumpMap: tx.rockBump,
      bumpScale: 0.14,
      roughness: 0.9,
      metalness: 0.04,
    })
  );
  const water = reg(
    new THREE.MeshStandardMaterial({
      map: tx.riverWater,
      roughness: 0.22,
      metalness: 0.3,
    })
  );
  const daricGold = reg(
    new THREE.MeshStandardMaterial({
      map: tx.daricCoin,
      metalness: 0.76,
      roughness: 0.28,
      emissive: 0x301e02,
      emissiveIntensity: 0.18,
    })
  );
  const cylinderClay = reg(
    new THREE.MeshStandardMaterial({
      map: tx.cylinderSeal,
      roughness: 0.66,
      metalness: 0.08,
    })
  );
  const contactShadow = reg(
    new THREE.MeshBasicMaterial({
      map: tx.contactShadow,
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
    })
  );
  const beaconGold = reg(
    new THREE.MeshBasicMaterial({
      color: 0xffd76a,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );

  // Four distinctive Nisaean relay horse coats (swapped at each Chaparkhaneh!)
  const horseChestnut = reg(new THREE.MeshStandardMaterial({ color: 0x663418, roughness: 0.62, metalness: 0.07 }));
  const horseWhite = reg(new THREE.MeshStandardMaterial({ color: 0xe6e0d5, roughness: 0.58, metalness: 0.06 }));
  const horseBlack = reg(new THREE.MeshStandardMaterial({ color: 0x1e1a19, roughness: 0.52, metalness: 0.12 }));
  const horseBuckskin = reg(new THREE.MeshStandardMaterial({ color: 0xb68240, roughness: 0.6, metalness: 0.07 }));
  const horseMane = reg(new THREE.MeshStandardMaterial({ color: 0x150f0a, roughness: 0.88, metalness: 0.04 }));
  const hoof = reg(new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.7, metalness: 0.15 }));

  return {
    gold,
    bronze,
    smokedBronze,
    steel,
    adobe,
    adobeTrim,
    flagstone,
    wood,
    woodDark,
    leather,
    crimson,
    crimsonDark,
    dariusPurple,
    whiteRobe,
    lapis,
    rebelDark,
    rebelCloak,
    skin,
    beard,
    cypress,
    palm,
    rock,
    water,
    daricGold,
    cylinderClay,
    contactShadow,
    beaconGold,
    horseCoats: [horseChestnut, horseWhite, horseBlack, horseBuckskin],
    horseMane,
    hoof,
    dispose: () => {
      for (const m of all) m.dispose();
    },
  };
}

function addPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  castShadow = true
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Iconic Achaemenid Double-Bull Column (ported from Chapter II for Susa & Sardis Gates)
 */
export function createDoubleBullColumn(height: number, pal: RoyalRoadPalette): THREE.Group {
  const g = new THREE.Group();
  addPart(g, new THREE.BoxGeometry(2.3, 0.45, 2.3), pal.adobeTrim, 0, 0.225, 0);
  addPart(g, new THREE.BoxGeometry(1.85, 0.36, 1.85), pal.adobeTrim, 0, 0.63, 0);
  addPart(g, new THREE.CylinderGeometry(0.72, 0.85, 0.42, 16), pal.adobeTrim, 0, 1.02, 0);

  const shaftH = Math.max(3.5, height - 3.2);
  addPart(g, new THREE.CylinderGeometry(0.52, 0.64, shaftH, 16), pal.adobeTrim, 0, 1.24 + shaftH / 2, 0);

  const capY = 1.24 + shaftH;
  addPart(g, new THREE.CylinderGeometry(0.84, 0.54, 0.66, 14), pal.adobeTrim, 0, capY + 0.33, 0);
  addPart(g, new THREE.CylinderGeometry(0.7, 0.7, 0.15, 14), pal.gold, 0, capY + 0.7, 0);

  const bullY = capY + 1.24;
  addPart(g, new THREE.BoxGeometry(1.4, 0.7, 0.94), pal.adobeTrim, 0, bullY, 0);

  for (const dir of [-1, 1]) {
    const bull = new THREE.Group();
    bull.position.set(dir * 0.84, bullY, 0);
    addPart(bull, new THREE.BoxGeometry(0.76, 0.8, 0.9), pal.adobeTrim, 0, 0, 0);
    addPart(bull, new THREE.BoxGeometry(0.5, 0.36, 0.8), pal.adobeTrim, dir * 0.22, -0.32, 0);
    addPart(bull, new THREE.BoxGeometry(0.66, 0.5, 0.56), pal.adobeTrim, dir * 0.42, 0.24, 0, 0, 0, -dir * 0.22);
    addPart(bull, new THREE.BoxGeometry(0.34, 0.3, 0.42), pal.adobeTrim, dir * 0.76, 0.12, 0);
    for (const side of [-1, 1]) {
      addPart(
        bull,
        new THREE.ConeGeometry(0.07, 0.5, 7),
        pal.gold,
        dir * 0.52,
        0.52,
        side * 0.25,
        side * 0.5,
        0,
        -dir * 0.48
      );
    }
    addPart(bull, new THREE.BoxGeometry(0.14, 0.66, 0.94), pal.gold, dir * 0.08, 0.05, 0);
    g.add(bull);
  }
  addPart(g, new THREE.BoxGeometry(1.08, 0.46, 1.32), pal.wood, 0, bullY + 0.5, 0);
  return g;
}

/**
 * High-Detail Organic Multi-Part Nisaean Horse (rounded musculature, sculpted head/bridle,
 * crimson-gold breastplate, articulated knee/hoof legs, flowing braided mane & tail).
 * Oriented facing +Z when rotation.y = 0!
 */
function createSculptedHorse(
  pal: RoyalRoadPalette,
  coatMat: THREE.MeshStandardMaterial,
  opts: { withSaddle?: boolean; royalHarness?: boolean } = {}
): { body: THREE.Group; legs: THREE.Group[]; headGroup: THREE.Group; tail: THREE.Group } {
  const body = new THREE.Group();

  // Organic muscular torso: chest sphere + central barrel + hindquarters sphere
  addPart(body, new THREE.CylinderGeometry(0.41, 0.38, 1.36, 14), coatMat, 0, 1.28, 0, PI / 2);
  addPart(body, new THREE.SphereGeometry(0.43, 14, 12), coatMat, 0, 1.31, 0.58);
  addPart(body, new THREE.SphereGeometry(0.42, 14, 12), coatMat, 0, 1.29, -0.62);

  // Muscular arched Nisaean neck
  addPart(body, new THREE.CylinderGeometry(0.18, 0.3, 0.92, 12), coatMat, 0, 1.76, 0.86, 0.52);
  // Flowing braided mane crest along back of neck
  for (let i = 0; i < 6; i++) {
    addPart(
      body,
      new THREE.BoxGeometry(0.08, 0.17, 0.16),
      pal.horseMane,
      0,
      1.52 + i * 0.12,
      0.58 + i * 0.075,
      0.5
    );
  }

  // Sculpted Horse Head + Ears + Bridle + Gold Bosses
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.12, 1.14);
  body.add(headGroup);

  addPart(headGroup, new THREE.SphereGeometry(0.19, 12, 10), coatMat, 0, 0.04, 0.02);
  addPart(headGroup, new THREE.CylinderGeometry(0.1, 0.16, 0.52, 10), coatMat, 0, -0.14, 0.28, 1.12);
  addPart(headGroup, new THREE.SphereGeometry(0.105, 10, 8), coatMat, 0, -0.25, 0.52);
  // Alert pointed ears & dark eyes
  for (const s of [-1, 1]) {
    addPart(headGroup, new THREE.ConeGeometry(0.046, 0.18, 6), coatMat, s * 0.1, 0.22, -0.02, -0.1, 0, -s * 0.18);
    addPart(headGroup, new THREE.SphereGeometry(0.03, 8, 6), pal.hoof, s * 0.14, 0.04, 0.12);
    // Golden bridle cheek boss
    addPart(headGroup, new THREE.CylinderGeometry(0.042, 0.042, 0.02, 10), pal.gold, s * 0.15, -0.06, 0.18, 0, 0, PI / 2);
  }
  // Bridle noseband & browband
  addPart(headGroup, new THREE.TorusGeometry(0.125, 0.016, 6, 14), pal.leather, 0, -0.17, 0.37, 0.35);
  addPart(headGroup, new THREE.TorusGeometry(0.16, 0.015, 6, 14), pal.gold, 0, 0.08, 0.08, 0.85);

  if (opts.royalHarness) {
    // Crimson & gold Achaemenid breastplate & head plume!
    addPart(body, new THREE.TorusGeometry(0.39, 0.055, 8, 18), pal.crimson, 0, 1.42, 0.72, 0.55);
    addPart(body, new THREE.TorusGeometry(0.38, 0.022, 6, 18), pal.gold, 0, 1.47, 0.76, 0.55);
    addPart(headGroup, new THREE.CylinderGeometry(0.035, 0.04, 0.06, 8), pal.gold, 0, 0.24, 0.04);
    addPart(
      headGroup,
      new THREE.CylinderGeometry(0.11, 0.11, 0.03, 12, 1, false, 0, PI),
      pal.crimson,
      0,
      0.32,
      0.04,
      0,
      PI / 2,
      PI / 2
    );
  }

  // Ornate Saddlecloth & Contoured Saddle
  if (opts.withSaddle !== false) {
    addPart(
      body,
      new THREE.CylinderGeometry(0.45, 0.45, 0.82, 14, 1, false, -PI * 0.65, PI * 1.3),
      opts.royalHarness ? pal.crimson : pal.rebelCloak,
      0,
      1.3,
      -0.02,
      PI / 2
    );
    addPart(body, new THREE.BoxGeometry(0.56, 0.14, 0.64), pal.leather, 0, 1.72, -0.02);
    addPart(body, new THREE.BoxGeometry(0.54, 0.18, 0.14), pal.gold, 0, 1.82, 0.26);
    addPart(body, new THREE.BoxGeometry(0.54, 0.2, 0.14), pal.leather, 0, 1.83, -0.32);
  }

  // Flowing tail pivot
  const tail = new THREE.Group();
  tail.position.set(0, 1.42, -0.98);
  addPart(tail, new THREE.CylinderGeometry(0.06, 0.11, 0.88, 8), pal.horseMane, 0, -0.42, -0.16, 0.34);
  body.add(tail);

  // 4 Articulated Multi-Segment Legs (upper haunch + knee joint + lower cannon + dark hoof)
  const legs: THREE.Group[] = [];
  const legDefs: Array<[number, number]> = [
    [-0.24, 0.64],
    [0.24, 0.64],
    [-0.24, -0.62],
    [0.24, -0.62],
  ];
  for (const [lx, lz] of legDefs) {
    const leg = new THREE.Group();
    leg.position.set(lx, 1.12, lz);
    addPart(leg, new THREE.CylinderGeometry(0.11, 0.08, 0.52, 9), coatMat, 0, -0.24, 0);
    addPart(leg, new THREE.SphereGeometry(0.075, 8, 6), coatMat, 0, -0.5, 0.01);
    addPart(leg, new THREE.CylinderGeometry(0.068, 0.058, 0.48, 8), coatMat, 0, -0.74, 0);
    addPart(leg, new THREE.CylinderGeometry(0.068, 0.084, 0.14, 8), pal.hoof, 0, -1.03, 0.015);
    body.add(leg);
    legs.push(leg);
  }

  return { body, legs, headGroup, tail };
}

/**
 * High-Detail Chapter II-Caliber King Darius the Great for the Susa Royal Dispatch Opening:
 * Tyrian purple & gold embroidered kandys robe, crenellated golden Kidaris crown, curled beard,
 * left arm holding golden recurve bow, articulated right arm extending the REAL Cylinder Seal & Gold Daric!
 */
export interface DariusDispatchRig {
  root: THREE.Group;
  rightArm: THREE.Group;
  giftGroup: THREE.Group;
}

export function createDariusDispatchHero(
  pal: RoyalRoadPalette,
  tx: RoyalRoadTextures
): DariusDispatchRig {
  const root = new THREE.Group();

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), pal.contactShadow);
  shadow.rotation.x = -PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  // Pleated Tyrian purple & gold royal Achaemenid kandys robe
  addPart(root, new THREE.CylinderGeometry(0.36, 0.6, 1.65, 16), pal.dariusPurple, 0, 0.84, 0);
  addPart(root, new THREE.CylinderGeometry(0.59, 0.61, 0.1, 16), pal.gold, 0, 0.09, 0);
  addPart(root, new THREE.BoxGeometry(0.14, 1.5, 0.06), pal.crimson, 0, 0.84, 0.42);
  addPart(root, new THREE.BoxGeometry(0.06, 1.5, 0.07), pal.gold, 0, 0.84, 0.43);

  // Broad royal sash belt & crimson-gold imperial mantle over shoulders
  addPart(root, new THREE.CylinderGeometry(0.42, 0.42, 0.16, 16), pal.gold, 0, 1.15, 0);
  addPart(
    root,
    new THREE.CylinderGeometry(0.42, 0.64, 1.48, 16, 1, true, PI * 0.48, PI * 1.04),
    pal.crimson,
    0,
    0.96,
    -0.08
  );
  addPart(root, new THREE.TorusGeometry(0.38, 0.045, 8, 18), pal.gold, 0, 1.68, 0, PI / 2);

  // Sculpted Royal Head, Curled Achaemenid Beard & Crenellated Golden Kidaris Crown
  addPart(root, new THREE.SphereGeometry(0.22, 14, 12), pal.skin, 0, 1.94, 0);
  addPart(root, new THREE.BoxGeometry(0.045, 0.07, 0.05), pal.skin, 0, 1.93, 0.21);
  addPart(root, new THREE.BoxGeometry(0.24, 0.3, 0.15), pal.beard, 0, 1.76, 0.13);
  addPart(root, new THREE.CylinderGeometry(0.13, 0.08, 0.22, 10), pal.beard, 0, 1.64, 0.15);
  addPart(root, new THREE.SphereGeometry(0.2, 10, 8), pal.beard, 0, 1.92, -0.14);

  // Fluted golden royal Kidaris crown with crenellations
  addPart(root, new THREE.CylinderGeometry(0.25, 0.23, 0.34, 16), pal.gold, 0, 2.24, 0);
  addPart(root, new THREE.CylinderGeometry(0.22, 0.22, 0.16, 16), pal.dariusPurple, 0, 2.34, 0);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    addPart(
      root,
      new THREE.BoxGeometry(0.075, 0.13, 0.04),
      pal.gold,
      Math.sin(a) * 0.245,
      2.46,
      Math.cos(a) * 0.245,
      0,
      a,
      0
    );
  }

  // Left arm holding upright golden Persian recurve bow
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.44, 1.6, 0);
  addPart(leftArm, new THREE.CylinderGeometry(0.1, 0.085, 0.68, 10), pal.dariusPurple, 0, -0.32, 0.06, -0.3);
  addPart(leftArm, new THREE.SphereGeometry(0.085, 10, 8), pal.skin, 0, -0.64, 0.18);
  const bow = addPart(
    leftArm,
    new THREE.TorusGeometry(0.48, 0.032, 8, 18, PI * 1.15),
    pal.gold,
    -0.06,
    -0.56,
    0.34,
    0,
    PI / 2,
    -PI * 0.56
  );
  bow.castShadow = true;
  root.add(leftArm);

  // Articulated Right Arm extending the Royal Cylinder Seal & Gleaming Gold Daric to the Courier!
  const rightArm = new THREE.Group();
  rightArm.position.set(0.44, 1.62, 0);
  addPart(rightArm, new THREE.CylinderGeometry(0.1, 0.085, 0.68, 10), pal.dariusPurple, 0, -0.32, 0.06, -0.25);
  addPart(rightArm, new THREE.TorusGeometry(0.09, 0.025, 6, 12), pal.gold, 0, -0.62, 0.14, PI / 2);
  addPart(rightArm, new THREE.SphereGeometry(0.085, 10, 8), pal.skin, 0, -0.68, 0.16);

  // Held Royal Gifts: Authentic Darius Cylinder Seal + Gold Daric Coin!
  const giftGroup = new THREE.Group();
  giftGroup.position.set(0, -0.78, 0.28);
  const miniSeal = addPart(
    giftGroup,
    new THREE.CylinderGeometry(0.075, 0.075, 0.26, 20, 1, true),
    pal.cylinderClay,
    -0.05,
    0.04,
    0,
    0,
    0,
    PI / 2
  );
  miniSeal.castShadow = false;
  for (const sx of [-0.135, 0.135]) {
    addPart(giftGroup, new THREE.CylinderGeometry(0.082, 0.082, 0.025, 14), pal.gold, -0.05 + sx, 0.04, 0, 0, 0, PI / 2, false);
  }
  const miniCoin = addPart(giftGroup, new THREE.CylinderGeometry(0.09, 0.09, 0.025, 20), pal.daricGold, 0.14, 0.09, 0.06, PI / 2);
  miniCoin.castShadow = false;

  const giftGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tx.glow,
      color: 0xffd770,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  giftGlow.scale.set(0.85, 0.85, 1);
  giftGroup.add(giftGlow);

  rightArm.add(giftGroup);
  root.add(rightArm);

  return { root, rightArm, giftGroup };
}

/**
 * Chapter I/II-Caliber Persian Immortal Honor Guard (flanking Darius at Susa & greeting at Sardis)
 */
export function createImmortalHonorGuard(
  pal: RoyalRoadPalette,
  tx: RoyalRoadTextures,
  withStandard: boolean
): { group: THREE.Group; bannerCloth?: THREE.Mesh } {
  const g = new THREE.Group();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), pal.contactShadow);
  shadow.rotation.x = -PI / 2;
  shadow.position.y = 0.025;
  g.add(shadow);

  // Legs & boots
  for (const sx of [-0.15, 0.15]) {
    addPart(g, new THREE.CylinderGeometry(0.095, 0.08, 0.64, 8), pal.leather, sx, 0.4, 0);
    addPart(g, new THREE.BoxGeometry(0.15, 0.13, 0.24), pal.leather, sx, 0.08, 0.04);
  }
  // Crimson pleated skirt, gilded cuirass, belt, pauldrons & cape
  addPart(g, new THREE.CylinderGeometry(0.24, 0.36, 0.56, 12), pal.crimson, 0, 0.82, 0);
  addPart(g, new THREE.CylinderGeometry(0.35, 0.37, 0.07, 12), pal.gold, 0, 0.56, 0);
  addPart(g, new THREE.CylinderGeometry(0.3, 0.24, 0.58, 12), pal.crimson, 0, 1.32, 0);
  addPart(g, new THREE.CylinderGeometry(0.315, 0.26, 0.36, 10), pal.bronze, 0, 1.36, 0);
  addPart(g, new THREE.CylinderGeometry(0.27, 0.27, 0.1, 12), pal.leather, 0, 1.1, 0);
  addPart(g, new THREE.CylinderGeometry(0.08, 0.08, 0.04, 10), pal.gold, 0, 1.1, 0.27, PI / 2);
  for (const s of [-1, 1]) {
    addPart(g, new THREE.SphereGeometry(0.14, 10, 8), pal.bronze, s * 0.33, 1.56, 0);
    addPart(g, new THREE.TorusGeometry(0.13, 0.022, 6, 12), pal.gold, s * 0.33, 1.54, 0, PI / 2);
  }
  addPart(
    g,
    new THREE.CylinderGeometry(0.26, 0.44, 0.96, 10, 1, true, PI * 0.62, PI * 0.76),
    pal.crimsonDark,
    0,
    1.08,
    -0.06
  );

  // Sculpted face, curled beard & fluted crimson-gold kidaris tiara
  addPart(g, new THREE.SphereGeometry(0.185, 12, 10), pal.skin, 0, 1.88, 0);
  addPart(g, new THREE.BoxGeometry(0.2, 0.18, 0.12), pal.beard, 0, 1.77, 0.12);
  addPart(g, new THREE.CylinderGeometry(0.21, 0.19, 0.24, 12), pal.crimson, 0, 2.05, 0);
  addPart(g, new THREE.TorusGeometry(0.195, 0.032, 8, 16), pal.gold, 0, 1.97, 0, PI / 2);
  addPart(g, new THREE.CylinderGeometry(0.22, 0.21, 0.06, 12), pal.gold, 0, 2.16, 0);

  // Arms & Melophoroi golden-apple spear
  for (const s of [-1, 1]) {
    addPart(g, new THREE.CylinderGeometry(0.075, 0.065, 0.36, 8), pal.crimson, s * 0.36, 1.38, 0);
    addPart(g, new THREE.CylinderGeometry(0.065, 0.055, 0.34, 8), pal.bronze, s * 0.36, 1.12, 0.08, -0.3);
  }
  // Right hand vertical royal spear with golden apple butt
  addPart(g, new THREE.CylinderGeometry(0.026, 0.028, 2.8, 8), pal.wood, 0.42, 1.48, 0.16);
  addPart(g, new THREE.ConeGeometry(0.062, 0.34, 6), pal.steel, 0.42, 3.04, 0.16);
  addPart(g, new THREE.SphereGeometry(0.06, 8, 8), pal.gold, 0.42, 0.08, 0.16);

  // Left hand ornate crimson & gold shield
  addPart(g, new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), pal.crimson, -0.44, 1.16, 0.22, PI / 2);
  addPart(g, new THREE.TorusGeometry(0.41, 0.032, 8, 18), pal.gold, -0.44, 1.16, 0.23);
  addPart(g, new THREE.SphereGeometry(0.11, 10, 8), pal.gold, -0.44, 1.16, 0.26);

  let bannerCloth: THREE.Mesh | undefined;
  if (withStandard) {
    // Tall Achaemenid Derafsh Shahbaz Square Standard using real image_4a28b0f8.png
    addPart(g, new THREE.CylinderGeometry(0.04, 0.045, 4.2, 8), pal.gold, -0.55, 2.1, -0.04);
    addPart(g, new THREE.SphereGeometry(0.11, 10, 8), pal.gold, -0.55, 4.25, -0.04);
    const clothGeo = new THREE.PlaneGeometry(1.55, 1.55, 8, 8);
    clothGeo.translate(0.78, 0, 0);
    const clothMat = new THREE.MeshStandardMaterial({
      map: tx.persianBanner,
      roughness: 0.62,
      metalness: 0.12,
      side: THREE.DoubleSide,
    });
    bannerCloth = new THREE.Mesh(clothGeo, clothMat);
    bannerCloth.position.set(-0.52, 3.32, -0.04);
    g.add(bannerCloth);
  }

  return { group: g, bannerCloth };
}

export interface CourierFirstPersonRig {
  root: THREE.Group;
  horseHeadPivot: THREE.Group;
  coatMeshes: THREE.Mesh[];
  bannerPivot: THREE.Group;
  bannerCloth: THREE.Mesh;
  bannerBasePos: Float32Array;
  swordRig: THREE.Group;
  bowRig: THREE.Group;
  scrollRig: THREE.Group;
  bowString: THREE.Mesh;
  bowArrow: THREE.Group;
}

/**
 * High-Detail First-Person Mounted Courier Rig:
 * - Chapter I-caliber muscular Nisaean horse neck/head/crimson-gold breastplate/bridle + golden Achaemenid head-plume
 * - Authentic SQUARE Achaemenid Derafsh Shahbaz Flag (image_4a28b0f8.png) fluttering on left saddle lance!
 * - Chapter I-caliber Ornate Royal Akinakes Sword (winged butterfly crossguard, gold fuller, crimson grip & gauntlet)
 * - Persian Recurve Bow & Held Darius Cylinder Seal + Gold Daric Medallion
 */
export function createFirstPersonCourierRig(
  pal: RoyalRoadPalette,
  tx: RoyalRoadTextures
): CourierFirstPersonRig {
  const root = new THREE.Group();
  const coatMeshes: THREE.Mesh[] = [];

  // 1. Sculpted Nisaean Horse Neck, Head, Crimson-Gold Breastplate & Plume
  const horseHeadPivot = new THREE.Group();
  horseHeadPivot.position.set(0, -0.78, -1.04);
  root.add(horseHeadPivot);

  const neck = addPart(
    horseHeadPivot,
    new THREE.CylinderGeometry(0.17, 0.28, 0.92, 12),
    pal.horseCoats[0],
    0,
    -0.16,
    0.04,
    0.46,
    0,
    0,
    false
  );
  coatMeshes.push(neck);

  // Crimson & gold Achaemenid breastplate collar (from Chapter I's warhorse!)
  addPart(
    horseHeadPivot,
    new THREE.CylinderGeometry(0.28, 0.34, 0.28, 12),
    pal.crimson,
    0,
    -0.44,
    0.22,
    0.45,
    0,
    0,
    false
  );
  addPart(
    horseHeadPivot,
    new THREE.TorusGeometry(0.27, 0.026, 8, 16),
    pal.gold,
    0,
    -0.32,
    0.14,
    1.95,
    0,
    0,
    false
  );

  // Sculpted organic head, brow & tapered muzzle
  const cranium = addPart(
    horseHeadPivot,
    new THREE.SphereGeometry(0.165, 12, 10),
    pal.horseCoats[0],
    0,
    0.28,
    -0.2,
    0,
    0,
    0,
    false
  );
  coatMeshes.push(cranium);

  const muzzle = addPart(
    horseHeadPivot,
    new THREE.CylinderGeometry(0.088, 0.14, 0.44, 10),
    pal.horseCoats[0],
    0,
    0.15,
    -0.44,
    PI * 0.62,
    0,
    0,
    false
  );
  coatMeshes.push(muzzle);

  const snout = addPart(
    horseHeadPivot,
    new THREE.SphereGeometry(0.09, 10, 8),
    pal.horseCoats[0],
    0,
    0.05,
    -0.63,
    0,
    0,
    0,
    false
  );
  coatMeshes.push(snout);

  for (const sx of [-0.095, 0.095]) {
    const ear = addPart(
      horseHeadPivot,
      new THREE.ConeGeometry(0.042, 0.17, 7),
      pal.horseCoats[0],
      sx,
      0.44,
      -0.12,
      0.18,
      0,
      -sx * 1.4,
      false
    );
    coatMeshes.push(ear);
  }

  // Braided dark mane crest along neck
  for (let i = 0; i < 6; i++) {
    addPart(
      horseHeadPivot,
      new THREE.BoxGeometry(0.072, 0.13, 0.15),
      pal.horseMane,
      0,
      0.27 - i * 0.09,
      -0.05 + i * 0.08,
      0.42,
      0,
      0,
      false
    );
  }

  // Ornate Achaemenid golden head-plume crest (inspired by horse-archer relief)
  addPart(horseHeadPivot, new THREE.CylinderGeometry(0.036, 0.046, 0.06, 8), pal.gold, 0, 0.43, -0.2, 0, 0, 0, false);
  addPart(
    horseHeadPivot,
    new THREE.CylinderGeometry(0.1, 0.1, 0.028, 14, 1, false, 0, PI),
    pal.crimson,
    0,
    0.5,
    -0.2,
    0,
    PI / 2,
    PI / 2,
    false
  );
  addPart(
    horseHeadPivot,
    new THREE.TorusGeometry(0.102, 0.014, 6, 16, PI),
    pal.gold,
    0,
    0.5,
    -0.2,
    0,
    PI / 2,
    0,
    false
  );

  // Leather & gold bridle straps, cheek bosses & reins
  addPart(horseHeadPivot, new THREE.TorusGeometry(0.115, 0.016, 6, 14), pal.leather, 0, 0.16, -0.4, 0.48, 0, 0, false);
  addPart(horseHeadPivot, new THREE.TorusGeometry(0.15, 0.014, 6, 14), pal.gold, 0, 0.3, -0.23, 0.8, 0, 0, false);
  for (const sx of [-1, 1]) {
    addPart(
      horseHeadPivot,
      new THREE.CylinderGeometry(0.034, 0.034, 0.018, 10),
      pal.gold,
      sx * 0.135,
      0.23,
      -0.25,
      0,
      0,
      PI / 2,
      false
    );
    addPart(
      horseHeadPivot,
      new THREE.CylinderGeometry(0.011, 0.011, 1.06, 6),
      pal.leather,
      sx * 0.18,
      -0.02,
      0.18,
      PI * 0.42,
      0,
      sx * 0.14,
      false
    );
  }

  // 2. Mandatory Left-Side Authentic Square Achaemenid Derafsh Shahbaz Flag (image_4a28b0f8.png)
  const bannerPivot = new THREE.Group();
  bannerPivot.position.set(-0.82, -0.44, -1.04);
  bannerPivot.rotation.set(0.14, 0.1, 0.1);
  root.add(bannerPivot);

  addPart(bannerPivot, new THREE.CylinderGeometry(0.02, 0.024, 1.92, 8), pal.gold, 0, 0.44, 0, 0, 0, 0, false);
  addPart(bannerPivot, new THREE.SphereGeometry(0.048, 10, 8), pal.gold, 0, 1.42, 0, 0, 0, 0, false);
  // Winged sun-disc Achaemenid standard finial (from Chapter I!)
  for (const s of [-1, 1]) {
    addPart(bannerPivot, new THREE.BoxGeometry(0.22, 0.032, 0.035), pal.gold, s * 0.11, 1.48, 0, 0, 0, s * 0.34, false);
  }
  addPart(bannerPivot, new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), pal.gold, 0.11, 1.32, 0, 0, 0, PI / 2, false);

  // Authentic SQUARE Derafsh Shahbaz Cloth (0.72 x 0.72, 14x14 segments) anchored at staff edge
  const clothGeo = new THREE.PlaneGeometry(0.72, 0.72, 14, 14);
  clothGeo.translate(0.36, 0, 0);
  const clothMat = new THREE.MeshStandardMaterial({
    map: tx.persianBanner,
    roughness: 0.58,
    metalness: 0.12,
    emissive: 0xffffff,
    emissiveMap: tx.persianBanner,
    emissiveIntensity: 0.18,
    side: THREE.DoubleSide,
  });
  const bannerCloth = new THREE.Mesh(clothGeo, clothMat);
  bannerCloth.position.set(0.02, 0.96, 0.02);
  bannerCloth.rotation.y = 0.68;
  bannerPivot.add(bannerCloth);
  const bannerBasePos = new Float32Array((clothGeo.attributes.position as THREE.BufferAttribute).array);

  // 3. Chapter I-Caliber Ornate First-Person Royal Akinakes Sword (right hand)
  const swordRig = new THREE.Group();
  swordRig.position.set(0.5, -0.36, -0.62);
  swordRig.rotation.set(0, -0.18, 0.1);
  root.add(swordRig);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xf4dc88,
    metalness: 0.95,
    roughness: 0.16,
    emissive: 0x452b00,
    emissiveIntensity: 0.3,
  });
  const blade = addPart(
    swordRig,
    new THREE.CylinderGeometry(0.004, 0.052, 1.15, 4),
    bladeMat,
    0,
    0,
    -0.8,
    -PI / 2,
    0,
    0,
    false
  );
  blade.scale.x = 0.28;
  addPart(swordRig, new THREE.BoxGeometry(0.013, 0.013, 0.98), pal.gold, 0, 0, -0.74, 0, 0, 0, false);

  // Winged Achaemenid butterfly crossguard
  addPart(swordRig, new THREE.BoxGeometry(0.3, 0.038, 0.052), pal.gold, 0, 0, -0.22, 0, 0, 0, false);
  for (const s of [-1, 1]) {
    addPart(swordRig, new THREE.SphereGeometry(0.034, 10, 8), pal.gold, s * 0.15, 0, -0.22, 0, 0, 0, false);
  }
  // Crimson leather gold-ringed grip & lotus pommel
  addPart(swordRig, new THREE.CylinderGeometry(0.023, 0.023, 0.25, 10), pal.crimsonDark, 0, 0, -0.09, PI / 2, 0, 0, false);
  for (const z of [-0.16, -0.09, -0.02]) {
    addPart(swordRig, new THREE.CylinderGeometry(0.028, 0.028, 0.015, 10), pal.gold, 0, 0, z, PI / 2, 0, 0, false);
  }
  addPart(swordRig, new THREE.SphereGeometry(0.05, 12, 10), pal.gold, 0, 0, 0.05, 0, 0, 0, false);
  // Courier's crimson & gold embroidered cuff & hand
  addPart(swordRig, new THREE.CylinderGeometry(0.068, 0.088, 0.72, 12), pal.crimson, 0, -0.09, 0.42, PI / 2, 0, 0, false);
  addPart(swordRig, new THREE.CylinderGeometry(0.092, 0.092, 0.075, 12), pal.gold, 0, -0.09, 0.09, PI / 2, 0, 0, false);
  addPart(swordRig, new THREE.SphereGeometry(0.06, 10, 8), pal.skin, 0, 0, 0, 0, 0, 0, false);
  swordRig.scale.setScalar(0.84);

  // 4. Ornate Persian Horse-Archer Recurve Bow (pops up cleanly on Q / RMB)
  const bowRig = new THREE.Group();
  bowRig.position.set(0.12, -0.58, -0.72);
  bowRig.visible = false;
  root.add(bowRig);

  addPart(bowRig, new THREE.TorusGeometry(0.32, 0.02, 8, 16, PI * 0.78), pal.gold, 0, 0.16, 0, 0, 0, -0.25, false);
  addPart(bowRig, new THREE.TorusGeometry(0.32, 0.02, 8, 16, PI * 0.78), pal.gold, 0, -0.16, 0, 0, 0, PI + 0.25, false);
  addPart(bowRig, new THREE.CylinderGeometry(0.026, 0.026, 0.15, 8), pal.crimson, 0, 0, 0, 0, 0, 0, false);

  const bowString = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.9, 5),
    new THREE.MeshBasicMaterial({ color: 0xf4ebd2 })
  );
  bowString.position.set(-0.22, 0, 0);
  bowRig.add(bowString);

  const bowArrow = new THREE.Group();
  bowArrow.position.set(0.04, 0.02, -0.12);
  bowArrow.rotation.x = PI / 2;
  addPart(bowArrow, new THREE.CylinderGeometry(0.009, 0.009, 0.7, 6), pal.wood, 0, 0, 0, 0, 0, 0, false);
  addPart(bowArrow, new THREE.ConeGeometry(0.024, 0.09, 4), pal.gold, 0, -0.37, 0, PI, 0, 0, false);
  bowRig.add(bowArrow);

  // 5. Held Real Darius Cylinder Seal + Gold Daric Medallion (raised when Darius hands them to you & on horse swaps!)
  const scrollRig = new THREE.Group();
  scrollRig.position.set(-0.22, -0.56, -0.62);
  scrollRig.visible = false;
  root.add(scrollRig);

  addPart(scrollRig, new THREE.CylinderGeometry(0.055, 0.055, 0.24, 20, 1, true), pal.cylinderClay, 0, 0, 0, 0, 0, 0.25, false);
  for (const sy of [-0.125, 0.125]) {
    addPart(scrollRig, new THREE.CylinderGeometry(0.06, 0.06, 0.024, 16), pal.gold, -sy * 0.24, sy * 0.96, 0, 0, 0, 0.25, false);
  }
  addPart(scrollRig, new THREE.CylinderGeometry(0.068, 0.068, 0.02, 20), pal.daricGold, 0.11, 0.04, 0.04, PI / 2, 0, 0, false);

  return {
    root,
    horseHeadPivot,
    coatMeshes,
    bannerPivot,
    bannerCloth,
    bannerBasePos,
    swordRig,
    bowRig,
    scrollRig,
    bowString,
    bowArrow,
  };
}

export interface ChaparkhanehInstance {
  group: THREE.Group;
  zCenter: number;
  stationIndex: number;
  beaconRing: THREE.Mesh;
  swapped: boolean;
  nextCoatIndex: number;
  lanternGlows: THREE.Sprite[];
}

/**
 * Meybod-inspired 3D Adobe Chaparkhaneh Relay Courtyard with authentic Square Derafsh Shahbaz banners,
 * sculpted organic waiting Nisaean relay horses, articulated Relay Master, octagonal water podium & wooden cart.
 */
export function createChaparkhanehCourtyard(
  pal: RoyalRoadPalette,
  tx: RoyalRoadTextures,
  zCenter: number,
  stationIndex: number
): ChaparkhanehInstance {
  const group = new THREE.Group();
  group.position.set(0, 0, zCenter);
  const lanternGlows: THREE.Sprite[] = [];

  // Courtyard paved adobe-brick floor (top flush at y = +0.02, zero Z-overlap with road ribbons)
  const floor = addPart(group, new THREE.BoxGeometry(30, 0.24, 42), pal.flagstone, 0, -0.1, 0, 0, 0, 0, false);
  floor.receiveShadow = true;

  const flagMat = new THREE.MeshStandardMaterial({
    map: tx.persianBanner,
    roughness: 0.62,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });

  const buildGatewayPortal = (zPos: number, isFront: boolean) => {
    const portal = new THREE.Group();
    portal.position.set(0, 0, zPos);

    for (const sx of [-1, 1]) {
      addPart(portal, new THREE.BoxGeometry(9.2, 10.8, 4.4), pal.adobe, sx * 10.3, 5.4, 0);
      addPart(portal, new THREE.BoxGeometry(9.38, 0.36, 4.55), pal.adobeTrim, sx * 10.3, 10.0, 0);

      for (let m = -3.4; m <= 3.4; m += 1.7) {
        addPart(portal, new THREE.BoxGeometry(0.95, 0.92, 0.7), pal.adobe, sx * 10.3 + m, 11.2, isFront ? 1.75 : -1.75);
      }

      if (isFront) {
        // Real square Derafsh Shahbaz banners hanging from gilded poles
        addPart(portal, new THREE.CylinderGeometry(0.06, 0.06, 3.6, 8), pal.gold, sx * 6.5, 8.8, 2.4, 0.22);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), flagMat);
        flag.position.set(sx * 6.5, 7.6, 2.78);
        portal.add(flag);
      }
    }

    addPart(portal, new THREE.BoxGeometry(11.6, 4.9, 4.4), pal.adobe, 0, 8.9, 0);
    for (const sx of [-1, 1]) {
      addPart(portal, new THREE.BoxGeometry(2.3, 2.3, 4.2), pal.adobe, sx * 5.2, 5.75, 0, 0, 0, sx * 0.48);
    }
    addPart(portal, new THREE.BoxGeometry(7.4, 0.98, 0.38), pal.adobeTrim, 0, 7.3, isFront ? 2.25 : -2.25);
    addPart(portal, new THREE.BoxGeometry(5.6, 2.6, 0.65), pal.woodDark, 0, 9.05, isFront ? 2.0 : -2.0);

    for (const sx of [-5.2, 5.2]) {
      const lGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tx.glow,
          color: 0xffc663,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      lGlow.position.set(sx, 5.4, isFront ? 2.5 : -2.5);
      lGlow.scale.set(2.9, 2.9, 1);
      portal.add(lGlow);
      lanternGlows.push(lGlow);
    }
    group.add(portal);
  };

  buildGatewayPortal(20, true);
  buildGatewayPortal(-20, false);

  // Side Courtyard Wings with recessed arched horse stalls & vaulted roofs
  for (const sx of [-1, 1]) {
    addPart(group, new THREE.BoxGeometry(2.6, 6.5, 36.4), pal.adobe, sx * 13.7, 3.25, 0);
    addPart(group, new THREE.BoxGeometry(2.8, 0.28, 36.6), pal.adobeTrim, sx * 13.7, 6.25, 0);
    addPart(
      group,
      new THREE.CylinderGeometry(1.4, 1.4, 36.0, 10, 1, false, 0, PI),
      pal.adobe,
      sx * 13.7,
      6.45,
      0,
      PI / 2
    );

    for (let i = -2; i <= 2; i++) {
      const zAlc = i * 6.4;
      addPart(group, new THREE.BoxGeometry(0.55, 2.8, 2.5), pal.woodDark, sx * 12.25, 1.65, zAlc);
      addPart(group, new THREE.BoxGeometry(0.68, 0.35, 2.9), pal.adobeTrim, sx * 12.2, 3.15, zAlc);
    }

    for (const zL of [-9, 9]) {
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tx.glow,
          color: 0xffb852,
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glow.position.set(sx * 11.7, 4.6, zL);
      glow.scale.set(2.4, 2.4, 1);
      group.add(glow);
      lanternGlows.push(glow);
    }
  }

  // Twin Badgir Windcatchers & Adobe Dome
  for (const bx of [-12.6, 12.6]) {
    addPart(group, new THREE.BoxGeometry(3.4, 7.8, 3.4), pal.adobe, bx, 9.7, -13.5);
    for (const vx of [-0.9, 0, 0.9]) {
      addPart(group, new THREE.BoxGeometry(0.42, 3.2, 3.55), pal.woodDark, bx + vx, 11.3, -13.5);
    }
  }
  addPart(group, new THREE.SphereGeometry(4.2, 16, 12, 0, TAU, 0, PI * 0.55), pal.adobe, 13.2, 6.4, -4.5);

  // Octagonal water podium (right flank)
  addPart(group, new THREE.CylinderGeometry(2.1, 2.25, 1.05, 8), pal.adobeTrim, 8.6, 0.52, 5.2);
  addPart(group, new THREE.CylinderGeometry(1.65, 1.65, 0.08, 8), pal.water, 8.6, 1.06, 5.2);

  // Spoked Wooden Cart (left flank)
  const cart = new THREE.Group();
  cart.position.set(-8.8, 0, 6.2);
  cart.rotation.y = 0.22;
  addPart(cart, new THREE.BoxGeometry(1.9, 0.9, 3.0), pal.wood, 0, 1.15, 0);
  for (const wx of [-1.05, 1.05]) {
    addPart(cart, new THREE.TorusGeometry(0.68, 0.08, 8, 16), pal.woodDark, wx, 0.72, 0, 0, PI / 2);
    for (let sp = 0; sp < 4; sp++) {
      addPart(cart, new THREE.CylinderGeometry(0.03, 0.03, 1.32, 6), pal.wood, wx, 0.72, 0, (sp * PI) / 4);
    }
  }
  group.add(cart);

  // Two Sculpted Organic Fresh Nisaean Relay Horses waiting saddled!
  const nextCoatIndex = (stationIndex + 1) % 4;
  const hLeft = createSculptedHorse(pal, pal.horseCoats[nextCoatIndex], { withSaddle: true, royalHarness: true });
  hLeft.body.position.set(-6.8, 0, -2.8);
  hLeft.body.rotation.y = PI * 0.76;
  group.add(hLeft.body);

  const hRight = createSculptedHorse(pal, pal.horseCoats[(nextCoatIndex + 1) % 4], {
    withSaddle: true,
    royalHarness: true,
  });
  hRight.body.position.set(7.2, 0, -4.6);
  hRight.body.rotation.y = -PI * 0.72;
  group.add(hRight.body);

  // Detailed Articulated Relay Master (Persian tunic, golden sash, curled beard, crimson tiara)
  const master = new THREE.Group();
  master.position.set(-5.2, 0, -1.2);
  master.rotation.y = PI * 0.44;
  addPart(master, new THREE.CylinderGeometry(0.28, 0.42, 1.38, 12), pal.lapis, 0, 0.7, 0);
  addPart(master, new THREE.CylinderGeometry(0.32, 0.32, 0.14, 12), pal.gold, 0, 1.02, 0);
  addPart(master, new THREE.CylinderGeometry(0.32, 0.27, 0.48, 12), pal.lapis, 0, 1.32, 0);
  addPart(master, new THREE.SphereGeometry(0.19, 12, 10), pal.skin, 0, 1.72, 0);
  addPart(master, new THREE.BoxGeometry(0.19, 0.2, 0.12), pal.beard, 0, 1.6, 0.11);
  addPart(master, new THREE.CylinderGeometry(0.2, 0.21, 0.22, 12), pal.crimson, 0, 1.88, 0);
  addPart(master, new THREE.TorusGeometry(0.2, 0.028, 6, 14), pal.gold, 0, 1.8, 0, PI / 2);
  addPart(master, new THREE.CylinderGeometry(0.07, 0.06, 0.62, 8), pal.lapis, 0.36, 1.35, 0.16, -0.6, 0, -0.5);
  group.add(master);

  // Glowing Golden Relay Swap Beacon Ring
  const beaconRing = new THREE.Mesh(new THREE.RingGeometry(2.7, 3.35, 36), pal.beaconGold.clone());
  beaconRing.rotation.x = -PI / 2;
  beaconRing.position.set(0, 0.09, -1.2);
  group.add(beaconRing);

  return {
    group,
    zCenter,
    stationIndex,
    beaconRing,
    swapped: false,
    nextCoatIndex,
    lanternGlows,
  };
}

export type RaiderRole = 'lancer' | 'archer' | 'captain';

export interface MountedRaiderRig {
  root: THREE.Group;
  horseBody: THREE.Group;
  legs: THREE.Group[];
  riderTorso: THREE.Group;
  weaponArm: THREE.Group;
  hpFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  hitMaterials: THREE.MeshStandardMaterial[];
}

/**
 * High-Detail Chapter I/II-Caliber Mounted Bandit / Rebel Raider!
 * Oriented facing +Z (straight toward the courier when charging head-on!).
 */
export function createMountedRaiderRig(pal: RoyalRoadPalette, role: RaiderRole): MountedRaiderRig {
  const root = new THREE.Group();
  const hitMaterials: THREE.MeshStandardMaterial[] = [];

  const isCap = role === 'captain';
  const horseCoat = (isCap ? pal.horseCoats[2] : pal.horseCoats[role === 'archer' ? 3 : 0]).clone();
  const riderTunic = (isCap ? pal.crimson : pal.rebelDark).clone();
  const riderCloak = (isCap ? pal.gold : pal.rebelCloak).clone();
  const armorMat = (isCap ? pal.gold : pal.bronze).clone();
  hitMaterials.push(horseCoat, riderTunic, riderCloak, armorMat);

  // Organic multi-part galloping warhorse facing +Z
  const horse = createSculptedHorse(pal, horseCoat, { withSaddle: true, royalHarness: isCap });
  const horseBody = horse.body;
  root.add(horseBody);

  // Chapter I/II-Caliber Articulated Armored Rider facing +Z
  const riderTorso = new THREE.Group();
  riderTorso.position.set(0, 1.72, -0.02);
  horseBody.add(riderTorso);

  // Rider booted legs gripping saddle flanks
  for (const s of [-1, 1]) {
    addPart(riderTorso, new THREE.CylinderGeometry(0.1, 0.08, 0.56, 8), pal.leather, s * 0.36, -0.22, 0.05, 0.25, 0, s * 0.14);
    addPart(riderTorso, new THREE.BoxGeometry(0.14, 0.13, 0.24), pal.leather, s * 0.4, -0.52, 0.16);
  }

  // Tunic, bronze pectoral cuirass, belt & buckle, shoulder pauldrons & flowing back cape
  addPart(riderTorso, new THREE.CylinderGeometry(0.3, 0.25, 0.62, 12), riderTunic, 0, 0.36, 0);
  addPart(riderTorso, new THREE.CylinderGeometry(0.32, 0.27, 0.38, 12), armorMat, 0, 0.42, 0);
  addPart(riderTorso, new THREE.CylinderGeometry(0.28, 0.28, 0.1, 12), pal.leather, 0, 0.14, 0);
  addPart(riderTorso, new THREE.CylinderGeometry(0.08, 0.08, 0.04, 10), pal.gold, 0, 0.14, 0.28, PI / 2);

  for (const s of [-1, 1]) {
    addPart(riderTorso, new THREE.SphereGeometry(0.14, 10, 8), armorMat, s * 0.34, 0.64, 0);
    addPart(riderTorso, new THREE.TorusGeometry(0.13, 0.022, 6, 12), pal.gold, s * 0.34, 0.62, 0, PI / 2);
  }

  // Sweeping cape streaming behind (-Z)
  addPart(
    riderTorso,
    new THREE.CylinderGeometry(0.28, 0.46, 0.94, 10, 1, true, PI * 0.62, PI * 0.76),
    riderCloak,
    0,
    0.16,
    -0.14,
    0.26
  );

  // Sculpted Face, Nose, Curled Beard & Detailed Helmet/Turban (facing +Z)
  addPart(riderTorso, new THREE.SphereGeometry(0.19, 12, 10), pal.skin, 0, 0.88, 0);
  addPart(riderTorso, new THREE.BoxGeometry(0.04, 0.07, 0.05), pal.skin, 0, 0.87, 0.18);
  addPart(riderTorso, new THREE.BoxGeometry(0.2, 0.2, 0.12), pal.beard, 0, 0.76, 0.12);

  if (isCap) {
    // Rebel Captain: Conical gilded bronze war helmet with crimson plume & cheek guards
    addPart(riderTorso, new THREE.CylinderGeometry(0.2, 0.21, 0.16, 12), pal.gold, 0, 0.98, 0);
    addPart(riderTorso, new THREE.ConeGeometry(0.21, 0.34, 12), pal.gold, 0, 1.22, 0);
    addPart(riderTorso, new THREE.BoxGeometry(0.05, 0.24, 0.36), pal.crimson, 0, 1.24, -0.05, -0.18);
    for (const s of [-1, 1]) {
      addPart(riderTorso, new THREE.BoxGeometry(0.045, 0.16, 0.11), pal.gold, s * 0.19, 0.84, 0.05);
    }
  } else if (role === 'lancer') {
    // Desert Raider Conical Smoked-Bronze Helmet + cloth desert wrap
    addPart(riderTorso, new THREE.CylinderGeometry(0.195, 0.205, 0.14, 12), pal.smokedBronze, 0, 0.97, 0);
    addPart(riderTorso, new THREE.ConeGeometry(0.2, 0.28, 12), pal.smokedBronze, 0, 1.18, 0);
    addPart(riderTorso, new THREE.TorusGeometry(0.2, 0.036, 8, 14), riderCloak, 0, 0.94, 0, PI / 2);
  } else {
    // Rebel Horse-Archer wrapped turban + face veil
    addPart(riderTorso, new THREE.CylinderGeometry(0.21, 0.2, 0.22, 12), riderCloak, 0, 1.0, 0);
    addPart(riderTorso, new THREE.TorusGeometry(0.21, 0.045, 8, 14), pal.rebelDark, 0, 0.97, 0, PI / 2);
  }

  // Left arm (holding reins or embossed round rebel shield)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 0.6, 0);
  addPart(leftArm, new THREE.CylinderGeometry(0.075, 0.065, 0.34, 8), riderTunic, 0, -0.17, 0.06, -0.35);
  addPart(leftArm, new THREE.CylinderGeometry(0.068, 0.06, 0.3, 8), armorMat, 0, -0.4, 0.18, -0.55);
  if (role !== 'archer') {
    addPart(leftArm, new THREE.CylinderGeometry(0.38, 0.38, 0.05, 16), pal.rebelDark, -0.1, -0.36, 0.28, PI / 2);
    addPart(leftArm, new THREE.TorusGeometry(0.37, 0.03, 8, 18), armorMat, -0.1, -0.36, 0.29);
    addPart(leftArm, new THREE.SphereGeometry(0.09, 10, 8), pal.gold, -0.1, -0.36, 0.32);
  }
  riderTorso.add(leftArm);

  // Right Weapon Arm (leveled Cavalry Lance pointing +Z or Drawn Recurve Bow facing +Z!)
  const weaponArm = new THREE.Group();
  weaponArm.position.set(0.36, 0.6, 0);
  riderTorso.add(weaponArm);

  addPart(weaponArm, new THREE.CylinderGeometry(0.075, 0.065, 0.34, 8), riderTunic, 0, -0.17, 0.08, -0.45);
  addPart(weaponArm, new THREE.CylinderGeometry(0.068, 0.06, 0.3, 8), armorMat, 0, -0.38, 0.22, -0.8);

  if (role === 'archer') {
    addPart(
      weaponArm,
      new THREE.TorusGeometry(0.45, 0.026, 7, 14, PI * 1.15),
      pal.wood,
      -0.12,
      -0.15,
      0.55,
      0,
      PI / 2,
      -PI * 0.56
    );
    // Quiver on back
    addPart(riderTorso, new THREE.CylinderGeometry(0.08, 0.06, 0.62, 8), pal.leather, -0.16, 0.45, -0.26, 0, 0, 0.32);
  } else {
    // Long steel-tipped cavalry lance couched forward (+Z)!
    addPart(weaponArm, new THREE.CylinderGeometry(0.026, 0.032, isCap ? 3.1 : 2.6, 8), pal.woodDark, 0.04, -0.28, 1.05, PI / 2);
    addPart(weaponArm, new THREE.ConeGeometry(0.07, 0.38, 6), isCap ? pal.gold : pal.steel, 0.04, -0.28, isCap ? 2.75 : 2.5, PI / 2);
    addPart(weaponArm, new THREE.CylinderGeometry(0.04, 0.036, 0.14, 8), pal.crimson, 0.04, -0.28, isCap ? 2.4 : 2.15, PI / 2);
  }

  // Contact shadow disc
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.8), pal.contactShadow);
  shadow.rotation.x = -PI / 2;
  shadow.position.y = 0.05;
  root.add(shadow);

  // Diegetic floating health bar (wider imperial boss bar for the Rebel Captain)
  const barW = isCap ? 1.72 : 1.22;
  const fillW = isCap ? 1.64 : 1.16;
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, isCap ? 3.65 : 3.45, 0);
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(barW, isCap ? 0.17 : 0.13),
    new THREE.MeshBasicMaterial({ color: 0x1a0b0b, side: THREE.DoubleSide })
  );
  hpBarGroup.add(hpBg);
  const hpFillGeo = new THREE.PlaneGeometry(fillW, isCap ? 0.11 : 0.08);
  hpFillGeo.translate(fillW * 0.5, 0, 0);
  const hpFill = new THREE.Mesh(
    hpFillGeo,
    new THREE.MeshBasicMaterial({ color: isCap ? 0xf59e0b : 0xdc2626, side: THREE.DoubleSide })
  );
  hpFill.position.set(-fillW * 0.5, 0, 0.01);
  hpBarGroup.add(hpFill);
  root.add(hpBarGroup);

  if (isCap) {
    root.scale.setScalar(1.16);
  }

  return { root, horseBody, legs: horse.legs, riderTorso, weaponArm, hpFill, hpBarGroup, hitMaterials };
}

export interface RoadsideArcherRig {
  root: THREE.Group;
  torso: THREE.Group;
  hpFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  hitMaterials: THREE.MeshStandardMaterial[];
}

/** High-Detail Articulated Roadside Rebel Ambush Archer (Chapter I/II Warrior caliber) */
export function createRoadsideArcherRig(pal: RoyalRoadPalette): RoadsideArcherRig {
  const root = new THREE.Group();
  const tunic = pal.rebelDark.clone();
  const cloak = pal.rebelCloak.clone();
  const armor = pal.smokedBronze.clone();
  const hitMaterials = [tunic, cloak, armor];

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), pal.contactShadow);
  shadow.rotation.x = -PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  for (const sx of [-0.15, 0.15]) {
    addPart(root, new THREE.CylinderGeometry(0.095, 0.08, 0.66, 8), pal.leather, sx, 0.4, 0);
    addPart(root, new THREE.BoxGeometry(0.15, 0.13, 0.24), pal.leather, sx, 0.08, 0.04);
  }

  const torso = new THREE.Group();
  torso.position.y = 0.78;
  root.add(torso);

  addPart(torso, new THREE.CylinderGeometry(0.24, 0.35, 0.56, 12), tunic, 0, 0.08, 0);
  addPart(torso, new THREE.CylinderGeometry(0.3, 0.24, 0.56, 12), tunic, 0, 0.54, 0);
  addPart(torso, new THREE.CylinderGeometry(0.31, 0.26, 0.34, 10), armor, 0, 0.58, 0);
  addPart(torso, new THREE.CylinderGeometry(0.27, 0.27, 0.1, 12), pal.leather, 0, 0.34, 0);
  addPart(torso, new THREE.CylinderGeometry(0.08, 0.06, 0.62, 8), pal.leather, -0.15, 0.58, -0.25, 0, 0, 0.32);

  addPart(torso, new THREE.SphereGeometry(0.185, 12, 10), pal.skin, 0, 1.02, 0);
  addPart(torso, new THREE.BoxGeometry(0.19, 0.19, 0.12), pal.beard, 0, 0.91, 0.12);
  addPart(torso, new THREE.CylinderGeometry(0.2, 0.195, 0.2, 12), cloak, 0, 1.15, 0);
  addPart(torso, new THREE.TorusGeometry(0.2, 0.04, 8, 14), tunic, 0, 1.12, 0, PI / 2);

  // Arms holding drawn Persian recurve bow
  addPart(torso, new THREE.CylinderGeometry(0.072, 0.062, 0.46, 8), tunic, -0.34, 0.56, 0.18, -1.1);
  addPart(torso, new THREE.CylinderGeometry(0.072, 0.062, 0.44, 8), tunic, 0.34, 0.56, 0.12, -0.8);
  addPart(
    torso,
    new THREE.TorusGeometry(0.46, 0.025, 7, 14, PI * 1.15),
    pal.wood,
    -0.22,
    0.58,
    0.46,
    0,
    PI / 2,
    -PI * 0.56
  );

  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, 2.38, 0);
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.11),
    new THREE.MeshBasicMaterial({ color: 0x1a0b0b, side: THREE.DoubleSide })
  );
  hpBarGroup.add(hpBg);
  const hpFillGeo = new THREE.PlaneGeometry(0.9, 0.07);
  hpFillGeo.translate(0.45, 0, 0);
  const hpFill = new THREE.Mesh(
    hpFillGeo,
    new THREE.MeshBasicMaterial({ color: 0xe11d48, side: THREE.DoubleSide })
  );
  hpFill.position.set(-0.45, 0, 0.01);
  hpBarGroup.add(hpFill);
  root.add(hpBarGroup);

  return { root, torso, hpFill, hpBarGroup, hitMaterials };
}

export function createArrowMesh(pal: RoyalRoadPalette, enemy: boolean): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 6), pal.wood);
  shaft.rotation.x = PI / 2;
  g.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 4), enemy ? pal.steel : pal.gold);
  head.position.z = -0.52;
  head.rotation.x = -PI / 2;
  g.add(head);
  const fletch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.2), enemy ? pal.rebelCloak : pal.crimson);
  fletch.position.z = 0.36;
  g.add(fletch);
  return g;
}

export type ObstacleKind = 'log' | 'boulder' | 'rockslide';

/**
 * Strictly natural road hazards along the Royal Road:
 * storm-felled cedar/cypress tree trunks, fallen mountain boulders, and mountain rockslides.
 */
export function createRoadObstacleMesh(pal: RoyalRoadPalette, kind: ObstacleKind): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'log') {
    // Storm-felled tree trunk with natural broken limbs & foliage tufts
    addPart(g, new THREE.CylinderGeometry(0.36, 0.46, 4.7, 10), pal.woodDark, 0, 0.4, 0, 0, 0.08, PI / 2);
    addPart(g, new THREE.CylinderGeometry(0.11, 0.19, 1.45, 7), pal.wood, 1.15, 0.72, 0.24, 0.2, 0.1, -0.52);
    addPart(g, new THREE.CylinderGeometry(0.1, 0.16, 1.15, 7), pal.wood, -1.25, 0.66, -0.18, -0.18, 0, 0.58);
    addPart(g, new THREE.DodecahedronGeometry(0.45, 0), pal.cypress, 1.68, 0.96, 0.34);
    addPart(g, new THREE.DodecahedronGeometry(0.38, 0), pal.cypress, -1.62, 0.85, -0.22);
  } else if (kind === 'rockslide') {
    // Natural jagged mountain rockfall & fallen crag cluster
    const center = addPart(g, new THREE.DodecahedronGeometry(0.95, 1), pal.rock, 0, 0.56, 0, 0.2, 0.4, 0.1);
    center.scale.set(1.45, 0.86, 1.1);
    const left = addPart(g, new THREE.DodecahedronGeometry(0.68, 1), pal.rock, -1.35, 0.42, 0.18, 0.3, 1.1, 0.2);
    left.scale.set(1.2, 0.82, 0.95);
    const right = addPart(g, new THREE.DodecahedronGeometry(0.72, 1), pal.rock, 1.32, 0.45, -0.16, 0.1, 2.0, 0.3);
    right.scale.set(1.15, 0.85, 1.0);
    addPart(g, new THREE.DodecahedronGeometry(0.36, 0), pal.rock, -0.55, 0.24, 0.62);
    addPart(g, new THREE.DodecahedronGeometry(0.34, 0), pal.rock, 0.65, 0.22, -0.58);
  } else {
    // Fallen limestone boulder & smaller stones
    const rockMain = addPart(g, new THREE.DodecahedronGeometry(0.94, 1), pal.rock, 0, 0.56, 0);
    rockMain.scale.set(1.52, 0.84, 1.06);
    addPart(g, new THREE.DodecahedronGeometry(0.56, 1), pal.rock, 1.08, 0.35, 0.24);
    addPart(g, new THREE.DodecahedronGeometry(0.42, 0), pal.rock, -0.96, 0.28, -0.22);
  }
  return g;
}

/**
 * Sculpted Gilded Achaemenid Winged Sun-Disc / Faravahar Architectural Relief
 * crowning the Apadana Palace portico of Sardis.
 */
export function createWingedSunRelief(pal: RoyalRoadPalette): THREE.Group {
  const g = new THREE.Group();
  // Central solar ring & royal figure silhouette
  addPart(g, new THREE.TorusGeometry(0.72, 0.12, 10, 24), pal.gold, 0, 0, 0, 0, 0, 0, false);
  addPart(g, new THREE.CylinderGeometry(0.24, 0.28, 0.88, 10), pal.gold, 0, 0.52, 0, 0, 0, 0, false);
  addPart(g, new THREE.CylinderGeometry(0.26, 0.24, 0.28, 10), pal.lapis, 0, 1.08, 0, 0, 0, 0, false);
  // Sweeping layered wings
  for (const s of [-1, 1]) {
    addPart(g, new THREE.BoxGeometry(3.4, 0.26, 0.16), pal.gold, s * 2.2, 0.36, 0, 0, 0, s * 0.04, false);
    addPart(g, new THREE.BoxGeometry(3.0, 0.22, 0.15), pal.lapis, s * 2.0, 0.06, 0, 0, 0, s * 0.02, false);
    addPart(g, new THREE.BoxGeometry(2.5, 0.22, 0.14), pal.gold, s * 1.75, -0.22, 0, 0, 0, -s * 0.03, false);
    // Flowing lower tendrils
    addPart(g, new THREE.TorusGeometry(0.85, 0.07, 6, 16, PI * 0.65), pal.gold, s * 1.15, -0.78, 0, 0, 0, s > 0 ? -0.4 : PI + 0.4, false);
  }
  // Fanned tail feathers
  addPart(g, new THREE.CylinderGeometry(0.32, 0.95, 0.92, 8), pal.gold, 0, -0.82, 0, 0, 0, 0, false);
  return g;
}

/**
 * Satrap Artaphernes of Sardis (Brother of Darius) awaiting the Royal Decree in the Sardis Apadana Courtyard.
 */
export interface SatrapRig {
  root: THREE.Group;
  rightArm: THREE.Group;
}

export function createSatrapOfSardis(pal: RoyalRoadPalette): SatrapRig {
  const root = new THREE.Group();

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), pal.contactShadow);
  shadow.rotation.x = -PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  // Pleated Lapis-Blue & Gold Satrapal Kandys Robe with crimson imperial mantle
  addPart(root, new THREE.CylinderGeometry(0.35, 0.58, 1.62, 16), pal.lapis, 0, 0.82, 0);
  addPart(root, new THREE.CylinderGeometry(0.57, 0.59, 0.1, 16), pal.gold, 0, 0.09, 0);
  addPart(root, new THREE.BoxGeometry(0.14, 1.46, 0.06), pal.crimson, 0, 0.82, 0.41);
  addPart(root, new THREE.BoxGeometry(0.06, 1.46, 0.07), pal.gold, 0, 0.82, 0.42);
  addPart(root, new THREE.CylinderGeometry(0.41, 0.41, 0.15, 16), pal.gold, 0, 1.14, 0);
  addPart(
    root,
    new THREE.CylinderGeometry(0.4, 0.62, 1.44, 16, 1, true, PI * 0.48, PI * 1.04),
    pal.crimson,
    0,
    0.94,
    -0.08
  );
  addPart(root, new THREE.TorusGeometry(0.37, 0.042, 8, 18), pal.gold, 0, 1.65, 0, PI / 2);

  // Sculpted face, curled Persian beard & fluted crimson-gold satrapal tiara
  addPart(root, new THREE.SphereGeometry(0.21, 14, 12), pal.skin, 0, 1.92, 0);
  addPart(root, new THREE.BoxGeometry(0.045, 0.07, 0.05), pal.skin, 0, 1.91, 0.2);
  addPart(root, new THREE.BoxGeometry(0.23, 0.28, 0.14), pal.beard, 0, 1.75, 0.13);
  addPart(root, new THREE.CylinderGeometry(0.22, 0.21, 0.3, 14), pal.crimson, 0, 2.18, 0);
  addPart(root, new THREE.TorusGeometry(0.215, 0.036, 8, 16), pal.gold, 0, 2.08, 0, PI / 2);
  addPart(root, new THREE.CylinderGeometry(0.23, 0.22, 0.08, 14), pal.gold, 0, 2.34, 0);

  // Left arm holding gilded staff of satrapal authority
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, 1.56, 0);
  addPart(leftArm, new THREE.CylinderGeometry(0.095, 0.08, 0.66, 10), pal.lapis, 0, -0.32, 0.08, -0.35);
  addPart(leftArm, new THREE.SphereGeometry(0.08, 10, 8), pal.skin, 0, -0.62, 0.18);
  addPart(leftArm, new THREE.CylinderGeometry(0.03, 0.032, 2.35, 8), pal.gold, -0.05, -0.45, 0.22);
  addPart(leftArm, new THREE.SphereGeometry(0.085, 10, 8), pal.gold, -0.05, 0.78, 0.22);
  root.add(leftArm);

  // Articulated right arm reaching forward in salute to accept the Royal Decree
  const rightArm = new THREE.Group();
  rightArm.position.set(0.42, 1.58, 0);
  addPart(rightArm, new THREE.CylinderGeometry(0.095, 0.08, 0.66, 10), pal.lapis, 0, -0.32, 0.06, -0.25);
  addPart(rightArm, new THREE.TorusGeometry(0.085, 0.022, 6, 12), pal.gold, 0, -0.6, 0.14, PI / 2);
  addPart(rightArm, new THREE.SphereGeometry(0.08, 10, 8), pal.skin, 0, -0.66, 0.16);
  root.add(rightArm);

  return { root, rightArm };
}

export interface DaricSealShowcase {
  group: THREE.Group;
  coinGroup: THREE.Group;
  sealGroup: THREE.Group;
  light: THREE.PointLight;
}

/**
 * Floating 3D Real-Photo Gold Daric Coin (image_a16d7b1b.png) + Real-Photo Darius Cylinder Seal (image_3acdaf29.png)
 * elevated above a carved Achaemenid marble altar pedestal inside the Satrapal Palace of Sardis!
 */
export function createDaricAndSealShowcase(
  pal: RoyalRoadPalette,
  tx: RoyalRoadTextures
): DaricSealShowcase {
  const group = new THREE.Group();
  group.visible = false;

  // Left artifact: Real Gold Daric Coin on beveled 3D ancient hammered gold disc
  const coinGroup = new THREE.Group();
  coinGroup.position.set(-1.38, 0.25, 0);
  const coinRim = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.18, 40), pal.gold);
  coinRim.rotation.x = PI / 2;
  coinGroup.add(coinRim);
  const faceGeo = new THREE.CircleGeometry(0.99, 40);
  const faceFront = new THREE.Mesh(faceGeo, pal.daricGold);
  faceFront.position.z = 0.095;
  coinGroup.add(faceFront);
  const faceBack = new THREE.Mesh(faceGeo, pal.daricGold);
  faceBack.position.z = -0.095;
  faceBack.rotation.y = PI;
  coinGroup.add(faceBack);
  group.add(coinGroup);

  // Right artifact: Real Terracotta Cylinder Seal of Darius wrapped on sculpted golden-capped cylinder
  const sealGroup = new THREE.Group();
  sealGroup.position.set(1.38, 0.25, 0);
  const sealBody = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 1.88, 36, 1, true), pal.cylinderClay);
  sealGroup.add(sealBody);
  for (const sy of [-0.95, 0.95]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.14, 32), pal.gold);
    cap.position.y = sy;
    sealGroup.add(cap);
  }
  const sealPin = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 20), pal.gold);
  sealPin.position.y = 1.2;
  sealGroup.add(sealPin);
  group.add(sealGroup);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tx.glow,
      color: 0xffd773,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  halo.scale.set(7.8, 4.6, 1);
  halo.position.set(0, 0.25, -0.8);
  group.add(halo);

  const light = new THREE.PointLight(0xffd77c, 6, 16);
  light.position.set(0, 1.4, 2.8);
  group.add(light);

  return { group, coinGroup, sealGroup, light };
}
