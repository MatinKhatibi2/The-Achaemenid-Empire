import * as THREE from 'three';
import type { GameTextures } from './textures';

const PI = Math.PI;
const TAU = PI * 2;

export interface ArticulatedHuman {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  flashMaterials: THREE.MeshStandardMaterial[];
  shield?: THREE.Object3D;
  bladeGlow?: THREE.MeshStandardMaterial;
  telegraphRing?: THREE.Mesh;
  chains?: THREE.Object3D;
  hpBarFill?: THREE.Mesh;
  hpBarGroup?: THREE.Group;
}

export interface SharedGeometries {
  box: (w: number, h: number, d: number) => THREE.BoxGeometry;
  cylinder: (rt: number, rb: number, h: number, s?: number) => THREE.CylinderGeometry;
  sphere: (r: number, ws?: number, hs?: number) => THREE.SphereGeometry;
  cone: (r: number, h: number, s?: number) => THREE.ConeGeometry;
}

// Shared material factory with distinct PBR properties
export function createMaterialPalette(tx: GameTextures) {
  return {
    gold: new THREE.MeshStandardMaterial({
      color: 0xe3b84c,
      metalness: 0.88,
      roughness: 0.24,
      emissive: 0x261700,
    }),
    bronze: new THREE.MeshStandardMaterial({
      color: 0xb88442,
      metalness: 0.82,
      roughness: 0.34,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0xdce3ed,
      metalness: 0.92,
      roughness: 0.2,
    }),
    iron: new THREE.MeshStandardMaterial({
      color: 0x454a54,
      metalness: 0.8,
      roughness: 0.45,
    }),
    skin: new THREE.MeshStandardMaterial({
      color: 0xc9966b,
      roughness: 0.72,
      metalness: 0.02,
    }),
    beard: new THREE.MeshStandardMaterial({
      color: 0x1a120d,
      roughness: 0.88,
      metalness: 0.05,
    }),
    wood: new THREE.MeshStandardMaterial({
      color: 0x5c3c22,
      roughness: 0.84,
      metalness: 0.04,
    }),
    leather: new THREE.MeshStandardMaterial({
      color: 0x4a2a16,
      roughness: 0.78,
      metalness: 0.08,
    }),
    // Persian Immortals (ROYAL CRIMSON RED)
    persianCrimson: new THREE.MeshStandardMaterial({
      color: 0xa61d1c,
      roughness: 0.78,
      metalness: 0.06,
    }),
    persianCrimsonDark: new THREE.MeshStandardMaterial({
      color: 0x6f1112,
      roughness: 0.82,
      metalness: 0.05,
    }),
    // Babylonian Royal Guards (LAPIS COBALT BLUE)
    babylonBlue: new THREE.MeshStandardMaterial({
      color: 0x184299,
      roughness: 0.72,
      metalness: 0.1,
    }),
    babylonBlueDark: new THREE.MeshStandardMaterial({
      color: 0x0e2864,
      roughness: 0.78,
      metalness: 0.12,
    }),
    // Belshazzar Regent Indigo-Cobalt & Royal Gold
    bossRoyalBlue: new THREE.MeshStandardMaterial({
      color: 0x142c72,
      roughness: 0.55,
      metalness: 0.22,
    }),
    bossCloak: new THREE.MeshStandardMaterial({
      color: 0x22185c,
      roughness: 0.76,
      metalness: 0.1,
      side: THREE.DoubleSide,
    }),
    whiteRobe: new THREE.MeshStandardMaterial({
      color: 0xf1e8d6,
      roughness: 0.82,
      metalness: 0.02,
    }),
    limestone: new THREE.MeshStandardMaterial({
      map: tx.stone,
      bumpMap: tx.stoneBump,
      bumpScale: 0.08,
      roughness: 0.84,
      metalness: 0.04,
    }),
    carvedStone: new THREE.MeshStandardMaterial({
      color: 0xd1be99,
      bumpMap: tx.stoneBump,
      bumpScale: 0.06,
      roughness: 0.76,
      metalness: 0.06,
    }),
    clayCylinder: new THREE.MeshStandardMaterial({
      map: tx.clay,
      bumpMap: tx.clayBump,
      bumpScale: 0.05,
      roughness: 0.82,
      metalness: 0.05,
    }),
    contactShadow: new THREE.MeshBasicMaterial({
      map: tx.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  };
}

export type MaterialPalette = ReturnType<typeof createMaterialPalette>;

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
  castShadow = true,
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
 * Creates an articulated, historically-inspired Achaemenid Persian Immortal (RED),
 * Babylonian Royal Guard (BLUE), or Judean Exile.
 */
export function createWarrior(
  role: 'persian' | 'babylonian' | 'exile',
  pal: MaterialPalette,
  tunicColor?: number,
  options: { withHpBar?: boolean; withVessel?: boolean } = {},
): ArticulatedHuman {
  const group = new THREE.Group();
  const flashMaterials: THREE.MeshStandardMaterial[] = [];

  // Contact shadow disc on the ground (y=0.02 to prevent Z-fighting)
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), pal.contactShadow);
  shadowPlane.rotation.x = -PI / 2;
  shadowPlane.position.y = 0.02;
  group.add(shadowPlane);

  const primaryMat =
    role === 'persian'
      ? pal.persianCrimson.clone()
      : role === 'babylonian'
        ? pal.babylonBlue.clone()
        : new THREE.MeshStandardMaterial({
            color: tunicColor ?? 0x9c8663,
            roughness: 0.86,
            metalness: 0.02,
          });
  const trimMat = role === 'exile' ? pal.leather.clone() : pal.gold.clone();
  const armorMat = role === 'persian' ? pal.bronze.clone() : pal.bronze.clone();
  flashMaterials.push(primaryMat, trimMat, armorMat);

  // Legs (articulated hip pivots at y = 0.72)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.15, 0.72, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.15, 0.72, 0);
  group.add(leftLeg, rightLeg);

  const legGeo = new THREE.CylinderGeometry(0.1, 0.08, 0.62, 8);
  const bootGeo = new THREE.BoxGeometry(0.15, 0.13, 0.24);
  for (const leg of [leftLeg, rightLeg]) {
    addPart(leg, legGeo, role === 'exile' ? primaryMat : pal.leather, 0, -0.31, 0);
    addPart(leg, bootGeo, pal.leather, 0, -0.65, 0.04);
  }

  // Torso group
  const torso = new THREE.Group();
  torso.position.set(0, 0.75, 0);
  group.add(torso);

  // Pleated lower skirt / kandys hem
  addPart(torso, new THREE.CylinderGeometry(0.24, 0.36, 0.56, 12), primaryMat, 0, 0.08, 0);
  // Gold embroidered hem border
  if (role !== 'exile') {
    addPart(torso, new THREE.CylinderGeometry(0.35, 0.37, 0.07, 12), trimMat, 0, -0.17, 0);
  }
  // Upper chest tunic + scale armor cuirass
  addPart(torso, new THREE.CylinderGeometry(0.3, 0.24, 0.58, 12), primaryMat, 0, 0.58, 0);
  if (role !== 'exile') {
    // Gilded bronze pectoral scale cuirass
    addPart(torso, new THREE.CylinderGeometry(0.315, 0.26, 0.36, 10), armorMat, 0, 0.62, 0);
    // Royal belt + central medallion buckle
    addPart(torso, new THREE.CylinderGeometry(0.27, 0.27, 0.1, 12), pal.leather, 0, 0.36, 0);
    addPart(torso, new THREE.CylinderGeometry(0.08, 0.08, 0.04, 10), trimMat, 0, 0.36, 0.27, PI / 2);
    // Layered shoulder pauldrons
    for (const s of [-1, 1]) {
      addPart(torso, new THREE.SphereGeometry(0.14, 10, 8), armorMat, s * 0.33, 0.82, 0);
      addPart(torso, new THREE.TorusGeometry(0.13, 0.022, 6, 12), trimMat, s * 0.33, 0.8, 0, PI / 2);
    }
    // Flowing back cloak
    const cloakColor = role === 'persian' ? pal.persianCrimsonDark : pal.babylonBlueDark;
    addPart(
      torso,
      new THREE.CylinderGeometry(0.26, 0.44, 0.96, 10, 1, true, PI * 0.62, PI * 0.76),
      cloakColor,
      0,
      0.34,
      -0.06,
    );
  } else {
    // Simple sash for exiles
    addPart(torso, new THREE.CylinderGeometry(0.26, 0.26, 0.09, 10), pal.leather, 0, 0.36, 0);
  }

  // Head group (neck, sculpted face, braided beard, authentic helmet/tiara)
  const head = new THREE.Group();
  head.position.set(0, 0.96, 0);
  torso.add(head);

  addPart(head, new THREE.CylinderGeometry(0.08, 0.09, 0.12, 8), pal.skin, 0, 0.02, 0);
  addPart(head, new THREE.SphereGeometry(0.185, 12, 10), pal.skin, 0, 0.17, 0);
  // Sculpted nose & brow
  addPart(head, new THREE.BoxGeometry(0.04, 0.07, 0.05), pal.skin, 0, 0.16, 0.18);
  // Authentic Mesopotamian / Achaemenid square curled beard
  addPart(head, new THREE.BoxGeometry(0.2, 0.18, 0.12), pal.beard, 0, 0.06, 0.12);
  addPart(head, new THREE.CylinderGeometry(0.09, 0.06, 0.14, 8), pal.beard, 0, -0.02, 0.12);

  if (role === 'persian') {
    // Achaemenid Immortal fluted gold/crimson tiara (kidaris) with cloth wrap
    addPart(head, new THREE.CylinderGeometry(0.21, 0.19, 0.24, 12), primaryMat, 0, 0.34, 0);
    addPart(head, new THREE.TorusGeometry(0.195, 0.032, 8, 16), trimMat, 0, 0.26, 0, PI / 2);
    // Fluted golden crown band at top
    addPart(head, new THREE.CylinderGeometry(0.22, 0.21, 0.06, 12), trimMat, 0, 0.45, 0);
  } else if (role === 'babylonian') {
    // Babylonian pointed bronze conical helmet with gold band, cheek guards & cobalt crest
    addPart(head, new THREE.CylinderGeometry(0.19, 0.2, 0.14, 12), pal.bronze, 0, 0.27, 0);
    addPart(head, new THREE.ConeGeometry(0.2, 0.34, 12), pal.bronze, 0, 0.5, 0);
    addPart(head, new THREE.TorusGeometry(0.195, 0.028, 8, 16), pal.gold, 0, 0.22, 0, PI / 2);
    // Cobalt plume ridge
    addPart(head, new THREE.BoxGeometry(0.045, 0.22, 0.28), primaryMat, 0, 0.54, -0.06, -0.2);
    // Cheek guards
    for (const s of [-1, 1]) {
      addPart(head, new THREE.BoxGeometry(0.04, 0.15, 0.1), pal.bronze, s * 0.18, 0.15, 0.05);
    }
  } else {
    // Judean exile cloth headscarf / kippah-style wrap
    addPart(head, new THREE.CylinderGeometry(0.2, 0.2, 0.12, 12), pal.whiteRobe, 0, 0.29, 0);
    addPart(head, new THREE.TorusGeometry(0.19, 0.035, 8, 14), pal.leather, 0, 0.26, 0, PI / 2);
  }

  // Arms (pivoted at shoulders)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 0.8, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.36, 0.8, 0);
  torso.add(leftArm, rightArm);

  const upperArmGeo = new THREE.CylinderGeometry(0.075, 0.065, 0.34, 8);
  const forearmGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.32, 8);
  for (const arm of [leftArm, rightArm]) {
    addPart(arm, upperArmGeo, primaryMat, 0, -0.17, 0);
    addPart(arm, forearmGeo, pal.skin, 0, -0.45, 0.04, -0.25);
    if (role !== 'exile') {
      addPart(arm, new THREE.CylinderGeometry(0.068, 0.062, 0.14, 8), pal.bronze, 0, -0.46, 0.04, -0.25);
    }
    addPart(arm, new THREE.SphereGeometry(0.062, 8, 6), pal.skin, 0, -0.6, 0.09);
  }

  let shield: THREE.Object3D | undefined;
  let chains: THREE.Object3D | undefined;

  if (role === 'persian') {
    // Persian Achaemenid Akinakes sword (right hand)
    const sw = new THREE.Group();
    sw.position.set(0, -0.58, 0.1);
    sw.rotation.x = PI / 2 - 0.18;
    addPart(sw, new THREE.CylinderGeometry(0.018, 0.018, 0.2, 6), pal.leather, 0, 0, 0);
    addPart(sw, new THREE.BoxGeometry(0.16, 0.035, 0.04), pal.gold, 0, 0.1, 0);
    const blade = addPart(sw, new THREE.BoxGeometry(0.055, 0.78, 0.016), pal.steel, 0, 0.5, 0);
    blade.scale.set(1, 1, 0.8);
    addPart(sw, new THREE.ConeGeometry(0.03, 0.14, 4), pal.steel, 0, 0.94, 0);
    rightArm.add(sw);

    // Ornate Persian crimson & gold shield (left hand)
    const sh = new THREE.Group();
    sh.position.set(-0.08, -0.45, 0.22);
    sh.rotation.y = 0.25;
    addPart(sh, new THREE.CylinderGeometry(0.42, 0.42, 0.045, 16), primaryMat, 0, 0, 0, PI / 2);
    addPart(sh, new THREE.TorusGeometry(0.41, 0.032, 8, 20), pal.gold, 0, 0, 0.01);
    addPart(sh, new THREE.SphereGeometry(0.11, 10, 8), pal.gold, 0, 0, 0.03);
    leftArm.add(sh);
    shield = sh;
  } else if (role === 'babylonian') {
    // Babylonian bronze-headed long spear (right hand)
    const sp = new THREE.Group();
    sp.position.set(0, -0.52, 0.12);
    addPart(sp, new THREE.CylinderGeometry(0.024, 0.028, 2.75, 8), pal.wood, 0, 0.55, 0);
    addPart(sp, new THREE.ConeGeometry(0.065, 0.34, 6), pal.steel, 0, 2.08, 0);
    addPart(sp, new THREE.CylinderGeometry(0.04, 0.035, 0.12, 8), pal.bronze, 0, 1.88, 0);
    addPart(sp, new THREE.SphereGeometry(0.045, 8, 6), pal.bronze, 0, -0.82, 0);
    rightArm.add(sp);

    // Babylonian cobalt-blue & bronze embossed round shield (left hand)
    const sh = new THREE.Group();
    sh.position.set(-0.08, -0.44, 0.24);
    sh.rotation.y = 0.2;
    addPart(sh, new THREE.CylinderGeometry(0.44, 0.44, 0.05, 16), primaryMat, 0, 0, 0, PI / 2);
    addPart(sh, new THREE.TorusGeometry(0.43, 0.035, 8, 20), pal.bronze, 0, 0, 0.01);
    addPart(sh, new THREE.TorusGeometry(0.24, 0.018, 6, 16), pal.gold, 0, 0, 0.025);
    addPart(sh, new THREE.SphereGeometry(0.1, 10, 8), pal.gold, 0, 0, 0.03);
    leftArm.add(sh);
    shield = sh;
  } else {
    // Judean exile shackles (broken during liberation!)
    const ch = new THREE.Group();
    ch.position.set(0, 0.32, 0.32);
    for (let i = -3; i <= 3; i++) {
      addPart(
        ch,
        new THREE.TorusGeometry(0.042, 0.014, 6, 10),
        pal.iron,
        i * 0.075,
        Math.abs(i) * 0.012 - 0.04,
        0,
        i % 2 === 0 ? 0 : PI / 2,
      );
    }
    torso.add(ch);
    chains = ch;

    if (options.withVessel) {
      // Sacred Golden Temple Vessel / Seven-branched Menorah-inspired Lampstand
      const vessel = new THREE.Group();
      vessel.position.set(0, -0.52, 0.26);
      addPart(vessel, new THREE.CylinderGeometry(0.05, 0.14, 0.1, 10), pal.gold, 0, 0, 0);
      addPart(vessel, new THREE.CylinderGeometry(0.025, 0.03, 0.42, 8), pal.gold, 0, 0.24, 0);
      for (const r of [0.1, 0.18, 0.26]) {
        addPart(
          vessel,
          new THREE.TorusGeometry(r, 0.014, 6, 16, PI),
          pal.gold,
          0,
          0.32,
          0,
          0,
          0,
          PI,
        );
      }
      rightArm.add(vessel);
    }
  }

  // Optional floating mini health bar (for allies so player can see & protect them!)
  let hpBarFill: THREE.Mesh | undefined;
  let hpBarGroup: THREE.Group | undefined;
  if (options.withHpBar) {
    hpBarGroup = new THREE.Group();
    hpBarGroup.position.set(0, 2.38, 0);
    const bg = new THREE.Mesh(
      new THREE.PlaneGeometry(0.7, 0.075),
      new THREE.MeshBasicMaterial({ color: 0x160a08, side: THREE.DoubleSide }),
    );
    hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(0.66, 0.048),
      new THREE.MeshBasicMaterial({ color: 0xe64538, side: THREE.DoubleSide }),
    );
    hpBarFill.position.z = 0.004;
    hpBarGroup.add(bg, hpBarFill);
    group.add(hpBarGroup);
  }

  return {
    group,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    torso,
    head,
    flashMaterials,
    shield,
    chains,
    hpBarFill,
    hpBarGroup,
  };
}

