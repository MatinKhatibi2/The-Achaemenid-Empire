import * as THREE from 'three';
import type { SikayauvatisTextures } from './sikayauvatisTextures';

export interface SikayauvatisPalette {
  gold: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  smokedBronze: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  obsidianBlack: THREE.MeshStandardMaterial;
  usurperPurple: THREE.MeshStandardMaterial;
  usurperTrim: THREE.MeshStandardMaterial;
  persianCrimson: THREE.MeshStandardMaterial;
  dariusPurple: THREE.MeshStandardMaterial;
  whiteRobe: THREE.MeshStandardMaterial;
  skin: THREE.MeshStandardMaterial;
  beard: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
  limestone: THREE.MeshStandardMaterial;
  darkStone: THREE.MeshStandardMaterial;
  tombStone: THREE.MeshStandardMaterial;
  flameCore: THREE.MeshBasicMaterial;
  shieldFace: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createSikayauvatisPalette(tx: SikayauvatisTextures): SikayauvatisPalette {
  const mats: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  return {
    gold: reg(new THREE.MeshStandardMaterial({ color: 0xe3b84c, roughness: 0.28, metalness: 0.85 })),
    bronze: reg(new THREE.MeshStandardMaterial({ color: 0x9b7030, roughness: 0.4, metalness: 0.72 })),
    smokedBronze: reg(new THREE.MeshStandardMaterial({ color: 0x52453c, roughness: 0.36, metalness: 0.78 })),
    steel: reg(new THREE.MeshStandardMaterial({ color: 0xcbd4e1, roughness: 0.22, metalness: 0.9 })),
    obsidianBlack: reg(new THREE.MeshStandardMaterial({ color: 0x16141c, roughness: 0.86, metalness: 0.08 })),
    usurperPurple: reg(new THREE.MeshStandardMaterial({ color: 0x3b1854, roughness: 0.82, metalness: 0.12 })),
    usurperTrim: reg(new THREE.MeshStandardMaterial({ color: 0x6e3594, roughness: 0.65, metalness: 0.28 })),
    persianCrimson: reg(new THREE.MeshStandardMaterial({ color: 0x9e1c1a, roughness: 0.82, metalness: 0.06 })),
    dariusPurple: reg(new THREE.MeshStandardMaterial({ color: 0x5d1946, roughness: 0.72, metalness: 0.14 })),
    whiteRobe: reg(new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.86, metalness: 0.02 })),
    skin: reg(new THREE.MeshStandardMaterial({ color: 0xc29064, roughness: 0.78, metalness: 0.02 })),
    beard: reg(new THREE.MeshStandardMaterial({ color: 0x1a1310, roughness: 0.9, metalness: 0.04 })),
    wood: reg(new THREE.MeshStandardMaterial({ color: 0x4b311d, roughness: 0.88, metalness: 0.04 })),
    leather: reg(new THREE.MeshStandardMaterial({ color: 0x3a2415, roughness: 0.82, metalness: 0.08 })),
    limestone: reg(
      new THREE.MeshStandardMaterial({
        map: tx.ashlar,
        bumpMap: tx.ashlarBump,
        bumpScale: 0.14,
        roughness: 0.84,
        metalness: 0.05,
      }),
    ),
    darkStone: reg(
      new THREE.MeshStandardMaterial({
        map: tx.rock,
        bumpMap: tx.rockBump,
        bumpScale: 0.18,
        roughness: 0.9,
        metalness: 0.04,
      }),
    ),
    tombStone: reg(
      new THREE.MeshStandardMaterial({
        map: tx.tombStone,
        bumpMap: tx.ashlarBump,
        bumpScale: 0.12,
        roughness: 0.82,
        metalness: 0.04,
      }),
    ),
    flameCore: reg(new THREE.MeshBasicMaterial({ color: 0xffd166 })),
    shieldFace: reg(
      new THREE.MeshStandardMaterial({
        map: tx.shieldFace,
        roughness: 0.34,
        metalness: 0.68,
      }),
    ),
    contactShadow: reg(
      new THREE.MeshBasicMaterial({
        map: tx.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.72,
      }),
    ),
    dispose: () => {
      mats.forEach((m) => m.dispose());
    },
  };
}

