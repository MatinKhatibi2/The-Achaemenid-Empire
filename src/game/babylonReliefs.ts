import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { GameTextures } from './textures';

export interface ReliefPlacement {
  kind: 'lion' | 'dragon';
  x: number;
  y: number;
  z: number;
  ry: number;
  scale: number;
}

const EXTRUDE_BASE: THREE.ExtrudeGeometryOptions = {
  bevelEnabled: true,
  bevelSegments: 2,
  curveSegments: 10,
};

function extrude(shape: THREE.Shape, depth: number, bevel = 0.028): THREE.BufferGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    ...EXTRUDE_BASE,
    depth,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
  });
  return geo;
}

function makeDiamond(cx: number, cy: number, rx: number, ry: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(cx, cy + ry);
  s.lineTo(cx + rx, cy);
  s.lineTo(cx, cy - ry);
  s.lineTo(cx - rx, cy);
  s.closePath();
  return s;
}

function makeOval(cx: number, cy: number, rx: number, ry: number): THREE.Shape {
  const s = new THREE.Shape();
  s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, 0);
  return s;
}

/**
 * Builds 4 layered, beveled 3D bas-relief BufferGeometries for the Striding Lion of Ishtar.
 * Local space: head toward -X, tail toward +X, back at z = 0, relief protrudes toward +Z.
 * Width ~3.75 units, height ~2.1 units.
 */