/**
 * Belshazzar, Regent of Babylon — Towering Multi-Phase Boss
 */
export function createBossBelshazzar(pal: MaterialPalette): ArticulatedHuman {
  const group = new THREE.Group();
  group.scale.setScalar(1.38);
  const flashMaterials: THREE.MeshStandardMaterial[] = [];

  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), pal.contactShadow);
  shadowPlane.rotation.x = -PI / 2;
  shadowPlane.position.y = 0.02;
  group.add(shadowPlane);

  // Ground telegraph danger ring (expands during Whirlwind & Seismic Slam!)
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffa63a,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const telegraphRing = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.15, 36), ringMat);
  telegraphRing.rotation.x = -PI / 2;
  telegraphRing.position.y = 0.04;
  group.add(telegraphRing);

  const royalBlue = pal.bossRoyalBlue.clone();
  const royalGold = pal.gold.clone();
  const cloakMat = pal.bossCloak.clone();
  const bladeGlow = new THREE.MeshStandardMaterial({
    color: 0xf7d872,
    metalness: 0.94,
    roughness: 0.16,
    emissive: 0x5c3600,
    emissiveIntensity: 0.6,
  });
  flashMaterials.push(royalBlue, royalGold, cloakMat);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.17, 0.74, 0);
  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.17, 0.74, 0);
  group.add(leftLeg, rightLeg);

  for (const leg of [leftLeg, rightLeg]) {
    addPart(leg, new THREE.CylinderGeometry(0.11, 0.09, 0.64, 10), royalBlue, 0, -0.32, 0);
    // Golden shin greaves
    addPart(leg, new THREE.CylinderGeometry(0.1, 0.095, 0.34, 10), royalGold, 0, -0.46, 0.02);
    addPart(leg, new THREE.BoxGeometry(0.17, 0.14, 0.27), pal.leather, 0, -0.66, 0.05);
  }

  const torso = new THREE.Group();
  torso.position.set(0, 0.76, 0);
  group.add(torso);

  // Royal brocade lower robe + gold trim
  addPart(torso, new THREE.CylinderGeometry(0.28, 0.42, 0.64, 14), royalBlue, 0, 0.08, 0);
  addPart(torso, new THREE.CylinderGeometry(0.41, 0.43, 0.09, 14), royalGold, 0, -0.2, 0);
  // Broad gilded lamellar cuirass
  addPart(torso, new THREE.CylinderGeometry(0.36, 0.29, 0.62, 14), royalGold, 0, 0.62, 0);
  addPart(torso, new THREE.CylinderGeometry(0.32, 0.3, 0.12, 14), royalBlue, 0, 0.38, 0);
  // Sweeping imperial mantle
  addPart(
    torso,
    new THREE.CylinderGeometry(0.32, 0.56, 1.15, 14, 1, true, PI * 0.55, PI * 0.9),
    cloakMat,
    0,
    0.34,
    -0.1,
  );
  // Winged golden pauldrons
  for (const s of [-1, 1]) {
    addPart(torso, new THREE.SphereGeometry(0.19, 12, 10), royalGold, s * 0.4, 0.86, 0);
    addPart(torso, new THREE.ConeGeometry(0.12, 0.26, 6), royalGold, s * 0.48, 0.94, 0, 0, 0, -s * 0.65);
  }

  // Head + multi-tiered horned Babylonian royal tiara
  const head = new THREE.Group();
  head.position.set(0, 1.0, 0);
  torso.add(head);
  addPart(head, new THREE.SphereGeometry(0.2, 12, 10), pal.skin, 0, 0.18, 0);
  addPart(head, new THREE.BoxGeometry(0.24, 0.26, 0.14), pal.beard, 0, 0.03, 0.13);
  addPart(head, new THREE.CylinderGeometry(0.22, 0.21, 0.32, 14), royalGold, 0, 0.4, 0);
  addPart(head, new THREE.ConeGeometry(0.21, 0.36, 12), royalBlue, 0, 0.72, 0);
  addPart(head, new THREE.TorusGeometry(0.22, 0.035, 8, 16), royalGold, 0, 0.3, 0, PI / 2);
  // Twin curved divine horns on royal crown
  for (const s of [-1, 1]) {
    addPart(
      head,
      new THREE.TorusGeometry(0.14, 0.025, 6, 12, PI * 0.8),
      royalGold,
      s * 0.18,
      0.42,
      0.06,
      0,
      s * 0.4,
      s * 0.5,
    );
  }

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.44, 0.84, 0);
  const rightArm = new THREE.Group();
  rightArm.position.set(0.44, 0.84, 0);
  torso.add(leftArm, rightArm);

  for (const arm of [leftArm, rightArm]) {
    addPart(arm, new THREE.CylinderGeometry(0.09, 0.08, 0.38, 10), royalBlue, 0, -0.19, 0);
    addPart(arm, new THREE.CylinderGeometry(0.085, 0.072, 0.36, 10), royalGold, 0, -0.49, 0.05, -0.25);
  }

  // Belshazzar's Massive Sun-Disc Tower Shield (Left Arm)
  const shield = new THREE.Group();
  shield.position.set(-0.1, -0.42, 0.28);
  addPart(shield, new THREE.CylinderGeometry(0.56, 0.56, 0.07, 20), royalBlue, 0, 0, 0, PI / 2);
  addPart(shield, new THREE.TorusGeometry(0.55, 0.05, 8, 24), royalGold, 0, 0, 0.02);
  addPart(shield, new THREE.SphereGeometry(0.15, 12, 10), royalGold, 0, 0, 0.04);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    addPart(
      shield,
      new THREE.ConeGeometry(0.04, 0.22, 4),
      royalGold,
      Math.cos(a) * 0.3,
      Math.sin(a) * 0.3,
      0.045,
      0,
      0,
      a - PI / 2,
    );
  }
  leftArm.add(shield);

  // Belshazzar's Gilded Imperial Greatsword (Right Arm)
  const sword = new THREE.Group();
  sword.position.set(0, -0.62, 0.12);
  sword.rotation.x = PI / 2 - 0.1;
  addPart(sword, new THREE.CylinderGeometry(0.028, 0.028, 0.28, 8), pal.leather, 0, 0, 0);
  addPart(sword, new THREE.BoxGeometry(0.32, 0.055, 0.06), royalGold, 0, 0.14, 0);
  addPart(sword, new THREE.BoxGeometry(0.09, 1.24, 0.026), bladeGlow, 0, 0.78, 0);
  addPart(sword, new THREE.ConeGeometry(0.06, 0.24, 4), bladeGlow, 0, 1.5, 0);
  rightArm.add(sword);

  return {
    group,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    torso,
    head,
    flashMaterials,
    shield,
    bladeGlow,
    telegraphRing,
  };
}