export interface ArticulatedUnitRig {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  hpBarBg?: THREE.Mesh;
  hpBarFill?: THREE.Mesh;
  standardCloth?: THREE.Mesh;
  auraRing?: THREE.Mesh;
  staffGlow?: THREE.Sprite;
  hitMaterials: THREE.MeshStandardMaterial[];
}

function addContactShadow(parent: THREE.Group, pal: SikayauvatisPalette, radius = 0.72): void {
  const s = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), pal.contactShadow);
  s.rotation.x = -Math.PI / 2;
  s.position.y = 0.025;
  parent.add(s);
}

/**
 * Ornate Achaemenid Crescent-Notched Shield (inspired by user's Immortal reference image_91535261.png).
 */
export function createAchaemenidShieldMesh(pal: SikayauvatisPalette, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * scale, 0.46 * scale, 0.045 * scale, 18), pal.shieldFace);
  face.rotation.x = Math.PI / 2;
  face.scale.set(0.86, 1, 1.18);
  g.add(face);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.44 * scale, 0.028 * scale, 8, 22), pal.gold);
  rim.scale.set(0.86, 1.18, 1);
  rim.position.z = 0.015 * scale;
  g.add(rim);

  // Embossed central boss
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.11 * scale, 12, 8), pal.gold);
  boss.scale.set(1, 1, 0.52);
  boss.position.z = 0.032 * scale;
  g.add(boss);

  // Side crescent notch accents (Dipylon/Achaemenid silhouette)
  for (const s of [-1, 1]) {
    const notch = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * scale, 0.08 * scale, 0.06 * scale, 10), pal.obsidianBlack);
    notch.rotation.x = Math.PI / 2;
    notch.position.set(s * 0.37 * scale, 0, 0.01 * scale);
    g.add(notch);
  }
  return g;
}

/**
 * Faithful 3D Tomb of Cyrus the Great at Pasargadae (inspired by user's image_18d02075.png & image_14d3ae98.png):
 * 6 stepped limestone plinth tiers + ashlar chamber + moulded cornice + dark recessed doorway + gabled stone roof.
 */
export function createTombOfCyrus(pal: SikayauvatisPalette): THREE.Group {
  const g = new THREE.Group();

  // 6 stepped plinth tiers
  const tiers: Array<[number, number, number]> = [
    [13.4, 1.15, 12.2],
    [11.8, 1.05, 10.6],
    [10.3, 0.95, 9.2],
    [8.9, 0.78, 7.9],
    [7.7, 0.72, 6.7],
    [6.6, 0.68, 5.7],
  ];
  let curY = 0;
  for (const [w, h, d] of tiers) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pal.tombStone);
    step.position.y = curY + h / 2;
    g.add(step);
    curY += h;
  }

  // Burial Chamber
  const chamberW = 5.4;
  const chamberH = 3.5;
  const chamberD = 4.6;
  const chamber = new THREE.Mesh(new THREE.BoxGeometry(chamberW, chamberH, chamberD), pal.tombStone);
  chamber.position.y = curY + chamberH / 2;
  g.add(chamber);

  // Dark recessed entrance doorway on front (+Z)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.05, 0.28), pal.limestone);
  doorFrame.position.set(0, curY + 1.05, chamberD / 2 + 0.06);
  g.add(doorFrame);
  const doorVoid = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.65, 0.32), pal.obsidianBlack);
  doorVoid.position.set(0, curY + 0.92, chamberD / 2 + 0.09);
  g.add(doorVoid);

  // Projecting Cornice
  const cornice1 = new THREE.Mesh(new THREE.BoxGeometry(chamberW + 0.55, 0.32, chamberD + 0.55), pal.tombStone);
  cornice1.position.y = curY + chamberH + 0.16;
  g.add(cornice1);
  const cornice2 = new THREE.Mesh(new THREE.BoxGeometry(chamberW + 0.85, 0.28, chamberD + 0.85), pal.tombStone);
  cornice2.position.y = curY + chamberH + 0.44;
  g.add(cornice2);

  // Pitched Gabled Roof (built with triangular prism geometry via ExtrudeGeometry)
  const roofBaseY = curY + chamberH + 0.56;
  const gableShape = new THREE.Shape();
  const halfW = (chamberW + 0.65) / 2;
  gableShape.moveTo(-halfW, 0);
  gableShape.lineTo(halfW, 0);
  gableShape.lineTo(0, 1.85);
  gableShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: chamberD + 0.65,
    bevelEnabled: false,
  });
  roofGeo.translate(0, 0, -(chamberD + 0.65) / 2);
  const roof = new THREE.Mesh(roofGeo, pal.tombStone);
  roof.position.y = roofBaseY;
  g.add(roof);

  // Ridge capstone
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, chamberD + 0.72), pal.tombStone);
  ridge.position.y = roofBaseY + 1.88;
  g.add(ridge);

  return g;
}