function buildLionReliefGeometries(): {
  farLimbs: THREE.BufferGeometry;
  body: THREE.BufferGeometry;
  mane: THREE.BufferGeometry;
  accents: THREE.BufferGeometry;
} {
  // 1. Far-side striding legs & open mouth cavity (recessed bas-relief layer)
  const farFront = new THREE.Shape();
  farFront.moveTo(-0.74, -0.08);
  farFront.lineTo(-0.46, -0.08);
  farFront.quadraticCurveTo(-0.38, -0.52, -0.24, -0.94);
  farFront.lineTo(-0.44, -1.02);
  farFront.lineTo(-0.62, -0.96);
  farFront.quadraticCurveTo(-0.60, -0.56, -0.74, -0.08);
  farFront.closePath();

  const farHind = new THREE.Shape();
  farHind.moveTo(0.44, -0.04);
  farHind.lineTo(0.74, -0.04);
  farHind.quadraticCurveTo(0.62, -0.50, 0.56, -0.94);
  farHind.lineTo(0.28, -1.02);
  farHind.lineTo(0.22, -0.92);
  farHind.quadraticCurveTo(0.38, -0.52, 0.44, -0.04);
  farHind.closePath();

  const mouthBack = new THREE.Shape();
  mouthBack.moveTo(-1.70, 0.34);
  mouthBack.lineTo(-1.32, 0.36);
  mouthBack.lineTo(-1.30, 0.16);
  mouthBack.lineTo(-1.66, 0.15);
  mouthBack.closePath();

  const farLimbs = mergeGeometries(
    [extrude(farFront, 0.11, 0.02), extrude(farHind, 0.11, 0.02), extrude(mouthBack, 0.10, 0.015)],
    false,
  );

  // 2. Main muscular lion torso, roaring head, near striding legs & sweeping S-tail
  const torso = new THREE.Shape();
  // Start at upper muzzle tip
  torso.moveTo(-1.78, 0.42);
  torso.quadraticCurveTo(-1.64, 0.58, -1.42, 0.64); // bridge of snout & brow
  torso.quadraticCurveTo(-1.24, 0.78, -1.06, 0.76); // crown & rounded ear
  torso.quadraticCurveTo(-0.76, 0.72, -0.48, 0.54); // upper neck to shoulder
  torso.quadraticCurveTo(0.05, 0.48, 0.56, 0.52); // taut back
  torso.quadraticCurveTo(1.06, 0.52, 1.18, 0.18); // rounded haunch
  torso.quadraticCurveTo(1.14, -0.22, 1.16, -0.52); // hind thigh to hock
  torso.lineTo(1.30, -0.94); // hind shin
  torso.quadraticCurveTo(1.22, -1.04, 0.92, -1.02); // hind paw
  torso.quadraticCurveTo(0.84, -0.92, 0.96, -0.82); // upper paw
  torso.quadraticCurveTo(0.84, -0.45, 0.72, -0.14); // inner thigh
  torso.quadraticCurveTo(0.18, -0.22, -0.34, -0.18); // tucked belly
  torso.quadraticCurveTo(-0.68, -0.18, -0.84, -0.20); // chest base
  torso.quadraticCurveTo(-1.04, -0.56, -1.24, -0.90); // near foreleg front edge
  torso.lineTo(-1.54, -0.98); // extended striding front paw
  torso.quadraticCurveTo(-1.58, -1.04, -1.24, -1.03); // sole of paw
  torso.lineTo(-0.98, -0.92); // back of paw
  torso.quadraticCurveTo(-0.78, -0.48, -0.64, -0.12); // inner foreleg
  torso.quadraticCurveTo(-1.05, 0.04, -1.36, 0.12); // throat to lower jaw
  torso.lineTo(-1.68, 0.11); // lower jaw tip
  torso.lineTo(-1.64, 0.21); // lower lip
  torso.lineTo(-1.38, 0.24); // corner of roaring mouth
  torso.lineTo(-1.72, 0.30); // upper lip
  torso.closePath();

  // Iconic long S-curved Babylonian lion tail
  const tail = new THREE.Shape();
  tail.moveTo(1.02, 0.39);
  tail.bezierCurveTo(1.38, 0.32, 1.48, -0.24, 1.76, -0.16);
  tail.quadraticCurveTo(1.94, -0.10, 1.90, 0.05);
  tail.quadraticCurveTo(1.78, 0.06, 1.74, -0.04);
  tail.bezierCurveTo(1.52, -0.06, 1.42, 0.24, 1.00, 0.27);
  tail.closePath();

  const body = mergeGeometries([extrude(torso, 0.18, 0.03), extrude(tail, 0.15, 0.022)], false);

  // 3. Layered Scalloped Turquoise-Glazed Mane, Belly Fringe & Tail Tuft (signature Ishtar Lion look!)
  const mane = new THREE.Shape();
  mane.moveTo(-1.26, 0.66);
  mane.quadraticCurveTo(-1.04, 0.80, -0.78, 0.74);
  mane.quadraticCurveTo(-0.56, 0.68, -0.36, 0.52);
  // Scalloped shoulder lock contour
  mane.quadraticCurveTo(-0.22, 0.42, -0.34, 0.30);
  mane.quadraticCurveTo(-0.18, 0.16, -0.34, 0.04);
  mane.quadraticCurveTo(-0.28, -0.12, -0.52, -0.20);
  mane.quadraticCurveTo(-0.82, -0.26, -1.04, -0.10);
  mane.quadraticCurveTo(-1.22, 0.04, -1.26, 0.22);
  mane.quadraticCurveTo(-1.12, 0.34, -1.20, 0.48);
  mane.closePath();

  // Underbelly scalloped mane strip
  const bellyFringe = new THREE.Shape();
  bellyFringe.moveTo(-0.46, -0.02);
  bellyFringe.quadraticCurveTo(0.06, -0.02, 0.56, 0.04);
  bellyFringe.quadraticCurveTo(0.46, -0.14, 0.22, -0.18);
  bellyFringe.quadraticCurveTo(-0.08, -0.20, -0.46, -0.16);
  bellyFringe.closePath();

  const tailTuft = makeOval(1.86, 0.06, 0.11, 0.09);

  const maneGeo = mergeGeometries(
    [extrude(mane, 0.22, 0.028), extrude(bellyFringe, 0.20, 0.022), extrude(tailTuft, 0.18, 0.022)],
    false,
  );

  // 4. Sculpted Gold/Ivory Relief Accents (ear, brow, roaring fangs, shoulder lock ribs, claws)
  const accentGeos: THREE.BufferGeometry[] = [
    // Eye & fierce brow ridge
    extrude(makeOval(-1.44, 0.50, 0.075, 0.042), 0.23, 0.014),
    // Rounded lion ear crest
    extrude(makeOval(-1.14, 0.68, 0.09, 0.07), 0.23, 0.015),
    // Upper & lower fangs
    extrude(makeDiamond(-1.60, 0.27, 0.035, 0.065), 0.21, 0.01),
    extrude(makeDiamond(-1.58, 0.18, 0.03, 0.055), 0.21, 0.01),
    // Sculpted mane crest lock ribs
    extrude(makeOval(-0.88, 0.44, 0.22, 0.055), 0.245, 0.014),
    extrude(makeOval(-0.76, 0.24, 0.24, 0.055), 0.245, 0.014),
    extrude(makeOval(-0.72, 0.04, 0.22, 0.052), 0.245, 0.014),
    // Muscular haunch highlight ridge
    extrude(makeOval(0.76, 0.24, 0.22, 0.11), 0.21, 0.018),
    // Front & hind claws
    extrude(makeOval(-1.46, -0.97, 0.09, 0.042), 0.21, 0.012),
    extrude(makeOval(1.04, -0.97, 0.09, 0.042), 0.21, 0.012),
  ];

  const accents = mergeGeometries(accentGeos, false);
  return { farLimbs, body, mane: maneGeo, accents };
}