/**
 * Cyrus the Great — King of Kings in Full Achaemenid Regalia holding the Cyrus Cylinder
 */
export function createCyrusHero(pal: MaterialPalette): {
  group: THREE.Group;
  rightArm: THREE.Group;
  cylinder: THREE.Object3D;
} {
  const group = new THREE.Group();

  // Contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), pal.contactShadow);
  shadow.rotation.x = -PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  // Pleated white Achaemenid royal under-robe
  addPart(group, new THREE.CylinderGeometry(0.34, 0.62, 1.72, 18), pal.whiteRobe, 0, 0.86, 0);
  // Embroidered golden rosette border along hem & center pleat
  addPart(group, new THREE.CylinderGeometry(0.61, 0.63, 0.1, 18), pal.gold, 0, 0.08, 0);
  addPart(group, new THREE.BoxGeometry(0.14, 1.58, 0.06), pal.persianCrimson, 0, 0.84, 0.42);
  addPart(group, new THREE.BoxGeometry(0.06, 1.58, 0.07), pal.gold, 0, 0.84, 0.43);

  // Royal Crimson Achaemenid Kandys Mantle draped over shoulders
  addPart(
    group,
    new THREE.CylinderGeometry(0.44, 0.68, 1.56, 16, 1, true, PI * 0.48, PI * 1.04),
    pal.persianCrimson,
    0,
    0.96,
    -0.08,
  );
  // Broad golden royal sash belt & pectoral collar
  addPart(group, new THREE.CylinderGeometry(0.45, 0.45, 0.15, 16), pal.gold, 0, 1.15, 0);
  addPart(group, new THREE.CylinderGeometry(0.4, 0.48, 0.24, 16), pal.persianCrimson, 0, 1.62, 0);
  addPart(group, new THREE.TorusGeometry(0.39, 0.04, 8, 18), pal.gold, 0, 1.7, 0, PI / 2);

  // Sculpted Royal Head, Curled Achaemenid Beard & Crenellated Golden Kidaris Crown
  addPart(group, new THREE.SphereGeometry(0.23, 14, 12), pal.skin, 0, 1.98, 0);
  addPart(group, new THREE.BoxGeometry(0.24, 0.3, 0.14), pal.beard, 0, 1.8, 0.14);
  addPart(group, new THREE.CylinderGeometry(0.14, 0.09, 0.22, 10), pal.beard, 0, 1.68, 0.16);
  // Fluted golden royal crown (Crenellated Achaemenid Crown)
  addPart(group, new THREE.CylinderGeometry(0.27, 0.25, 0.34, 18), pal.gold, 0, 2.28, 0);
  addPart(group, new THREE.CylinderGeometry(0.24, 0.24, 0.18, 16), pal.persianCrimson, 0, 2.38, 0);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    addPart(
      group,
      new THREE.BoxGeometry(0.08, 0.14, 0.045),
      pal.gold,
      Math.sin(a) * 0.265,
      2.5,
      Math.cos(a) * 0.265,
      0,
      a,
      0,
    );
  }

  // Right arm holding the sculpted 3D Cyrus Cylinder aloft!
  const rightArm = new THREE.Group();
  rightArm.position.set(0.42, 1.62, 0);
  group.add(rightArm);
  addPart(rightArm, new THREE.CylinderGeometry(0.11, 0.09, 0.78, 10), pal.whiteRobe, 0, -0.39, 0);
  addPart(rightArm, new THREE.TorusGeometry(0.095, 0.025, 6, 12), pal.gold, 0, -0.74, 0, PI / 2);
  addPart(rightArm, new THREE.SphereGeometry(0.09, 10, 8), pal.skin, 0, -0.82, 0);

  // Barrel-shaped Cyrus Cylinder: cuneiform ONLY on the curved barrel wall, plain baked clay on both end bases
  const plainClayMat = new THREE.MeshStandardMaterial({
    color: 0x9b6b42,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const handCylGroup = new THREE.Group();
  handCylGroup.position.set(0, -1.04, 0);
  handCylGroup.rotation.z = PI / 2;
  const cylBarrelPts = [
    new THREE.Vector2(0.12, -0.36),
    new THREE.Vector2(0.16, -0.18),
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.16, 0.18),
    new THREE.Vector2(0.12, 0.36),
  ];
  handCylGroup.add(new THREE.Mesh(new THREE.LatheGeometry(cylBarrelPts, 24), pal.clayCylinder));
  const handCapGeo = new THREE.CircleGeometry(0.122, 24);
  const handTopCap = new THREE.Mesh(handCapGeo, plainClayMat);
  handTopCap.position.y = 0.36;
  handTopCap.rotation.x = -PI / 2;
  const handBotCap = new THREE.Mesh(handCapGeo, plainClayMat);
  handBotCap.position.y = -0.36;
  handBotCap.rotation.x = PI / 2;
  handCylGroup.add(handTopCap, handBotCap);
  rightArm.add(handCylGroup);
  const cylinder: THREE.Object3D = handCylGroup;

  // Left arm holding the royal golden Akinakes
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.42, 1.62, 0);
  leftArm.rotation.z = 0.2;
  group.add(leftArm);
  addPart(leftArm, new THREE.CylinderGeometry(0.11, 0.09, 0.78, 10), pal.whiteRobe, 0, -0.39, 0);
  addPart(leftArm, new THREE.SphereGeometry(0.09, 10, 8), pal.skin, 0, -0.82, 0);
  addPart(leftArm, new THREE.BoxGeometry(0.09, 0.86, 0.03), pal.gold, 0, -1.32, 0);
  addPart(leftArm, new THREE.BoxGeometry(0.32, 0.05, 0.07), pal.gold, 0, -0.9, 0);

  return { group, rightArm, cylinder };
}