/**
 * Iconic Achaemenid Double-Bull Column (inspired by user's image_2b60fae2.png):
 * Stepped square plinth, fluted limestone shaft, lotus bell collar, and twin back-to-back kneeling horned bulls!
 */
export function createDoubleBullColumn(height: number, pal: SikayauvatisPalette): THREE.Group {
  const g = new THREE.Group();

  // Stepped square plinth + torus base
  const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 2.4), pal.limestone);
  plinth1.position.y = 0.225;
  g.add(plinth1);
  const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.38, 1.9), pal.limestone);
  plinth2.position.y = 0.64;
  g.add(plinth2);
  const torusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.88, 0.42, 16), pal.limestone);
  torusBase.position.y = 1.04;
  g.add(torusBase);

  // Fluted tall shaft
  const shaftH = Math.max(3.5, height - 3.2);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.68, shaftH, 16), pal.limestone);
  shaft.position.y = 1.25 + shaftH / 2;
  g.add(shaft);

  // Lotus bell collar + volute necking
  const capY = 1.25 + shaftH;
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.56, 0.68, 14), pal.limestone);
  bell.position.y = capY + 0.34;
  g.add(bell);
  const collarGold = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.14, 14), pal.bronze);
  collarGold.position.y = capY + 0.72;
  g.add(collarGold);

  // Twin Back-to-Back Kneeling Bulls (protomes facing -X and +X)
  const bullY = capY + 1.28;
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 0.96), pal.limestone);
  saddle.position.y = bullY;
  g.add(saddle);

  for (const dir of [-1, 1]) {
    const bull = new THREE.Group();
    bull.position.set(dir * 0.88, bullY, 0);

    // Sculpted chest & folded kneeling forelegs
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.82, 0.92), pal.limestone);
    bull.add(chest);
    const foldLeg = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.82), pal.limestone);
    foldLeg.position.set(dir * 0.22, -0.34, 0);
    bull.add(foldLeg);

    // Neck & proud bull head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.52, 0.58), pal.limestone);
    head.position.set(dir * 0.44, 0.24, 0);
    head.rotation.z = -dir * 0.22;
    bull.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.44), pal.limestone);
    snout.position.set(dir * 0.78, 0.12, 0);
    bull.add(snout);

    // Curved horns (left & right)
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.52, 7), pal.bronze);
      horn.position.set(dir * 0.54, 0.54, side * 0.26);
      horn.rotation.x = side * 0.52;
      horn.rotation.z = -dir * 0.48;
      bull.add(horn);
      // Sculpted ear
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), pal.limestone);
      ear.position.set(dir * 0.34, 0.34, side * 0.34);
      bull.add(ear);
    }

    // Golden ceremonial neckband
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.96), pal.gold);
    band.position.set(dir * 0.08, 0.05, 0);
    bull.add(band);

    g.add(bull);
  }

  // Timber beam impost block resting between the twin bulls' backs
  const beamBlock = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.48, 1.35), pal.wood);
  beamBlock.position.y = bullY + 0.52;
  g.add(beamBlock);

  return g;
}