/**
 * Builds 3 layered, beveled 3D bas-relief BufferGeometries for the Horned Mushhushshu Dragon of Marduk.
 * Faithfully echoes the slender scaled body, long serpent neck, twin horns, feline forelegs,
 * eagle hind talons, and upright scorpion-tipped tail of Babylon's Ishtar Gate.
 */
function buildDragonReliefGeometries(): {
  farLimbs: THREE.BufferGeometry;
  body: THREE.BufferGeometry;
  scales: THREE.BufferGeometry;
} {
  // 1. Far-side feline foreleg & far avian hindleg
  const farFront = new THREE.Shape();
  farFront.moveTo(-0.62, -0.04);
  farFront.lineTo(-0.42, -0.04);
  farFront.quadraticCurveTo(-0.34, -0.48, -0.22, -0.94);
  farFront.lineTo(-0.44, -1.00);
  farFront.lineTo(-0.54, -0.92);
  farFront.quadraticCurveTo(-0.50, -0.52, -0.62, -0.04);
  farFront.closePath();

  const farHind = new THREE.Shape();
  farHind.moveTo(0.36, -0.04);
  farHind.lineTo(0.58, -0.04);
  farHind.quadraticCurveTo(0.46, -0.50, 0.36, -0.94);
  farHind.lineTo(0.14, -1.00);
  farHind.lineTo(0.18, -0.90);
  farHind.lineTo(0.44, -0.94);
  farHind.quadraticCurveTo(0.34, -0.50, 0.36, -0.04);
  farHind.closePath();

  const farLimbs = mergeGeometries(
    [extrude(farFront, 0.11, 0.018), extrude(farHind, 0.11, 0.018)],
    false,
  );

  // 2. Main Mushhushshu silhouette: rectangular scaly torso, long curved serpent neck,
  // viper head, near lion foreleg, near eagle hindleg with talons, and tall upright tail
  const bodyShape = new THREE.Shape();
  // Start at viper snout
  bodyShape.moveTo(-1.76, 0.80);
  bodyShape.quadraticCurveTo(-1.54, 0.90, -1.24, 0.90); // top of horned viper head
  bodyShape.quadraticCurveTo(-1.08, 0.84, -1.00, 0.64); // back of skull to upper neck
  bodyShape.quadraticCurveTo(-0.84, 0.42, -0.68, 0.34); // sweeping serpent neck
  bodyShape.lineTo(0.76, 0.36); // classic straight Babylonian Mushhushshu back
  // Tall upright S-curved scaly tail rising straight from the rump
  bodyShape.quadraticCurveTo(0.98, 0.48, 1.04, 0.82);
  bodyShape.quadraticCurveTo(1.12, 1.04, 1.36, 1.00);
  bodyShape.quadraticCurveTo(1.42, 0.90, 1.24, 0.88);
  bodyShape.quadraticCurveTo(1.14, 0.64, 1.04, 0.32);
  bodyShape.quadraticCurveTo(0.96, 0.08, 0.84, -0.06); // hind rump
  // Near avian eagle hindleg & 3-toed talons
  bodyShape.quadraticCurveTo(0.92, -0.46, 1.06, -0.90);
  bodyShape.lineTo(1.30, -0.96); // rear spur talon
  bodyShape.lineTo(1.24, -1.02);
  bodyShape.lineTo(0.74, -1.02); // forward gripping eagle talons
  bodyShape.lineTo(0.70, -0.93);
  bodyShape.lineTo(0.88, -0.88);
  bodyShape.quadraticCurveTo(0.74, -0.46, 0.64, -0.10); // inner hindleg
  bodyShape.lineTo(-0.62, -0.12); // sleek straight underbelly
  // Near feline lion foreleg striding forward
  bodyShape.quadraticCurveTo(-0.86, -0.52, -1.08, -0.92);
  bodyShape.lineTo(-1.38, -0.98); // lion paw
  bodyShape.quadraticCurveTo(-1.40, -1.04, -1.06, -1.02);
  bodyShape.lineTo(-0.92, -0.92);
  bodyShape.quadraticCurveTo(-0.70, -0.50, -0.56, -0.08); // chest
  // Front edge of graceful serpent neck rising up to throat
  bodyShape.quadraticCurveTo(-0.84, 0.14, -1.06, 0.46);
  bodyShape.quadraticCurveTo(-1.18, 0.64, -1.32, 0.72);
  bodyShape.lineTo(-1.72, 0.70); // lower viper jaw
  bodyShape.closePath();

  const body = extrude(bodyShape, 0.18, 0.028);

  // 3. Raised Gold Relief Accents: Twin Straight Horns, Head Scroll, Diamond Scales, Neck Rings & Eye
  const scaleGeos: THREE.BufferGeometry[] = [];

  // Twin vertical horns & backward head scroll crest
  const horn = new THREE.Shape();
  horn.moveTo(-1.38, 0.86);
  horn.lineTo(-1.32, 0.86);
  horn.lineTo(-1.30, 1.18);
  horn.lineTo(-1.39, 1.16);
  horn.closePath();
  scaleGeos.push(extrude(horn, 0.22, 0.014));

  const scroll = new THREE.Shape();
  scroll.moveTo(-1.18, 0.86);
  scroll.quadraticCurveTo(-1.02, 1.06, -0.94, 0.94);
  scroll.quadraticCurveTo(-1.02, 0.86, -1.10, 0.82);
  scroll.closePath();
  scaleGeos.push(extrude(scroll, 0.22, 0.014));

  // Eye & forked tongue
  scaleGeos.push(extrude(makeOval(-1.48, 0.81, 0.06, 0.036), 0.23, 0.012));

  const tongue = new THREE.Shape();
  tongue.moveTo(-1.74, 0.75);
  tongue.lineTo(-1.94, 0.79);
  tongue.lineTo(-1.88, 0.74);
  tongue.lineTo(-1.95, 0.69);
  tongue.lineTo(-1.74, 0.72);
  tongue.closePath();
  scaleGeos.push(extrude(tongue, 0.16, 0.01));

  // Two interlocking rows of raised glazed-ceramic diamond scales along the torso
  for (let i = 0; i < 6; i++) {
    const sx = -0.48 + i * 0.22;
    scaleGeos.push(extrude(makeDiamond(sx, 0.20, 0.095, 0.075), 0.225, 0.015));
    if (i < 5) {
      scaleGeos.push(extrude(makeDiamond(sx + 0.11, 0.04, 0.095, 0.075), 0.225, 0.015));
    }
  }

  // Sculpted neck scale bands
  for (let i = 0; i < 3; i++) {
    const t = i / 2;
    scaleGeos.push(extrude(makeOval(-0.84 - t * 0.26, 0.36 + t * 0.26, 0.085, 0.04), 0.22, 0.012));
  }

  // Scorpion stinger crest at tip of tail
  scaleGeos.push(extrude(makeOval(1.32, 0.95, 0.09, 0.065), 0.225, 0.014));

  const scales = mergeGeometries(scaleGeos, false);
  return { farLimbs, body, scales };
}

