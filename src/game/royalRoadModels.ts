import * as THREE from 'three';
import type { RoyalRoadTextures } from './royalRoadTextures';

export interface RoyalRoadPalette {
  gold: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  adobe: THREE.MeshStandardMaterial;
  adobeTrim: THREE.MeshStandardMaterial;
  flagstone: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  woodDark: THREE.MeshStandardMaterial;
  leather: THREE.MeshStandardMaterial;
  crimson: THREE.MeshStandardMaterial;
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
  dispose: () => void;
}

export function createRoyalRoadPalette(tx: RoyalRoadTextures): RoyalRoadPalette {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  const gold = reg(new THREE.MeshStandardMaterial({ color: 0xe6bc4e, metalness: 0.85, roughness: 0.24 }));
  const bronze = reg(new THREE.MeshStandardMaterial({ color: 0xa67832, metalness: 0.72, roughness: 0.36 }));
  const steel = reg(new THREE.MeshStandardMaterial({ color: 0xcbd3dc, metalness: 0.88, roughness: 0.22 }));
  const adobe = reg(
    new THREE.MeshStandardMaterial({
      map: tx.adobe,
      bumpMap: tx.adobeBump,
      bumpScale: 0.08,
      roughness: 0.9,
      metalness: 0.02,
    })
  );
  const adobeTrim = reg(new THREE.MeshStandardMaterial({ color: 0xe8ddc6, roughness: 0.86, metalness: 0.02 }));
  const flagstone = reg(
    new THREE.MeshStandardMaterial({
      map: tx.roadFlagstone,
      bumpMap: tx.roadBump,
      bumpScale: 0.06,
      roughness: 0.85,
      metalness: 0.04,
    })
  );
  const wood = reg(new THREE.MeshStandardMaterial({ color: 0x7b512c, roughness: 0.82, metalness: 0.04 }));
  const woodDark = reg(new THREE.MeshStandardMaterial({ color: 0x4b2f18, roughness: 0.86, metalness: 0.04 }));
  const leather = reg(new THREE.MeshStandardMaterial({ color: 0x5c361d, roughness: 0.72, metalness: 0.08 }));
  const crimson = reg(new THREE.MeshStandardMaterial({ color: 0xa61d22, roughness: 0.65, metalness: 0.08 }));
  const lapis = reg(new THREE.MeshStandardMaterial({ color: 0x1e4494, roughness: 0.56, metalness: 0.16 }));
  const rebelDark = reg(new THREE.MeshStandardMaterial({ color: 0x2f2924, roughness: 0.82, metalness: 0.12 }));
  const rebelCloak = reg(new THREE.MeshStandardMaterial({ color: 0x6b281c, roughness: 0.78, metalness: 0.05 }));
  const skin = reg(new THREE.MeshStandardMaterial({ color: 0xc99268, roughness: 0.72, metalness: 0.02 }));
  const beard = reg(new THREE.MeshStandardMaterial({ color: 0x201812, roughness: 0.9, metalness: 0.02 }));
  const cypress = reg(new THREE.MeshStandardMaterial({ color: 0x244a2a, roughness: 0.88, metalness: 0.02 }));
  const palm = reg(new THREE.MeshStandardMaterial({ color: 0x3b632d, roughness: 0.84, metalness: 0.02 }));
  const rock = reg(
    new THREE.MeshStandardMaterial({
      map: tx.mountainRock,
      roughness: 0.92,
      metalness: 0.04,
    })
  );
  const water = reg(
    new THREE.MeshStandardMaterial({
      map: tx.riverWater,
      roughness: 0.24,
      metalness: 0.28,
    })
  );
  const daricGold = reg(
    new THREE.MeshStandardMaterial({
      map: tx.daricCoin,
      metalness: 0.84,
      roughness: 0.22,
      emissive: 0x3a2604,
      emissiveIntensity: 0.22,
    })
  );
  const cylinderClay = reg(
    new THREE.MeshStandardMaterial({
      map: tx.cylinderSeal,
      roughness: 0.68,
      metalness: 0.08,
    })
  );
  const contactShadow = reg(
    new THREE.MeshBasicMaterial({
      map: tx.contactShadow,
      transparent: true,
      opacity: 0.62,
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
  const horseChestnut = reg(new THREE.MeshStandardMaterial({ color: 0x6f3b1e, roughness: 0.66, metalness: 0.06 }));
  const horseWhite = reg(new THREE.MeshStandardMaterial({ color: 0xe2ddd4, roughness: 0.62, metalness: 0.06 }));
  const horseBlack = reg(new THREE.MeshStandardMaterial({ color: 0x201d1c, roughness: 0.58, metalness: 0.1 }));
  const horseBuckskin = reg(new THREE.MeshStandardMaterial({ color: 0xb68646, roughness: 0.64, metalness: 0.06 }));
  const horseMane = reg(new THREE.MeshStandardMaterial({ color: 0x1a130e, roughness: 0.85, metalness: 0.04 }));

  return {
    gold,
    bronze,
    steel,
    adobe,
    adobeTrim,
    flagstone,
    wood,
    woodDark,
    leather,
    crimson,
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
    dispose: () => {
      for (const m of all) m.dispose();
    },
  };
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
 * First-person mounted courier rig:
 * - Sculpted Nisaean horse neck, head, bridle & Achaemenid head-plume (lowered for wide open road view)
 * - Mandatory left-side Achaemenid Derafsh Shahbaz fluttering flag standard
 * - Right-hand Akinakes cavalry saber + Persian recurve bow + Royal sealed scroll tube
 */
export function createFirstPersonCourierRig(
  pal: RoyalRoadPalette,
  tx: RoyalRoadTextures
): CourierFirstPersonRig {
  const root = new THREE.Group();
  const coatMeshes: THREE.Mesh[] = [];

  // 1. Horse Neck & Head (framed cleanly in lower foreground)
  const horseHeadPivot = new THREE.Group();
  horseHeadPivot.position.set(0, -0.78, -1.05);
  root.add(horseHeadPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.72, 10), pal.horseCoats[0]);
  neck.position.set(0, -0.08, 0.06);
  neck.rotation.x = 0.42;
  horseHeadPivot.add(neck);
  coatMeshes.push(neck);

  // Horse brow & muzzle
  const cranium = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.34), pal.horseCoats[0]);
  cranium.position.set(0, 0.26, -0.18);
  cranium.rotation.x = 0.32;
  horseHeadPivot.add(cranium);
  coatMeshes.push(cranium);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.12, 0.34, 8), pal.horseCoats[0]);
  muzzle.position.set(0, 0.15, -0.44);
  muzzle.rotation.x = Math.PI * 0.62;
  horseHeadPivot.add(muzzle);
  coatMeshes.push(muzzle);

  // Two alert ears
  for (const sx of [-0.085, 0.085]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.13, 6), pal.horseCoats[0]);
    ear.position.set(sx, 0.42, -0.1);
    ear.rotation.z = -sx * 1.4;
    ear.rotation.x = 0.2;
    horseHeadPivot.add(ear);
    coatMeshes.push(ear);
  }

  // Flowing mane crest along neck
  for (let i = 0; i < 5; i++) {
    const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.14), pal.horseMane);
    tuft.position.set(0, 0.24 - i * 0.09, -0.02 + i * 0.085);
    tuft.rotation.x = 0.36;
    horseHeadPivot.add(tuft);
  }

  // Ornate Achaemenid golden head-plume crest (inspired by ancient horse-archer relief)
  const plumeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.06, 8), pal.gold);
  plumeBase.position.set(0, 0.4, -0.17);
  horseHeadPivot.add(plumeBase);
  const plumeFan = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.026, 12, 1, false, 0, Math.PI), pal.crimson);
  plumeFan.rotation.z = Math.PI / 2;
  plumeFan.rotation.y = Math.PI / 2;
  plumeFan.position.set(0, 0.46, -0.17);
  horseHeadPivot.add(plumeFan);
  const plumeRim = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.012, 6, 14, Math.PI), pal.gold);
  plumeRim.rotation.y = Math.PI / 2;
  plumeRim.position.set(0, 0.46, -0.17);
  horseHeadPivot.add(plumeRim);

  // Leather & gold bridle straps + reins
  const noseband = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 6, 12), pal.leather);
  noseband.position.set(0, 0.17, -0.37);
  noseband.rotation.x = 0.45;
  horseHeadPivot.add(noseband);
  for (const sx of [-1, 1]) {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), pal.gold);
    stud.position.set(sx * 0.12, 0.24, -0.22);
    horseHeadPivot.add(stud);

    const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.96, 6), pal.leather);
    rein.position.set(sx * 0.17, -0.02, 0.22);
    rein.rotation.x = Math.PI * 0.42;
    rein.rotation.z = sx * 0.14;
    horseHeadPivot.add(rein);
  }

  // Saddle pommel hint at bottom center
  const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.18), pal.crimson);
  pommel.position.set(0, -0.52, -0.44);
  root.add(pommel);
  const pommelTrim = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.2), pal.gold);
  pommelTrim.position.set(0, -0.45, -0.44);
  root.add(pommelTrim);

  // 2. Mandatory Left-Side Achaemenid Flag Standard (Derafsh Shahbaz)
  const bannerPivot = new THREE.Group();
  bannerPivot.position.set(-0.78, -0.42, -1.02);
  bannerPivot.rotation.set(0.16, 0.12, 0.12);
  root.add(bannerPivot);

  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.85, 8), pal.woodDark);
  staff.position.set(0, 0.42, 0);
  bannerPivot.add(staff);

  const finialRing = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.1, 8), pal.gold);
  finialRing.position.set(0, 1.35, 0);
  bannerPivot.add(finialRing);
  const finialSpear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.18, 6), pal.gold);
  finialSpear.position.set(0, 1.48, 0);
  bannerPivot.add(finialSpear);

  // Crossbar holding the royal crimson flag
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), pal.gold);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0.11, 1.24, 0);
  bannerPivot.add(crossbar);

  // Subdivided fluttering cloth geometry anchored at left edge (x = 0 -> x = 0.86)
  const clothGeo = new THREE.PlaneGeometry(0.84, 0.58, 12, 6);
  clothGeo.translate(0.42, 0, 0);
  const clothMat = new THREE.MeshStandardMaterial({
    map: tx.persianBanner,
    roughness: 0.62,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const bannerCloth = new THREE.Mesh(clothGeo, clothMat);
  bannerCloth.position.set(0.02, 0.96, 0.02);
  bannerCloth.rotation.y = 0.72; // angled gracefully back into wind so player sees the crimson Shahbaz clearly
  bannerPivot.add(bannerCloth);
  const bannerBasePos = new Float32Array((clothGeo.attributes.position as THREE.BufferAttribute).array);

  // 3. Right-Hand Cavalry Akinakes Saber
  const swordRig = new THREE.Group();
  swordRig.position.set(0.56, -0.34, -0.72);
  swordRig.rotation.set(-0.22, -0.26, 0.16);
  root.add(swordRig);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.18, 8), pal.leather);
  swordRig.add(grip);
  const sPommel = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), pal.gold);
  sPommel.position.y = -0.1;
  swordRig.add(sPommel);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.032, 0.048), pal.gold);
  guard.position.y = 0.09;
  swordRig.add(guard);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.76, 0.012), pal.steel);
  blade.position.y = 0.48;
  swordRig.add(blade);
  const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.14, 4), pal.steel);
  bladeTip.position.y = 0.92;
  bladeTip.rotation.y = Math.PI / 4;
  swordRig.add(bladeTip);

  // 4. Persian Horse-Archer Recurve Bow (rises swiftly when shooting Q / RMB)
  const bowRig = new THREE.Group();
  bowRig.position.set(0.12, -0.58, -0.72);
  bowRig.visible = false;
  root.add(bowRig);

  const upperLimb = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 7, 14, Math.PI * 0.75), pal.wood);
  upperLimb.position.set(0, 0.16, 0);
  upperLimb.rotation.z = -0.25;
  bowRig.add(upperLimb);
  const lowerLimb = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 7, 14, Math.PI * 0.75), pal.wood);
  lowerLimb.position.set(0, -0.16, 0);
  lowerLimb.rotation.z = Math.PI + 0.25;
  bowRig.add(lowerLimb);
  const bowGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.14, 8), pal.gold);
  bowRig.add(bowGrip);

  const bowString = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.9, 5),
    new THREE.MeshBasicMaterial({ color: 0xe6dcc4 })
  );
  bowString.position.set(-0.22, 0, 0);
  bowRig.add(bowString);

  const bowArrow = new THREE.Group();
  bowArrow.position.set(0.04, 0.02, -0.12);
  bowArrow.rotation.x = Math.PI / 2;
  const arrShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.68, 6), pal.wood);
  bowArrow.add(arrShaft);
  const arrHead = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.09, 4), pal.gold);
  arrHead.position.y = -0.36;
  arrHead.rotation.x = Math.PI;
  bowArrow.add(arrHead);
  bowRig.add(bowArrow);

  // 5. Sealed Royal Dispatch Scroll Tube (shown briefly during horse swap & Sardis delivery)
  const scrollRig = new THREE.Group();
  scrollRig.position.set(-0.22, -0.58, -0.64);
  scrollRig.visible = false;
  root.add(scrollRig);

  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.34, 10), pal.leather);
  tube.rotation.z = 0.38;
  scrollRig.add(tube);
  for (const sy of [-0.16, 0.16]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.045, 10), pal.gold);
    cap.position.set(-sy * 0.36, sy * 0.92, 0);
    cap.rotation.z = 0.38;
    scrollRig.add(cap);
  }
  const sealRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.08), pal.crimson);
  scrollRig.add(sealRibbon);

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