/**
 * Darius the Great Heroic Figure (for the Mount Behistun Dawn Finale, inspired by image_c0c1ddbf.png & image_d989068d.png):
 * Royal Tyrian purple & gold robe, rosette golden crown, curled beard, holding Persian recurve bow.
 */
export function createDariusHero(pal: SikayauvatisPalette): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, pal, 0.85);

  // Flowing pleated Persian robe (Tyrian purple & gold)
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 1.38, 12), pal.dariusPurple);
  robe.position.y = 0.74;
  g.add(robe);
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.48), pal.gold);
  sash.position.y = 1.04;
  g.add(sash);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.68, 0.38), pal.dariusPurple);
  torso.position.y = 1.44;
  g.add(torso);
  // Gold embroidered mantle over shoulders
  const mantle = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.44), pal.gold);
  mantle.position.y = 1.72;
  g.add(mantle);

  // Head + curled beard + tall Achaemenid rosette crown (kidaris)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), pal.skin);
  head.position.y = 1.98;
  g.add(head);
  const beard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.18), pal.beard);
  beard.position.set(0, 1.82, 0.12);
  g.add(beard);
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), pal.beard);
  hairBack.position.set(0, 1.94, -0.14);
  g.add(hairBack);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.2, 0.34, 14), pal.gold);
  crown.position.y = 2.24;
  g.add(crown);

  // Left arm holding upright Persian recurve bow
  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.62, 0.18), pal.dariusPurple);
  lArm.position.set(-0.44, 1.42, 0.14);
  lArm.rotation.x = -0.35;
  g.add(lArm);

  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.032, 8, 18, Math.PI * 1.15), pal.gold);
  bow.position.set(-0.5, 1.48, 0.42);
  bow.rotation.y = Math.PI / 2;
  bow.rotation.z = -Math.PI * 0.56;
  g.add(bow);

  // Right arm raised in Behistun greeting/oath gesture
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.64, 0.18), pal.dariusPurple);
  rArm.position.set(0.44, 1.62, 0.24);
  rArm.rotation.x = -1.15;
  g.add(rArm);

  return g;
}

/**
 * One of the Six Named Persian Noble Lords (Otanes, Gobryas, Hydarnes, Intaphrenes, Megabyzus, Ardumanish).
 * Crimson & gold regalia, ornate Achaemenid crescent shield on left arm, Akinakes sword in right hand.
 */