/**
 * Procedural plain uninscribed baked-clay texture for the two circular ends of the Cyrus Cylinder
 * (subtle terracotta wheel/clay grain & natural kiln shading — zero cuneiform!)
 */
function createPlainClayCapTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(122, 122, 12, 128, 128, 128);
  grad.addColorStop(0, '#8d5d38');
  grad.addColorStop(0.55, '#7e5231');
  grad.addColorStop(0.86, '#9e7047');
  grad.addColorStop(1, '#c9a473');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle kiln-baked clay mineral grain & faint pottery smoothing arcs (no text)
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 650; i++) {
    const x = nextRand() * 256;
    const y = nextRand() * 256;
    const r = 0.7 + nextRand() * 2.1;
    ctx.fillStyle = nextRand() > 0.5 ? 'rgba(62,36,18,0.12)' : 'rgba(220,185,135,0.11)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(58,34,16,0.12)';
  ctx.lineWidth = 2;
  for (let rad = 26; rad < 118; rad += 22) {
    ctx.beginPath();
    ctx.arc(128, 128, rad, 0.2, TAU - 0.5);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-detail monumental rotating Cyrus Cylinder for the Victory Proclamation sequence
 */
export function createCyrusCylinderShowcase(pal: MaterialPalette): THREE.Group {
  const g = new THREE.Group();
  const cylGroup = new THREE.Group();
  cylGroup.rotation.z = PI / 2;

  // Curved barrel surface carries the Akkadian cuneiform inscription
  const barrelPts = [
    new THREE.Vector2(0.34, -0.9),
    new THREE.Vector2(0.45, -0.52),
    new THREE.Vector2(0.5, 0),
    new THREE.Vector2(0.45, 0.52),
    new THREE.Vector2(0.34, 0.9),
  ];
  const barrelGeo = new THREE.LatheGeometry(barrelPts, 40);
  cylGroup.add(new THREE.Mesh(barrelGeo, pal.clayCylinder));

  // Both circular end bases are solid, flat, plain uninscribed baked clay (matching the real artifact!)
  const plainClayCapTex = createPlainClayCapTexture();
  const plainClayEndMat = new THREE.MeshStandardMaterial({
    map: plainClayCapTex,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const rimClayMat = new THREE.MeshStandardMaterial({
    color: 0xc29b68,
    roughness: 0.88,
    metalness: 0.02,
  });

  const capGeo = new THREE.CircleGeometry(0.341, 40);
  const topCap = new THREE.Mesh(capGeo, plainClayEndMat);
  topCap.position.y = 0.901;
  topCap.rotation.x = -PI / 2;

  const botCap = new THREE.Mesh(capGeo, plainClayEndMat);
  botCap.position.y = -0.901;
  botCap.rotation.x = PI / 2;

  // Subtle rounded baked-clay edge lip seamlessly joining the inscribed barrel to the flat clay ends
  const rimGeo = new THREE.TorusGeometry(0.34, 0.014, 10, 40);
  const topRim = new THREE.Mesh(rimGeo, rimClayMat);
  topRim.position.y = 0.9;
  topRim.rotation.x = PI / 2;

  const botRim = new THREE.Mesh(rimGeo, rimClayMat);
  botRim.position.y = -0.9;
  botRim.rotation.x = PI / 2;

  cylGroup.add(topCap, botCap, topRim, botRim);

  g.add(cylGroup);

  // Subtle glowing golden halo ring around the sacred charter
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.018, 12, 48),
    new THREE.MeshBasicMaterial({ color: 0xf7d87c, transparent: true, opacity: 0.45 }),
  );
  ring.rotation.x = 0.25;
  g.add(ring);
  return g;
}

/**
 * Realistic Sculptural Lamassu — Winged Human-Headed Bull Colossus of Babylon
 * Built with 20+ sculptural sub-parts: carved plinth, 5 muscular legs with hooves,
 * ribbed bull torso, beveled multi-tiered feathered wings, detailed bearded human head,
 * and multi-tiered horned divine crown.
 */
export function createLamassu(pal: MaterialPalette): THREE.Group {
  const g = new THREE.Group();
  const st = pal.carvedStone;
  const baseSt = pal.limestone;

  // Stepped carved limestone plinth with gold trim
  addPart(g, new THREE.BoxGeometry(6.0, 0.55, 2.55), baseSt, 0, 0.275, 0);
  addPart(g, new THREE.BoxGeometry(5.6, 0.35, 2.25), st, 0, 0.72, 0);
  addPart(g, new THREE.BoxGeometry(5.72, 0.14, 2.35), pal.gold, 0, 0.92, 0);

  // Five historically accurate muscular bull legs (seen striding from the side & standing from front!)
  const legXs = [-2.15, -1.3, 1.35, 2.15];
  for (let i = 0; i < legXs.length; i++) {
    for (const sz of [-0.58, 0.58]) {
      const lx = legXs[i];
      // Upper haunch
      addPart(g, new THREE.CylinderGeometry(0.34, 0.26, 1.1, 10), st, lx, 2.1, sz);
      // Lower cannon leg
      addPart(g, new THREE.CylinderGeometry(0.24, 0.28, 0.95, 10), st, lx, 1.38, sz);
      // Hoof
      addPart(g, new THREE.CylinderGeometry(0.28, 0.34, 0.26, 10), pal.beard, lx, 1.04, sz);
    }
  }
  // Fifth front-facing guardian leg
  addPart(g, new THREE.CylinderGeometry(0.28, 0.24, 1.65, 10), st, 2.25, 1.78, 0);
  addPart(g, new THREE.CylinderGeometry(0.26, 0.32, 0.26, 10), pal.beard, 2.25, 1.04, 0);

  // Muscular carved bull body + sculpted chest & flank ribs
  addPart(g, new THREE.BoxGeometry(4.8, 2.1, 1.72), st, 0, 3.25, 0);
  addPart(g, new THREE.CylinderGeometry(0.96, 0.96, 4.7, 14), st, 0, 3.35, 0, 0, 0, PI / 2);
  // Sculpted chest brisket & golden collar harness
  addPart(g, new THREE.SphereGeometry(1.1, 14, 12), st, 2.05, 3.35, 0);
  addPart(g, new THREE.TorusGeometry(0.98, 0.1, 8, 18), pal.gold, 2.25, 3.65, 0, 0, PI / 2, 0);
  // Curved braided bull tail
  addPart(g, new THREE.CylinderGeometry(0.14, 0.1, 1.6, 8), st, -2.52, 2.45, 0, 0, 0, 0.18);
  addPart(g, new THREE.SphereGeometry(0.2, 8, 8), pal.gold, -2.66, 1.62, 0);

  // Sculpted Multi-Tiered Sweeping Feathered Wings (ExtrudeGeometry with bevels!)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(1.2, 0.2, 3.2, 1.3, 4.5, 2.55);
  wingShape.bezierCurveTo(3.8, 1.6, 3.4, 0.9, 3.1, 0.3);
  wingShape.bezierCurveTo(2.4, -0.35, 1.2, -0.55, 0, -0.45);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
  });

  for (const s of [-1, 1]) {
    const wingGroup = new THREE.Group();
    wingGroup.position.set(1.4, 3.85, s * 0.86);
    wingGroup.rotation.y = PI;
    wingGroup.rotation.x = s * 0.24;
    addPart(wingGroup, wingGeo, st, 0, 0, -0.11);

    // Individual carved primary feather ridges with subtle gold accent
    for (let f = 0; f < 6; f++) {
      const len = 2.6 + f * 0.32;
      addPart(
        wingGroup,
        new THREE.BoxGeometry(len, 0.13, 0.28),
        f % 2 === 0 ? st : pal.limestone,
        len * 0.52,
        0.18 + f * 0.26,
        0,
        0,
        0,
        0.42 + f * 0.04,
      );
    }
    g.add(wingGroup);
  }

  // Sculpted Noble Human Head, Tiered Curled Beard & Horned Divine Crown (Polos)
  const head = new THREE.Group();
  head.position.set(2.4, 4.95, 0);
  g.add(head);

  // Strong neck & curled locks of hair
  addPart(head, new THREE.CylinderGeometry(0.62, 0.78, 1.1, 14), st, -0.15, -0.55, 0);
  addPart(head, new THREE.SphereGeometry(0.84, 16, 14), st, 0, 0.22, 0);
  // Brow ridge, eyes, sculpted Mesopotamian aquiline nose
  addPart(head, new THREE.BoxGeometry(0.28, 0.14, 0.88), st, 0.72, 0.42, 0);
  addPart(head, new THREE.BoxGeometry(0.32, 0.32, 0.22), st, 0.84, 0.2, 0);
  for (const sz of [-0.28, 0.28]) {
    addPart(head, new THREE.SphereGeometry(0.09, 8, 8), pal.beard, 0.76, 0.32, sz);
  }
  // Monumental tiered square Mesopotamian beard with carved horizontal bands
  addPart(head, new THREE.BoxGeometry(0.65, 1.25, 0.92), pal.beard, 0.54, -0.52, 0);
  for (let b = 0; b < 4; b++) {
    addPart(head, new THREE.BoxGeometry(0.7, 0.07, 0.96), pal.gold, 0.56, -0.18 - b * 0.27, 0);
  }
  // Multi-tiered Horned Divine Crown (Polos) with feathered golden top
  addPart(head, new THREE.CylinderGeometry(0.76, 0.84, 0.92, 16), st, -0.02, 1.05, 0);
  addPart(head, new THREE.TorusGeometry(0.82, 0.09, 8, 20), pal.gold, -0.02, 0.75, 0, PI / 2);
  addPart(head, new THREE.TorusGeometry(0.78, 0.08, 8, 20), pal.gold, -0.02, 1.12, 0, PI / 2);
  addPart(head, new THREE.CylinderGeometry(0.86, 0.76, 0.28, 16), pal.gold, -0.02, 1.56, 0);

  return g;
}