/** Procedural 3D Standing Nisaean Relay Horse for Chaparkhaneh Courtyards */
function createRelayHorseMesh(pal: RoyalRoadPalette, coatIdx: number): THREE.Group {
  const g = new THREE.Group();
  const coat = pal.horseCoats[coatIdx % pal.horseCoats.length];

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 1.72), coat);
  body.position.y = 1.24;
  body.castShadow = true;
  g.add(body);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.85, 8), coat);
  neck.position.set(0, 1.72, 0.76);
  neck.rotation.x = 0.45;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.56), coat);
  head.position.set(0, 2.02, 1.06);
  head.rotation.x = 0.38;
  g.add(head);

  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.16), pal.horseMane);
  mane.position.set(0, 1.78, 0.64);
  mane.rotation.x = 0.44;
  g.add(mane);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.88, 7), pal.horseMane);
  tail.position.set(0, 1.04, -0.92);
  tail.rotation.x = -0.25;
  g.add(tail);

  for (const [lx, lz] of [
    [-0.24, 0.6],
    [0.24, 0.6],
    [-0.24, -0.6],
    [0.24, -0.6],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 1.05, 7), coat);
    leg.position.set(lx, 0.52, lz);
    g.add(leg);
  }

  // Crimson & gold Achaemenid saddle blanket ready for the courier
  const saddleCloth = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.26, 0.82), pal.crimson);
  saddleCloth.position.set(0, 1.48, -0.02);
  g.add(saddleCloth);
  const saddleSeat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.56), pal.leather);
  saddleSeat.position.set(0, 1.65, -0.02);
  g.add(saddleSeat);
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.84), pal.gold);
  goldTrim.position.set(0, 1.37, -0.02);
  g.add(goldTrim);

  // Soft contact shadow underneath
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.4), pal.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  g.add(shadow);

  return g;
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
 * Meybod-inspired 3D Adobe Chaparkhaneh Relay Courtyard:
 * - Two-story front & rear arched iwān portals with white gypsum trim & upper balcony lattice
 * - Side courtyard wings with recessed arched horse stalls (آخورها) & roof crenelations
 * - Background twin Badgir windcatcher towers & mudbrick dome
 * - Octagonal water podium, spoked wooden cart, warm lanterns, Relay Master NPC & saddled fresh horses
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

  // Courtyard paved adobe-brick floor (30m wide × 42m deep)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(30, 0.22, 42), pal.flagstone);
  floor.position.set(0, -0.08, 0);
  floor.receiveShadow = true;
  group.add(floor);

  // Build front (z = +20) and rear (z = -20) 2-story Meybod Iwān Gateway Portals
  // Open central archway is 11.4m wide × 6.2m tall so courier rides right through cleanly!
  const buildGatewayPortal = (zPos: number, isFront: boolean) => {
    const portal = new THREE.Group();
    portal.position.set(0, 0, zPos);

    // Left & right flanking mudbrick bastions
    for (const sx of [-1, 1]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(9.2, 10.6, 4.2), pal.adobe);
      pier.position.set(sx * 10.3, 5.3, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      portal.add(pier);

      // Decorative white gypsum plaster frame band
      const band = new THREE.Mesh(new THREE.BoxGeometry(9.35, 0.34, 4.35), pal.adobeTrim);
      band.position.set(sx * 10.3, 9.8, 0);
      portal.add(band);

      // Crenelated parapet merlons
      for (let m = -3.4; m <= 3.4; m += 1.7) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.9, 0.65), pal.adobe);
        merlon.position.set(sx * 10.3 + m, 11.0, isFront ? 1.7 : -1.7);
        portal.add(merlon);
      }

      // Flanking Crimson & Gold Derafsh Shahbaz Banner hanging on gateway face
      if (isFront) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), pal.woodDark);
        pole.position.set(sx * 6.4, 8.8, 2.35);
        pole.rotation.x = 0.28;
        portal.add(pole);

        const flagMat = new THREE.MeshStandardMaterial({
          map: tx.persianBanner,
          roughness: 0.65,
          side: THREE.DoubleSide,
        });
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.45), flagMat);
        flag.position.set(sx * 6.4, 7.6, 2.75);
        portal.add(flag);
      }
    }

    // Upper bridge & second-story recessed Iwān balcony over the central road arch
    const upperBridge = new THREE.Mesh(new THREE.BoxGeometry(11.6, 4.8, 4.2), pal.adobe);
    upperBridge.position.set(0, 8.8, 0);
    upperBridge.castShadow = true;
    portal.add(upperBridge);

    // Pointed arch spandrel bevels under the bridge
    for (const sx of [-1, 1]) {
      const spandrel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 4.1), pal.adobe);
      spandrel.position.set(sx * 5.2, 5.7, 0);
      spandrel.rotation.z = sx * 0.48;
      portal.add(spandrel);
    }

    // White gypsum balcony lattice (Meybod courtyard detail)
    const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.95, 0.35), pal.adobeTrim);
    balconyRail.position.set(0, 7.25, isFront ? 2.15 : -2.15);
    portal.add(balconyRail);

    const upperNiche = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.6, 0.6), pal.woodDark);
    upperNiche.position.set(0, 9.0, isFront ? 1.92 : -1.92);
    portal.add(upperNiche);

    // Warm gateway lanterns
    for (const sx of [-5.2, 5.2]) {
      const lGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tx.glow,
          color: 0xffc663,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      lGlow.position.set(sx, 5.4, isFront ? 2.4 : -2.4);
      lGlow.scale.set(2.8, 2.8, 1);
      portal.add(lGlow);
      lanternGlows.push(lGlow);
    }

    group.add(portal);
  };

  buildGatewayPortal(20, true);
  buildGatewayPortal(-20, false);

  // Left & Right Courtyard Wing Walls with recessed arched horse stalls (آخورها)
  for (const sx of [-1, 1]) {
    const wingWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 6.4, 36.4), pal.adobe);
    wingWall.position.set(sx * 13.7, 3.2, 0);
    wingWall.receiveShadow = true;
    group.add(wingWall);

    // White stucco top cornice band
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 36.6), pal.adobeTrim);
    cornice.position.set(sx * 13.7, 6.2, 0);
    group.add(cornice);

    // Vaulted roofline parapet along side wing
    const roofVault = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 36.0, 8, 1, false, 0, Math.PI), pal.adobe);
    roofVault.rotation.x = Math.PI / 2;
    roofVault.position.set(sx * 13.7, 6.4, 0);
    group.add(roofVault);

    // 5 recessed dark-arched horse-tethering alcoves along each inner wall
    for (let i = -2; i <= 2; i++) {
      const zAlc = i * 6.4;
      const alcove = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.8, 2.5), pal.woodDark);
      alcove.position.set(sx * 12.25, 1.65, zAlc);
      group.add(alcove);

      const archFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.35, 2.9), pal.adobeTrim);
      archFrame.position.set(sx * 12.2, 3.15, zAlc);
      group.add(archFrame);
    }

    // Courtyard glowing lanterns on pilasters
    for (const zL of [-9, 9]) {
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tx.glow,
          color: 0xffb852,
          transparent: true,
          opacity: 0.78,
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

  // Twin Badgir Windcatchers & Adobe Dome rising above the rear walls (Meybod silhouette!)
  for (const bx of [-12.6, 12.6]) {
    const badgir = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.6, 3.4), pal.adobe);
    badgir.position.set(bx, 9.6, -13.5);
    group.add(badgir);
    // Vertical wind-vent slots
    for (const vx of [-0.9, 0, 0.9]) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.2, 3.55), pal.woodDark);
      slot.position.set(bx + vx, 11.2, -13.5);
      group.add(slot);
    }
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), pal.adobe);
  dome.position.set(13.2, 6.4, -4.5);
  group.add(dome);

  // Courtyard Detail 1: Octagonal stone water podium (placed safely on right flank x = +8.6)
  const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.25, 1.05, 8), pal.adobeTrim);
  podium.position.set(8.6, 0.52, 5.2);
  group.add(podium);
  const basinWater = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.08, 8), pal.water);
  basinWater.position.set(8.6, 1.06, 5.2);
  group.add(basinWater);

  // Courtyard Detail 2: Spoked Wooden Supply Cart (placed safely on left flank x = -8.8)
  const cart = new THREE.Group();
  cart.position.set(-8.8, 0, 6.2);
  cart.rotation.y = 0.22;
  const cartBed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 3.0), pal.wood);
  cartBed.position.y = 1.15;
  cart.add(cartBed);
  for (const wx of [-1.05, 1.05]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.08, 7, 14), pal.woodDark);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(wx, 0.72, 0);
    cart.add(wheel);
  }
  group.add(cart);

  // Courtyard Detail 3: Two Saddled Waiting Fresh Nisaean Relay Horses (left & right flanks)
  const nextCoatIndex = (stationIndex + 1) % 4;
  const horseLeft = createRelayHorseMesh(pal, nextCoatIndex);
  horseLeft.position.set(-6.8, 0, -2.8);
  horseLeft.rotation.y = Math.PI * 0.78;
  group.add(horseLeft);

  const horseRight = createRelayHorseMesh(pal, (nextCoatIndex + 1) % 4);
  horseRight.position.set(7.2, 0, -4.6);
  horseRight.rotation.y = -Math.PI * 0.72;
  group.add(horseRight);

  // Relay Master NPC standing beside the waiting left horse holding an imperial water flask / scroll
  const master = new THREE.Group();
  master.position.set(-5.4, 0, -1.6);
  master.rotation.y = Math.PI * 0.45;
  const mRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.38, 8), pal.lapis);
  mRobe.position.y = 0.7;
  master.add(mRobe);
  const mBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 8), pal.gold);
  mBelt.position.y = 0.94;
  master.add(mBelt);
  const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), pal.skin);
  mHead.position.y = 1.58;
  master.add(mHead);
  const mCap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.16, 8), pal.crimson);
  mCap.position.y = 1.72;
  master.add(mCap);
  const mArm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.64, 6), pal.lapis);
  mArm.position.set(0.36, 1.28, 0.18);
  mArm.rotation.z = -0.85;
  master.add(mArm);
  group.add(master);

  // Glowing Golden Relay Swap Beacon Ring in the central courtyard lane
  const beaconRing = new THREE.Mesh(new THREE.RingGeometry(2.7, 3.35, 32), pal.beaconGold.clone());
  beaconRing.rotation.x = -Math.PI / 2;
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
  legs: THREE.Mesh[];
  riderTorso: THREE.Group;
  weaponArm: THREE.Group;
  hpFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  hitMaterials: THREE.MeshStandardMaterial[];
}