export function createPersianNoble(
  pal: SikayauvatisPalette,
  tx: SikayauvatisTextures,
  isStandardBearer: boolean,
): ArticulatedUnitRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  addContactShadow(root, pal, 0.65);

  const tunicMat = pal.persianCrimson.clone();
  const hitMaterials: THREE.MeshStandardMaterial[] = [tunicMat];

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.15, 0.72, 0);
  const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.72, 8), pal.leather);
  lMesh.position.y = -0.36;
  leftLeg.add(lMesh);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.15, 0.72, 0);
  const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.72, 8), pal.leather);
  rMesh.position.y = -0.36;
  rightLeg.add(rMesh);
  body.add(rightLeg);

  // Crimson tunic & bronze breastplate
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.36, 0.56, 10), tunicMat);
  skirt.position.y = 0.86;
  body.add(skirt);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.34), tunicMat);
  torso.position.y = 1.32;
  body.add(torso);
  const cuirass = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.38, 0.37), pal.gold);
  cuirass.position.y = 1.38;
  body.add(cuirass);
  const cape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.92, 0.07), pal.persianCrimson);
  cape.position.set(0, 1.15, -0.2);
  cape.rotation.x = 0.1;
  body.add(cape);

  // Head + Persian tiara/circlet + curled beard
  const head = new THREE.Group();
  head.position.y = 1.78;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), pal.skin);
  head.add(skull);
  const beard = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.15), pal.beard);
  beard.position.set(0, -0.14, 0.11);
  head.add(beard);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.2, 12), pal.persianCrimson);
  cap.position.y = 0.14;
  head.add(cap);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.024, 6, 16), pal.gold);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.08;
  head.add(band);
  body.add(head);

  // Left arm carrying ornate Achaemenid crescent shield (plus optional Derafsh Shahbaz standard on slot 0)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 1.54, 0);
  const laMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.52, 0.15), tunicMat);
  laMesh.position.y = -0.22;
  leftArm.add(laMesh);
  const shield = createAchaemenidShieldMesh(pal, 0.85);
  shield.position.set(-0.1, -0.26, 0.18);
  shield.rotation.y = -0.35;
  leftArm.add(shield);

  let standardCloth: THREE.Mesh | undefined;
  if (isStandardBearer) {
    const std = createPersianStandard(tx, pal);
    std.root.position.set(-0.18, -0.3, -0.06);
    std.root.scale.setScalar(0.86);
    leftArm.add(std.root);
    standardCloth = std.cloth;
  }
  body.add(leftArm);

  // Right arm holding Akinakes sword
  const rightArm = new THREE.Group();
  rightArm.position.set(0.36, 1.54, 0);
  const raMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.52, 0.15), tunicMat);
  raMesh.position.y = -0.22;
  rightArm.add(raMesh);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.88), pal.steel);
  blade.position.set(0, -0.44, 0.44);
  rightArm.add(blade);
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.07), pal.gold);
  hilt.position.set(0, -0.44, 0.05);
  rightArm.add(hilt);
  body.add(rightArm);

  // Floating wounded health bar
  const hpBarBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.82, 0.09),
    new THREE.MeshBasicMaterial({ color: 0x160a08, side: THREE.DoubleSide }),
  );
  hpBarBg.position.set(0, 2.34, 0);
  hpBarBg.visible = false;
  root.add(hpBarBg);

  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.055),
    new THREE.MeshBasicMaterial({ color: 0x38d98c, side: THREE.DoubleSide }),
  );
  hpBarFill.position.set(0, 0, 0.006);
  hpBarBg.add(hpBarFill);

  return {
    root,
    body,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    hpBarBg,
    hpBarFill,
    standardCloth,
    hitMaterials,
  };
}

export type UsurperRole = 'melee' | 'spearman' | 'archer';

/**
 * Gaumata's Usurper Guard: Black & dark royal purple robes with smoked dark bronze masks/helmets.
 * Supports 3 combat roles: melee swordsman, spear-thrower, and elevated archer.
 */