/**
 * Instantiates all sculpted 3D beveled glazed-ceramic Lion of Ishtar & Mushhushshu Dragon
 * bas-reliefs across the Processional Way & Ishtar Gate using only 7 InstancedMesh draw calls!
 */
export function addBabylonWallReliefs(
  scene: THREE.Scene,
  tx: GameTextures,
  placements: ReliefPlacement[],
): void {
  const lionList = placements.filter((p) => p.kind === 'lion');
  const dragonList = placements.filter((p) => p.kind === 'dragon');

  // Authentic 539 BC kiln-fired Babylonian glazed-brick PBR materials
  const brickMicroBump = tx.brickBump.clone();
  brickMicroBump.repeat.set(0.75, 0.75);
  brickMicroBump.needsUpdate = true;

  const lionOchreMat = new THREE.MeshStandardMaterial({
    color: 0xe3a548,
    bumpMap: brickMicroBump,
    bumpScale: 0.04,
    roughness: 0.30,
    metalness: 0.16,
  });
  const lionFarMat = new THREE.MeshStandardMaterial({
    color: 0xb67629,
    bumpMap: brickMicroBump,
    bumpScale: 0.04,
    roughness: 0.35,
    metalness: 0.14,
  });
  const lionTurquoiseMat = new THREE.MeshStandardMaterial({
    color: 0x2e8e9c,
    bumpMap: brickMicroBump,
    bumpScale: 0.04,
    roughness: 0.26,
    metalness: 0.18,
  });
  const glazeGoldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf4cf6b,
    roughness: 0.24,
    metalness: 0.36,
    emissive: 0x241600,
    emissiveIntensity: 0.35,
  });

  const dragonIvoryMat = new THREE.MeshStandardMaterial({
    color: 0xdec27b,
    bumpMap: brickMicroBump,
    bumpScale: 0.04,
    roughness: 0.30,
    metalness: 0.16,
  });
  const dragonFarMat = new THREE.MeshStandardMaterial({
    color: 0xa68746,
    bumpMap: brickMicroBump,
    bumpScale: 0.04,
    roughness: 0.36,
    metalness: 0.14,
  });

  const dummy = new THREE.Object3D();

  const populateLayer = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    list: ReliefPlacement[],
  ): void => {
    if (list.length === 0) return;
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    im.receiveShadow = true;
    im.castShadow = false;
    im.frustumCulled = false;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(0, p.ry, 0);
      dummy.scale.set(p.scale, p.scale, p.scale * 0.72);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    scene.add(im);
  };

  if (lionList.length > 0) {
    const lionGeo = buildLionReliefGeometries();
    populateLayer(lionGeo.farLimbs, lionFarMat, lionList);
    populateLayer(lionGeo.body, lionOchreMat, lionList);
    populateLayer(lionGeo.mane, lionTurquoiseMat, lionList);
    populateLayer(lionGeo.accents, glazeGoldAccentMat, lionList);
  }

  if (dragonList.length > 0) {
    const dragonGeo = buildDragonReliefGeometries();
    populateLayer(dragonGeo.farLimbs, dragonFarMat, dragonList);
    populateLayer(dragonGeo.body, dragonIvoryMat, dragonList);
    populateLayer(dragonGeo.scales, glazeGoldAccentMat, dragonList);
  }
}