/** Composite Animated Mounted Bandit / Rebel Raider (Horse + Articulated Rider) */
export function createMountedRaiderRig(pal: RoyalRoadPalette, role: RaiderRole): MountedRaiderRig {
  const root = new THREE.Group();
  const hitMaterials: THREE.MeshStandardMaterial[] = [];

  const isCap = role === 'captain';
  const horseCoat = (isCap ? pal.horseCoats[2] : pal.horseCoats[role === 'archer' ? 3 : 0]).clone();
  const riderTunic = (isCap ? pal.crimson : pal.rebelDark).clone();
  const riderCloak = (isCap ? pal.gold : pal.rebelCloak).clone();
  hitMaterials.push(horseCoat, riderTunic, riderCloak);

  const horseBody = new THREE.Group();
  root.add(horseBody);

  // Horse torso, neck, head, tail
  const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.72, 1.76), horseCoat);
  barrel.position.y = 1.24;
  barrel.castShadow = true;
  horseBody.add(barrel);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.27, 0.85, 8), horseCoat);
  neck.position.set(0, 1.72, -0.78);
  neck.rotation.x = -0.46;
  horseBody.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.26, 0.56), horseCoat);
  head.position.set(0, 2.02, -1.08);
  head.rotation.x = -0.35;
  horseBody.add(head);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.88, 6), pal.horseMane);
  tail.position.set(0, 1.05, 0.94);
  tail.rotation.x = 0.42;
  horseBody.add(tail);

  // 4 pivoting legs for gallop animation
  const legs: THREE.Mesh[] = [];
  for (const [lx, lz] of [
    [-0.25, -0.62],
    [0.25, -0.62],
    [-0.25, 0.62],
    [0.25, 0.62],
  ]) {
    const legGeo = new THREE.CylinderGeometry(0.075, 0.055, 1.05, 6);
    legGeo.translate(0, -0.5, 0);
    const leg = new THREE.Mesh(legGeo, horseCoat);
    leg.position.set(lx, 1.02, lz);
    horseBody.add(leg);
    legs.push(leg);
  }

  // Articulated Raider Rider
  const riderTorso = new THREE.Group();
  riderTorso.position.set(0, 1.65, 0.08);
  horseBody.add(riderTorso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.74, 0.34), riderTunic);
  chest.position.y = 0.42;
  chest.castShadow = true;
  riderTorso.add(chest);

  const cloak = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.78, 0.09), riderCloak);
  cloak.position.set(0, 0.36, 0.24);
  cloak.rotation.x = 0.24;
  riderTorso.add(cloak);

  const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 9, 9), pal.skin);
  rHead.position.y = 0.98;
  riderTorso.add(rHead);

  // Headgear: Rebel Turban or Gilded Captain Helmet with Plume
  if (isCap) {
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), pal.gold);
    helm.position.y = 1.03;
    riderTorso.add(helm);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.34), pal.crimson);
    crest.position.y = 1.26;
    riderTorso.add(crest);
  } else {
    const turban = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.22, 0.2, 9), riderCloak);
    turban.position.y = 1.1;
    riderTorso.add(turban);
  }

  // Weapon Arm (Cavalry Lance / Saber or Bow)
  const weaponArm = new THREE.Group();
  weaponArm.position.set(0.36, 0.66, -0.05);
  riderTorso.add(weaponArm);

  const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.56, 6), riderTunic);
  armMesh.position.set(0, -0.18, -0.16);
  armMesh.rotation.x = 0.85;
  weaponArm.add(armMesh);

  if (role === 'archer') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 6, 12, Math.PI * 1.1), pal.wood);
    bow.position.set(0, 0.05, -0.45);
    bow.rotation.y = Math.PI / 2;
    weaponArm.add(bow);
  } else {
    const lance = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, isCap ? 2.8 : 2.3, 6), pal.woodDark);
    lance.position.set(0, 0.1, -0.95);
    lance.rotation.x = Math.PI / 2;
    weaponArm.add(lance);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.34, 5), isCap ? pal.gold : pal.steel);
    tip.position.set(0, 0.1, isCap ? -2.42 : -2.18);
    tip.rotation.x = -Math.PI / 2;
    weaponArm.add(tip);
  }

  // Soft shadow disc
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.5), pal.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  root.add(shadow);

  // Diegetic floating health bar
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, 3.25, 0);
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.13),
    new THREE.MeshBasicMaterial({ color: 0x1a0b0b, side: THREE.DoubleSide })
  );
  hpBarGroup.add(hpBg);
  const hpFillGeo = new THREE.PlaneGeometry(1.14, 0.08);
  hpFillGeo.translate(0.57, 0, 0);
  const hpFill = new THREE.Mesh(
    hpFillGeo,
    new THREE.MeshBasicMaterial({ color: isCap ? 0xf59e0b : 0xdc2626, side: THREE.DoubleSide })
  );
  hpFill.position.set(-0.57, 0, 0.01);
  hpBarGroup.add(hpFill);
  root.add(hpBarGroup);

  return { root, horseBody, legs, riderTorso, weaponArm, hpFill, hpBarGroup, hitMaterials };
}