export function createGaumataGuard(role: UsurperRole, pal: SikayauvatisPalette): ArticulatedUnitRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  addContactShadow(root, pal, 0.65);

  const robeMat = pal.obsidianBlack.clone();
  const violetMat = pal.usurperPurple.clone();
  const hitMaterials: THREE.MeshStandardMaterial[] = [robeMat, violetMat];

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.15, 0.72, 0);
  const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.72, 8), robeMat);
  lMesh.position.y = -0.36;
  leftLeg.add(lMesh);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.15, 0.72, 0);
  const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.72, 8), robeMat);
  rMesh.position.y = -0.36;
  rightLeg.add(rMesh);
  body.add(rightLeg);

  // Dark obsidian robe + deep purple tabard + smoked bronze pauldrons
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.38, 0.6, 10), robeMat);
  skirt.position.y = 0.86;
  body.add(skirt);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.64, 0.35), violetMat);
  torso.position.y = 1.34;
  body.add(torso);
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.38), pal.smokedBronze);
  chestPlate.position.y = 1.42;
  body.add(chestPlate);
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.38), pal.usurperTrim);
  sash.position.y = 1.06;
  body.add(sash);

  // Head + Smoked Bronze Mask & Magian Hood/Cap
  const head = new THREE.Group();
  head.position.y = 1.82;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), pal.skin);
  head.add(skull);
  const mask = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.17, 0.22, 10, 1, false, -0.9, 1.8), pal.smokedBronze);
  mask.position.set(0, -0.02, 0.03);
  head.add(mask);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.32, 10), role === 'archer' ? violetMat : robeMat);
  hood.position.y = 0.22;
  head.add(hood);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 6, 12), pal.smokedBronze);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.08;
  head.add(rim);
  body.add(head);

  // Left arm
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.37, 1.54, 0);
  const laMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.54, 0.15), robeMat);
  laMesh.position.y = -0.22;
  leftArm.add(laMesh);

  if (role === 'archer') {
    // Recurve bow in left hand
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.026, 7, 16, Math.PI * 1.15), pal.wood);
    bow.position.set(0, -0.34, 0.28);
    bow.rotation.y = Math.PI / 2;
    bow.rotation.z = -Math.PI * 0.58;
    leftArm.add(bow);
    // Quiver on back
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.62, 8), pal.leather);
    quiver.position.set(-0.14, 1.44, -0.24);
    quiver.rotation.z = 0.32;
    body.add(quiver);
  } else if (role === 'melee') {
    // Dark smoked-bronze buckler
    const buckler = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 12), pal.smokedBronze);
    buckler.rotation.x = Math.PI / 2;
    buckler.position.set(-0.08, -0.26, 0.16);
    leftArm.add(buckler);
  }
  body.add(leftArm);

  // Right arm with role weapon
  const rightArm = new THREE.Group();
  rightArm.position.set(0.37, 1.54, 0);
  const raMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.54, 0.15), robeMat);
  raMesh.position.y = -0.22;
  rightArm.add(raMesh);

  if (role === 'spearman') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 2.25, 7), pal.wood);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.set(0, -0.36, 0.45);
    rightArm.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.34, 6), pal.steel);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, -0.36, 1.65);
    rightArm.add(tip);
  } else if (role === 'melee') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 0.92), pal.steel);
    blade.position.set(0, -0.44, 0.45);
    rightArm.add(blade);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.06), pal.smokedBronze);
    guard.position.set(0, -0.44, 0.04);
    rightArm.add(guard);
  } else {
    // Archer draw arrow
    const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), pal.wood);
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(-0.08, -0.34, 0.24);
    rightArm.add(arrow);
  }
  body.add(rightArm);

  // Floating HP bar
  const hpBarBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.09),
    new THREE.MeshBasicMaterial({ color: 0x160a1e, side: THREE.DoubleSide }),
  );
  hpBarBg.position.set(0, 2.38, 0);
  hpBarBg.visible = false;
  root.add(hpBarBg);

  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(0.78, 0.055),
    new THREE.MeshBasicMaterial({ color: 0xc0392b, side: THREE.DoubleSide }),
  );
  hpBarFill.position.set(0, 0, 0.006);
  hpBarBg.add(hpBarFill);

  return { root, body, head, leftArm, rightArm, leftLeg, rightLeg, hpBarBg, hpBarFill, hitMaterials };
}

/**
 * Boss: Gaumata the Magus (inspired by user's image_3030ec3a.png & image_fcf5bb36.png):
 * Smooth rounded Magian hair/cap contour, distinctive long pointed beard, stolen Tyrian purple & gold cloak
 * over obsidian priestly robes, curved Magian blade + glowing bronze fire-scepter, flame-nova ground ring.
 */