/**
 * Achaemenid Royal Standard Pole & Waving Crimson-Gold Falcon Banner
 */
export function createRoyalStandard(
  height: number,
  pal: MaterialPalette,
  tx: GameTextures,
): { group: THREE.Group; cloth: THREE.Mesh } {
  const g = new THREE.Group();
  addPart(g, new THREE.CylinderGeometry(0.055, 0.07, height, 8), pal.gold, 0, height / 2, 0);
  addPart(g, new THREE.SphereGeometry(0.18, 10, 8), pal.gold, 0, height + 0.1, 0);
  // Winged sun-disc finial atop banner pole
  for (const s of [-1, 1]) {
    addPart(g, new THREE.BoxGeometry(0.72, 0.1, 0.12), pal.gold, s * 0.36, height + 0.24, 0, 0, 0, s * 0.34);
  }
  const clothGeo = new THREE.PlaneGeometry(2.6, 2.6, 12, 12);
  const clothMat = new THREE.MeshStandardMaterial({
    map: tx.flag,
    side: THREE.DoubleSide,
    roughness: 0.65,
    metalness: 0.12,
    emissive: 0xffffff,
    emissiveMap: tx.flag,
    emissiveIntensity: 0.25,
  });
  const cloth = new THREE.Mesh(clothGeo, clothMat);
  cloth.position.set(1.36, height - 1.5, 0);
  cloth.userData.origPos = (clothGeo.attributes.position.array as Float32Array).slice();
  g.add(cloth);
  return { group: g, cloth };
}