export interface RoadsideArcherRig {
  root: THREE.Group;
  torso: THREE.Group;
  hpFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  hitMaterials: THREE.MeshStandardMaterial[];
}

export function createRoadsideArcherRig(pal: RoyalRoadPalette): RoadsideArcherRig {
  const root = new THREE.Group();
  const tunic = pal.rebelDark.clone();
  const cloak = pal.rebelCloak.clone();
  const hitMaterials = [tunic, cloak];

  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.86, 7), tunic);
  legs.position.y = 0.43;
  root.add(legs);

  const torso = new THREE.Group();
  torso.position.y = 0.86;
  root.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.68, 0.32), tunic);
  chest.position.y = 0.34;
  torso.add(chest);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 8), pal.skin);
  head.position.y = 0.86;
  torso.add(head);
  const turban = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.17, 8), cloak);
  turban.position.y = 0.98;
  torso.add(turban);

  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.024, 6, 12, Math.PI * 1.1), pal.wood);
  bow.position.set(0.22, 0.46, 0.42);
  bow.rotation.y = Math.PI / 2;
  torso.add(bow);

  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, 2.25, 0);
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
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 5), pal.wood);
  shaft.rotation.x = Math.PI / 2;
  g.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 4), enemy ? pal.steel : pal.gold);
  head.position.z = -0.52;
  head.rotation.x = -Math.PI / 2;
  g.add(head);
  const fletch = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.02, 0.2),
    enemy ? pal.rebelCloak : pal.crimson
  );
  fletch.position.z = 0.36;
  g.add(fletch);
  return g;
}