export function createBossGaumata(pal: SikayauvatisPalette, tx: SikayauvatisTextures): ArticulatedUnitRig {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  addContactShadow(root, pal, 1.2);

  const robeMat = pal.obsidianBlack.clone();
  const cloakMat = pal.usurperPurple.clone();
  const hitMaterials: THREE.MeshStandardMaterial[] = [robeMat, cloakMat];

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.22, 0.9, 0);
  const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.9, 8), robeMat);
  lMesh.position.y = -0.45;
  leftLeg.add(lMesh);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.22, 0.9, 0);
  const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.9, 8), robeMat);
  rMesh.position.y = -0.45;
  rightLeg.add(rMesh);
  body.add(rightLeg);

  // Towering priestly obsidian robe + stolen royal purple/gold cloak
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.56, 0.88, 12), robeMat);
  skirt.position.y = 1.04;
  body.add(skirt);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.84, 0.46), robeMat);
  torso.position.y = 1.72;
  body.add(torso);
  const stolenMantle = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.36, 0.52), cloakMat);
  stolenMantle.position.y = 2.02;
  body.add(stolenMantle);
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.5), pal.gold);
  goldTrim.position.y = 1.38;
  body.add(goldTrim);
  const cloak = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.56, 0.08), cloakMat);
  cloak.position.set(0, 1.44, -0.28);
  cloak.rotation.x = 0.14;
  body.add(cloak);

  // Head inspired by image_3030ec3a.png & image_fcf5bb36.png:
  // Smooth rounded Magian hair/hood sweeping back + sharp pointed beard + stolen thin gold circlet
  const head = new THREE.Group();
  head.position.y = 2.38;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), pal.skin);
  head.add(skull);
  const magianHair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 12, 10), pal.beard);
  magianHair.scale.set(1.02, 1.05, 1.15);
  magianHair.position.set(0, 0.04, -0.08);
  head.add(magianHair);
  const napeHair = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.34, 10), pal.beard);
  napeHair.position.set(0, -0.16, -0.14);
  head.add(napeHair);
  // Pointed Magian beard
  const pointedBeard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 8), pal.beard);
  pointedBeard.rotation.x = Math.PI;
  pointedBeard.position.set(0, -0.24, 0.14);
  head.add(pointedBeard);
  // Stolen golden royal circlet
  const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.026, 6, 18), pal.gold);
  circlet.rotation.x = Math.PI / 2;
  circlet.position.y = 0.14;
  head.add(circlet);
  body.add(head);

  // Left arm holding glowing Bronze Fire-Scepter
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.52, 2.02, 0);
  const laMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.2), cloakMat);
  laMesh.position.y = -0.3;
  leftArm.add(laMesh);
  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 2.1, 8), pal.bronze);
  staff.position.set(0, -0.1, 0.28);
  staff.rotation.x = 0.24;
  leftArm.add(staff);
  const brazierCup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.07, 0.22, 10), pal.gold);
  brazierCup.position.set(0, 0.94, 0.52);
  leftArm.add(brazierCup);
  const staffFlame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 8), pal.flameCore);
  staffFlame.position.set(0, 1.14, 0.52);
  leftArm.add(staffFlame);
  const staffGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tx.glow,
      color: 0xff8424,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  staffGlow.scale.set(1.4, 1.4, 1);
  staffGlow.position.set(0, 1.15, 0.52);
  leftArm.add(staffGlow);
  body.add(leftArm);

  // Right arm holding long curved Magian blade
  const rightArm = new THREE.Group();
  rightArm.position.set(0.52, 2.02, 0);
  const raMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.2), cloakMat);
  raMesh.position.y = -0.3;
  rightArm.add(raMesh);
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.08), pal.gold);
  hilt.position.set(0, -0.56, 0.14);
  rightArm.add(hilt);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 1.38), pal.steel);
  blade.position.set(0, -0.56, 0.84);
  rightArm.add(blade);
  body.add(rightArm);

  // Expanding Flame Nova Telegraph Ring on the floor
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.22, 32),
    new THREE.MeshBasicMaterial({
      color: 0xff7a22,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.08;
  root.add(auraRing);

  return { root, body, head, leftArm, rightArm, leftLeg, rightLeg, auraRing, staffGlow, hitMaterials };
}

/** First-Person Akinakes Sword (right hand) */
export function createFirstPersonSword(pal: SikayauvatisPalette): THREE.Group {
  const g = new THREE.Group();
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.2, 8), pal.leather);
  g.add(grip);
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), pal.gold);
  pommel.position.y = -0.12;
  g.add(pommel);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.045, 0.055), pal.gold);
  guard.position.y = 0.11;
  g.add(guard);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.86, 0.018), pal.steel);
  blade.position.y = 0.56;
  g.add(blade);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 4), pal.steel);
  tip.position.y = 1.05;
  tip.rotation.y = Math.PI / 4;
  g.add(tip);
  return g;
}