/**
 * First-Person Nisaean Persian Warhorse Rig (Act I Dry Euphrates)
 */
export function createFirstPersonHorse(pal: MaterialPalette): THREE.Group {
  const horse = new THREE.Group();
  const coat = new THREE.MeshStandardMaterial({ color: 0x472815, roughness: 0.74, metalness: 0.05 });
  const mane = new THREE.MeshStandardMaterial({ color: 0x160d07, roughness: 0.9, metalness: 0.02 });

  // Muscular arched Nisaean neck
  addPart(horse, new THREE.CylinderGeometry(0.22, 0.36, 1.35, 12), coat, 0, -0.96, -1.15, -0.58, 0, 0, false);
  // Crimson-and-gold royal Achaemenid breastplate & saddle trim
  addPart(horse, new THREE.CylinderGeometry(0.38, 0.44, 0.45, 12), pal.persianCrimson, 0, -1.28, -0.88, -0.55, 0, 0, false);
  addPart(horse, new THREE.TorusGeometry(0.35, 0.035, 8, 16), pal.gold, 0, -1.14, -1.0, 0.95, 0, 0, false);
  // Sculpted horse head & muzzle
  addPart(horse, new THREE.BoxGeometry(0.34, 0.38, 0.92), coat, 0, -0.74, -2.02, 0.28, 0, 0, false);
  addPart(horse, new THREE.BoxGeometry(0.24, 0.24, 0.45), coat, 0, -0.92, -2.52, 0.35, 0, 0, false);
  // Braided mane crest
  addPart(horse, new THREE.BoxGeometry(0.08, 0.56, 1.05), mane, 0, -0.62, -1.24, -0.56, 0, 0, false);
  // Alert ears
  for (const s of [-1, 1]) {
    addPart(horse, new THREE.ConeGeometry(0.065, 0.28, 6), coat, s * 0.14, -0.44, -1.68, -0.1, 0, -s * 0.15, false);
    // Golden bridle cheek boss
    addPart(horse, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 10), pal.gold, s * 0.18, -0.76, -2.05, 0, 0, PI / 2, false);
    // Leather reins leading back to Cyrus
    addPart(horse, new THREE.CylinderGeometry(0.015, 0.015, 1.55, 6), pal.leather, s * 0.24, -0.96, -1.32, 1.45, s * 0.12, 0, false);
  }
  return horse;
}