export type ObstacleKind = 'log' | 'barricade' | 'boulder';

export function createRoadObstacleMesh(pal: RoyalRoadPalette, kind: ObstacleKind): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'log') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 4.6, 9), pal.woodDark);
    trunk.rotation.z = Math.PI / 2;
    trunk.position.y = 0.4;
    trunk.castShadow = true;
    g.add(trunk);
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.3, 6), pal.wood);
    branch.position.set(1.1, 0.72, 0.2);
    branch.rotation.z = -0.5;
    g.add(branch);
  } else if (kind === 'barricade') {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 0.28), pal.wood);
    rail.position.y = 0.82;
    rail.castShadow = true;
    g.add(rail);
    for (const sx of [-1.6, 0, 1.6]) {
      const stake1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.55, 6), pal.woodDark);
      stake1.position.set(sx, 0.65, 0);
      stake1.rotation.x = 0.48;
      g.add(stake1);
      const stake2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.55, 6), pal.woodDark);
      stake2.position.set(sx, 0.65, 0);
      stake2.rotation.x = -0.48;
      g.add(stake2);
    }
  } else {
    const rockMain = new THREE.Mesh(new THREE.DodecahedronGeometry(0.92, 0), pal.rock);
    rockMain.scale.set(1.5, 0.82, 1.05);
    rockMain.position.y = 0.56;
    rockMain.castShadow = true;
    g.add(rockMain);
    const rockSide = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), pal.rock);
    rockSide.position.set(1.05, 0.36, 0.25);
    g.add(rockSide);
  }
  return g;
}