/** First-Person Ornate Achaemenid Shield (left hand, raises cleanly on Hold RMB!) */
export function createFirstPersonShield(pal: SikayauvatisPalette): THREE.Group {
  const g = new THREE.Group();
  const shield = createAchaemenidShieldMesh(pal, 0.62);
  g.add(shield);
  return g;
}

/** First-Person Persian Recurve Bow (pops up cleanly on [Q] shot) */
export function createFirstPersonBow(pal: SikayauvatisPalette): THREE.Group {
  const g = new THREE.Group();
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.022, 8, 22, Math.PI * 1.12), pal.gold);
  arc.rotation.z = -Math.PI * 0.56;
  g.add(arc);
  const stringGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.78, 5);
  const bowString = new THREE.Mesh(stringGeo, pal.whiteRobe);
  bowString.position.set(-0.08, 0, 0);
  g.add(bowString);
  const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.68, 6), pal.wood);
  arrow.rotation.z = Math.PI / 2;
  arrow.position.set(0.18, 0, 0);
  g.add(arrow);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.08, 4), pal.steel);
  head.rotation.z = -Math.PI / 2;
  head.position.set(0.54, 0, 0);
  g.add(head);
  return g;
}

export function createSpearMesh(pal: SikayauvatisPalette, dark = false): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 2.2, 8),
    dark ? pal.obsidianBlack : pal.wood,
  );
  shaft.rotation.x = Math.PI / 2;
  g.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 6), pal.steel);
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 1.24;
  g.add(tip);
  const butt = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), dark ? pal.smokedBronze : pal.gold);
  butt.position.z = -1.1;
  g.add(butt);
  return g;
}

export function createArrowMesh(pal: SikayauvatisPalette, enemy = false): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.92, 6), pal.wood);
  shaft.rotation.x = Math.PI / 2;
  g.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 5), pal.steel);
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 0.5;
  g.add(tip);
  const fletch = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.016, 0.16),
    enemy ? pal.usurperTrim : pal.persianCrimson,
  );
  fletch.position.z = -0.4;
  g.add(fletch);
  return g;
}

export function createFireballMesh(pal: SikayauvatisPalette, tx: SikayauvatisTextures): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), pal.flameCore);
  g.add(core);
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tx.glow,
      color: 0xff6e1a,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.scale.set(1.85, 1.85, 1);
  g.add(glow);
  return g;
}

export function createUsurperBanner(
  tx: SikayauvatisTextures,
  pal: SikayauvatisPalette,
  w = 2.0,
  h = 4.6,
): { root: THREE.Group; cloth: THREE.Mesh } {
  const root = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, w + 0.5, 8), pal.smokedBronze);
  bar.rotation.z = Math.PI / 2;
  root.add(bar);
  const geo = new THREE.PlaneGeometry(w, h, 4, 8);
  geo.translate(0, -h / 2, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: tx.usurperBanner,
    side: THREE.DoubleSide,
    roughness: 0.78,
    metalness: 0.08,
  });
  const cloth = new THREE.Mesh(geo, mat);
  root.add(cloth);
  return { root, cloth };
}

export function createPersianStandard(
  tx: SikayauvatisTextures,
  pal: SikayauvatisPalette,
): { root: THREE.Group; cloth: THREE.Mesh } {
  const root = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 4.4, 8), pal.wood);
  pole.position.y = 2.2;
  root.add(pole);
  const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.9, 8), pal.gold);
  cross.rotation.z = Math.PI / 2;
  cross.position.y = 4.25;
  root.add(cross);
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), pal.gold);
  finial.position.y = 4.52;
  root.add(finial);
  const geo = new THREE.PlaneGeometry(1.75, 1.75, 6, 4);
  geo.translate(0, -0.88, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: tx.persianFlag,
    side: THREE.DoubleSide,
    roughness: 0.68,
    metalness: 0.14,
  });
  const cloth = new THREE.Mesh(geo, mat);
  cloth.position.y = 4.22;
  root.add(cloth);
  return { root, cloth };
}