/**
 * First-Person Ornate Achaemenid Royal Akinakes Sword + Dynamic Slash Trail
 */
export function createFirstPersonSword(pal: MaterialPalette): {
  sword: THREE.Group;
  slashArc: THREE.Mesh;
} {
  const sword = new THREE.Group();
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xf4dc88,
    metalness: 0.96,
    roughness: 0.16,
    emissive: 0x4a3000,
    emissiveIntensity: 0.35,
  });
  const gripMat = new THREE.MeshStandardMaterial({
    color: 0x6b1414,
    roughness: 0.65,
    metalness: 0.08,
  });

  // Tapered double-edged royal blade with central gold fuller ridge
  const blade = addPart(
    sword,
    new THREE.CylinderGeometry(0.004, 0.056, 1.24, 4),
    bladeMat,
    0,
    0,
    -0.86,
    -PI / 2,
    0,
    0,
    false,
  );
  blade.scale.x = 0.28;
  addPart(sword, new THREE.BoxGeometry(0.014, 0.014, 1.05), pal.gold, 0, 0, -0.78, 0, 0, 0, false);

  // Winged Achaemenid butterfly crossguard
  addPart(sword, new THREE.BoxGeometry(0.32, 0.04, 0.055), pal.gold, 0, 0, -0.24, 0, 0, 0, false);
  for (const s of [-1, 1]) {
    addPart(sword, new THREE.SphereGeometry(0.036, 10, 8), pal.gold, s * 0.16, 0, -0.24, 0, 0, 0, false);
    addPart(sword, new THREE.BoxGeometry(0.06, 0.035, 0.07), pal.gold, s * 0.12, 0, -0.27, 0, 0, 0, false);
  }

  // Crimson leather & gold-ringed grip + sculpted lotus pommel
  addPart(sword, new THREE.CylinderGeometry(0.024, 0.024, 0.26, 10), gripMat, 0, 0, -0.1, PI / 2, 0, 0, false);
  for (const z of [-0.17, -0.1, -0.03]) {
    addPart(sword, new THREE.CylinderGeometry(0.029, 0.029, 0.016, 10), pal.gold, 0, 0, z, PI / 2, 0, 0, false);
  }
  addPart(sword, new THREE.SphereGeometry(0.054, 12, 10), pal.gold, 0, 0, 0.05, 0, 0, 0, false);

  // Cyrus's sleeve cuff & gauntlet hand
  addPart(sword, new THREE.CylinderGeometry(0.072, 0.095, 0.78, 12), pal.whiteRobe, 0, -0.1, 0.44, PI / 2, 0, 0, false);
  addPart(sword, new THREE.CylinderGeometry(0.098, 0.098, 0.08, 12), pal.gold, 0, -0.1, 0.09, PI / 2, 0, 0, false);
  addPart(sword, new THREE.SphereGeometry(0.064, 10, 8), pal.skin, 0, 0, 0, 0, 0, 0, false);

  sword.position.set(0.42, -0.39, -0.56);
  sword.scale.setScalar(0.86);

  // Glowing curved 3D slash arc trail (attached to camera during swing)
  const arcGeo = new THREE.RingGeometry(0.55, 0.98, 28, 1, -PI * 0.36, PI * 0.72);
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0xffe096,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const slashArc = new THREE.Mesh(arcGeo, arcMat);
  slashArc.position.set(0, -0.08, -1.05);

  return { sword, slashArc };
}

/**
 * Thrown Persian Melophoroi (Apple-Bearer) Javelin / Spear 3D Mesh
 */
export function createSpearMesh(pal: MaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // Oriented along -Z (forward flight axis)
  addPart(g, new THREE.CylinderGeometry(0.024, 0.026, 2.2, 8), pal.wood, 0, 0, 0, PI / 2, 0, 0);
  // Bronze leaf-shaped spearhead at front (-Z)
  addPart(g, new THREE.ConeGeometry(0.06, 0.36, 6), pal.steel, 0, 0, -1.26, -PI / 2, 0, 0);
  addPart(g, new THREE.CylinderGeometry(0.036, 0.03, 0.14, 8), pal.gold, 0, 0, -1.04, PI / 2, 0, 0);
  // Crimson ribbon binding near spearhead
  addPart(g, new THREE.CylinderGeometry(0.034, 0.034, 0.12, 8), pal.persianCrimson, 0, 0, -0.86, PI / 2, 0, 0);
  // Signature Achaemenid golden apple counterweight butt (+Z)
  addPart(g, new THREE.SphereGeometry(0.055, 10, 8), pal.gold, 0, 0, 1.12, 0, 0, 0);
  return g;
}