export interface DaricSealShowcase {
  group: THREE.Group;
  coinGroup: THREE.Group;
  sealGroup: THREE.Group;
  light: THREE.PointLight;
}

/**
 * Floating 3D Gold Daric Coin + Darius Terracotta Cylinder Seal Showcase for the Sardis Victory Finale
 */
export function createDaricAndSealShowcase(
  pal: RoyalRoadPalette,
  tx: RoyalRoadTextures
): DaricSealShowcase {
  const group = new THREE.Group();
  group.visible = false;

  // Left artifact: Hammered 3D Gold Daric Coin (with embossed kneeling king on both faces)
  const coinGroup = new THREE.Group();
  coinGroup.position.set(-1.35, 0.25, 0);
  const coinRim = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.18, 36), pal.gold);
  coinRim.rotation.x = Math.PI / 2;
  coinGroup.add(coinRim);
  const faceGeo = new THREE.CircleGeometry(0.98, 36);
  const faceFront = new THREE.Mesh(faceGeo, pal.daricGold);
  faceFront.position.z = 0.095;
  coinGroup.add(faceFront);
  const faceBack = new THREE.Mesh(faceGeo, pal.daricGold);
  faceBack.position.z = -0.095;
  faceBack.rotation.y = Math.PI;
  coinGroup.add(faceBack);
  group.add(coinGroup);

  // Right artifact: Darius's Terracotta Royal Cylinder Seal (with golden end-caps)
  const sealGroup = new THREE.Group();
  sealGroup.position.set(1.35, 0.25, 0);
  const sealBody = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.85, 32, 1, true), pal.cylinderClay);
  sealGroup.add(sealBody);
  for (const sy of [-0.94, 0.94]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.14, 28), pal.gold);
    cap.position.y = sy;
    sealGroup.add(cap);
  }
  const sealPin = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 18), pal.gold);
  sealPin.position.y = 1.18;
  sealGroup.add(sealPin);
  group.add(sealGroup);

  // Subtle warm golden aura sprite behind artifacts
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
  halo.scale.set(7.5, 4.5, 1);
  halo.position.set(0, 0.25, -0.8);
  group.add(halo);

  const light = new THREE.PointLight(0xffd77c, 6, 16);
  light.position.set(0, 1.4, 2.8);
  group.add(light);

  return { group, coinGroup, sealGroup, light };
}
