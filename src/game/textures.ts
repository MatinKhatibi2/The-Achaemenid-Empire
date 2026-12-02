import * as THREE from 'three';

const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export interface GameTextures {
  sand: THREE.CanvasTexture;
  sandBump: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  mud: THREE.CanvasTexture;
  mudBump: THREE.CanvasTexture;
  glazeBlue: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  processionalWall: THREE.CanvasTexture;
  processionalFrameWall: THREE.CanvasTexture;
  lionPanel: THREE.CanvasTexture;
  dragonPanel: THREE.CanvasTexture;
  ishtarTowerPanel: THREE.CanvasTexture;
  ishtarTowerFramePanel: THREE.CanvasTexture;
  bastionFramePanel: THREE.CanvasTexture;
  palaceFrieze: THREE.CanvasTexture;
  rosetteBand: THREE.CanvasTexture;
  clay: THREE.CanvasTexture;
  clayBump: THREE.CanvasTexture;
  flag: THREE.CanvasTexture;
  glow: THREE.CanvasTexture;
  slashDecal: THREE.CanvasTexture;
  scorchDecal: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  cuneiformDataUrl: string;
  flagDataUrl: string;
  dispose: () => void;
}

function makeCanvasTex(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  opts: { isColor?: boolean; repeat?: boolean; maxAniso?: number } = {},
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (opts.repeat !== false) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  } else {
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
  }
  if (opts.isColor !== false) {
    t.colorSpace = THREE.SRGBColorSpace;
  }
  t.anisotropy = opts.maxAniso ?? 4;
  return t;
}

export function cloneRepeat(t: THREE.CanvasTexture, rx: number, ry: number): THREE.CanvasTexture {
  const c = t.clone();
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
}

function drawNoise(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  count: number,
  colorFn: () => string,
  alpha: number,
  minSize = 2,
  maxSize = 14,
): void {
  g.save();
  g.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    g.fillStyle = colorFn();
    g.fillRect(Math.random() * w, Math.random() * h, rnd(minSize, maxSize), rnd(minSize, maxSize));
  }
  g.restore();
}

function drawCuneiform(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  color: string,
  lineStep: number,
): void {
  g.save();
  g.fillStyle = color;
  g.strokeStyle = color;
  for (let y = 6; y < h - 8; y += lineStep) {
    // Subtle scribal register line
    g.globalAlpha = 0.25;
    g.fillRect(0, y - 2, w, 1);
    g.globalAlpha = 0.92;
    for (let x = 6; x < w - 12; x += 13) {
      const wedges = 2 + Math.floor(Math.random() * 3);
      for (let k = 0; k < wedges; k++) {
        const px = x + rnd(0, 7);
        const py = y + rnd(0, lineStep * 0.45);
        const kind = Math.floor(Math.random() * 3);
        g.beginPath();
        if (kind === 0) {
          g.moveTo(px, py);
          g.lineTo(px + 8, py + 1.8);
          g.lineTo(px, py + 3.6);
        } else if (kind === 1) {
          g.moveTo(px, py);
          g.lineTo(px + 3.6, py);
          g.lineTo(px + 1.8, py + 8);
        } else {
          g.moveTo(px, py);
          g.lineTo(px + 6, py + 4);
          g.lineTo(px + 4, py + 6.5);
        }
        g.closePath();
        g.fill();
      }
    }
  }
  g.restore();
}

function drawGlazedBricks(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  bw: number,
  bh: number,
  hueBase = 222,
): void {
  g.fillStyle = '#0c1f4d';
  g.fillRect(0, 0, w, h);
  for (let y = 0, row = 0; y < h; y += bh, row++) {
    const offset = (row % 2) * (bw / 2);
    for (let x = -offset; x < w; x += bw) {
      const l = 19 + Math.random() * 14;
      const s = 54 + Math.random() * 20;
      g.fillStyle = `hsl(${hueBase + rnd(-4, 5)}, ${s}%, ${l}%)`;
      g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
      // Glaze highlight edge
      g.fillStyle = 'rgba(180,215,255,0.08)';
      g.fillRect(x + 2, y + 2, bw - 4, 2);
    }
  }
}

function drawRosetteStrip(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  spacing: number,
): void {
  g.save();
  g.fillStyle = '#102960';
  g.fillRect(x, y, w, h);
  g.fillStyle = '#d9a438';
  g.fillRect(x, y, w, Math.max(3, h * 0.14));
  g.fillRect(x, y + h - Math.max(3, h * 0.14), w, Math.max(3, h * 0.14));

  const cy = y + h / 2;
  const r = h * 0.28;
  for (let cx = x + spacing / 2; cx < x + w; cx += spacing) {
    // 12-petal Babylonian Ishtar daisy rosette
    g.fillStyle = '#f4ebd4';
    for (let p = 0; p < 12; p++) {
      const a = (p / 12) * TAU;
      g.beginPath();
      g.ellipse(
        cx + Math.cos(a) * r * 0.65,
        cy + Math.sin(a) * r * 0.65,
        r * 0.42,
        r * 0.16,
        a,
        0,
        TAU,
      );
      g.fill();
    }
    g.fillStyle = '#dfa42c';
    g.beginPath();
    g.arc(cx, cy, r * 0.34, 0, TAU);
    g.fill();
  }
  g.restore();
}

function drawBrickSeamsOverlay(
  g: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  bw: number,
  bh: number,
  alpha = 0.28,
): void {
  g.save();
  g.beginPath();
  g.rect(x0, y0, w, h);
  g.clip();
  g.strokeStyle = `rgba(8, 18, 44, ${alpha})`;
  g.lineWidth = 1.6;
  for (let y = 0, row = 0; y <= y0 + h; y += bh, row++) {
    if (y < y0 - bh) continue;
    g.beginPath();
    g.moveTo(x0, y);
    g.lineTo(x0 + w, y);
    g.stroke();
    const off = (row % 2) * (bw / 2);
    for (let x = -off; x <= x0 + w; x += bw) {
      if (x < x0 - bw) continue;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x, y + bh);
      g.stroke();
    }
  }
  g.restore();
}

function drawSculptedLionRelief(g: CanvasRenderingContext2D, cx: number, cy: number, scale: number): void {
  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);

  // Subtle drop shadow behind molded glazed-brick relief
  g.save();
  g.translate(6, 7);
  g.fillStyle = 'rgba(4, 10, 28, 0.45)';
  g.beginPath();
  g.ellipse(8, 4, 152, 56, 0, 0, TAU);
  g.fill();
  g.restore();

  // Far-side striding legs (deeper glazed ochre for relief depth)
  g.fillStyle = '#b47428';
  g.strokeStyle = '#3b2009';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(-88, 14);
  g.lineTo(-56, 14);
  g.lineTo(-34, 118);
  g.lineTo(-68, 126);
  g.lineTo(-76, 114);
  g.closePath();
  g.fill();
  g.stroke();

  g.beginPath();
  g.moveTo(46, 10);
  g.lineTo(82, 10);
  g.lineTo(66, 118);
  g.lineTo(28, 126);
  g.lineTo(24, 112);
  g.closePath();
  g.fill();
  g.stroke();

  // Main muscular glazed amber-ochre body, roaring head & near striding legs
  const bodyGrad = g.createLinearGradient(0, -90, 0, 126);
  bodyGrad.addColorStop(0, '#f0bb5e');
  bodyGrad.addColorStop(0.45, '#dd9c40');
  bodyGrad.addColorStop(1, '#b67527');
  g.fillStyle = bodyGrad;
  g.strokeStyle = '#3d220a';
  g.lineWidth = 2.8;

  g.beginPath();
  g.moveTo(-210, -48);
  g.quadraticCurveTo(-190, -70, -162, -78);
  g.quadraticCurveTo(-136, -96, -112, -92);
  g.quadraticCurveTo(-76, -86, -42, -64);
  g.quadraticCurveTo(18, -56, 74, -62);
  g.quadraticCurveTo(132, -62, 144, -20);
  g.quadraticCurveTo(140, 26, 142, 62);
  g.lineTo(158, 114);
  g.quadraticCurveTo(148, 128, 110, 125);
  g.quadraticCurveTo(102, 110, 116, 98);
  g.quadraticCurveTo(102, 54, 86, 16);
  g.quadraticCurveTo(22, 26, -42, 22);
  g.quadraticCurveTo(-84, 22, -102, 24);
  g.quadraticCurveTo(-124, 68, -148, 108);
  g.lineTo(-184, 118);
  g.quadraticCurveTo(-188, 128, -146, 126);
  g.lineTo(-116, 112);
  g.quadraticCurveTo(-92, 58, -76, 14);
  g.quadraticCurveTo(-124, -4, -162, -14);
  g.lineTo(-198, -13);
  g.lineTo(-194, -24);
  g.lineTo(-162, -28);
  g.lineTo(-204, -36);
  g.closePath();
  g.fill();
  g.stroke();

  // Iconic long S-curved Babylonian lion tail
  g.strokeStyle = '#e0a045';
  g.lineWidth = 14;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(124, -40);
  g.bezierCurveTo(172, -32, 184, 34, 218, 18);
  g.quadraticCurveTo(234, 10, 228, -6);
  g.stroke();

  // Signature Ishtar Gate Turquoise-Glazed Scalloped Mane & Belly Fringe
  const maneGrad = g.createLinearGradient(-150, -90, -30, 30);
  maneGrad.addColorStop(0, '#45a7b4');
  maneGrad.addColorStop(0.55, '#2b7f8c');
  maneGrad.addColorStop(1, '#1d5d69');
  g.fillStyle = maneGrad;
  g.strokeStyle = '#143942';
  g.lineWidth = 2.4;

  g.beginPath();
  g.moveTo(-148, -78);
  g.quadraticCurveTo(-118, -96, -86, -88);
  g.quadraticCurveTo(-58, -80, -36, -60);
  g.quadraticCurveTo(-18, -46, -34, -32);
  g.quadraticCurveTo(-14, -16, -34, 0);
  g.quadraticCurveTo(-28, 18, -58, 26);
  g.quadraticCurveTo(-96, 32, -124, 12);
  g.quadraticCurveTo(-146, -4, -148, -26);
  g.closePath();
  g.fill();
  g.stroke();

  // Underbelly scalloped mane band
  g.beginPath();
  g.moveTo(-54, 4);
  g.quadraticCurveTo(12, 4, 68, -4);
  g.quadraticCurveTo(56, 18, 24, 22);
  g.quadraticCurveTo(-14, 24, -54, 18);
  g.closePath();
  g.fill();
  g.stroke();

  // Turquoise tail tuft
  g.beginPath();
  g.ellipse(226, -8, 14, 11, -0.3, 0, TAU);
  g.fill();
  g.stroke();

  // Sculpted golden mane ribs, fierce eye & roaring ivory fangs
  g.strokeStyle = '#f2cc6c';
  g.lineWidth = 3.5;
  for (const [mx, my] of [
    [-108, -52],
    [-94, -26],
    [-86, 0],
  ]) {
    g.beginPath();
    g.moveTo(mx - 22, my);
    g.quadraticCurveTo(mx, my - 8, mx + 26, my + 2);
    g.stroke();
  }
  g.fillStyle = '#fff3d4';
  g.beginPath();
  g.ellipse(-170, -60, 9, 5, -0.1, 0, TAU);
  g.fill();
  g.beginPath();
  g.moveTo(-194, -34);
  g.lineTo(-186, -24);
  g.lineTo(-182, -34);
  g.closePath();
  g.fill();

  g.restore();
}

function drawSculptedDragonRelief(g: CanvasRenderingContext2D, cx: number, cy: number, scale: number): void {
  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);

  // Far-side feline foreleg & avian hindleg
  g.fillStyle = '#a48442';
  g.strokeStyle = '#36270c';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(-74, 6);
  g.lineTo(-48, 6);
  g.lineTo(-26, 116);
  g.lineTo(-54, 122);
  g.lineTo(-64, 112);
  g.closePath();
  g.fill();
  g.stroke();

  g.beginPath();
  g.moveTo(42, 6);
  g.lineTo(68, 6);
  g.lineTo(44, 114);
  g.lineTo(16, 122);
  g.lineTo(22, 110);
  g.lineTo(54, 114);
  g.closePath();
  g.fill();
  g.stroke();

  // Main glazed honey-ivory Mushhushshu silhouette
  const bodyGrad = g.createLinearGradient(0, -120, 0, 124);
  bodyGrad.addColorStop(0, '#f3dfa2');
  bodyGrad.addColorStop(0.45, '#d9ba71');
  bodyGrad.addColorStop(1, '#ad8a44');
  g.fillStyle = bodyGrad;
  g.strokeStyle = '#38270c';
  g.lineWidth = 2.8;

  g.beginPath();
  g.moveTo(-210, -96);
  g.quadraticCurveTo(-184, -108, -146, -108);
  g.quadraticCurveTo(-126, -100, -118, -76);
  g.quadraticCurveTo(-98, -48, -80, -40);
  g.lineTo(92, -42);
  // Tall iconic upright S-curved scorpion tail
  g.quadraticCurveTo(118, -56, 126, -98);
  g.quadraticCurveTo(136, -124, 164, -120);
  g.quadraticCurveTo(172, -108, 150, -104);
  g.quadraticCurveTo(138, -76, 126, -38);
  g.quadraticCurveTo(116, -8, 102, 8);
  // Near eagle hindleg & 3-toed talons
  g.quadraticCurveTo(110, 56, 128, 108);
  g.lineTo(156, 116);
  g.lineTo(150, 124);
  g.lineTo(88, 124);
  g.lineTo(84, 112);
  g.lineTo(106, 106);
  g.quadraticCurveTo(88, 56, 76, 14);
  g.lineTo(-74, 16);
  // Near lion foreleg
  g.quadraticCurveTo(-102, 64, -130, 112);
  g.lineTo(-166, 118);
  g.quadraticCurveTo(-168, 126, -128, 124);
  g.lineTo(-110, 112);
  g.quadraticCurveTo(-84, 62, -68, 10);
  // Graceful rising serpent neck
  g.quadraticCurveTo(-100, -16, -126, -54);
  g.quadraticCurveTo(-142, -76, -158, -86);
  g.lineTo(-206, -84);
  g.closePath();
  g.fill();
  g.stroke();

  // Twin vertical horns & curling head scroll crest
  g.fillStyle = '#f2cf6b';
  g.beginPath();
  g.moveTo(-166, -104);
  g.lineTo(-158, -104);
  g.lineTo(-155, -142);
  g.lineTo(-166, -140);
  g.closePath();
  g.fill();
  g.stroke();

  g.beginPath();
  g.moveTo(-140, -104);
  g.quadraticCurveTo(-120, -128, -110, -112);
  g.quadraticCurveTo(-120, -102, -130, -98);
  g.closePath();
  g.fill();
  g.stroke();

  // Glazed ceramic diamond scales along the torso
  g.fillStyle = '#f4d986';
  g.strokeStyle = '#6c501b';
  g.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const sx = -58 + i * 26;
    for (const [ox, oy] of i < 5 ? [[sx, -22], [sx + 13, -4]] : [[sx, -22]]) {
      g.beginPath();
      g.moveTo(ox, oy - 9);
      g.lineTo(ox + 11, oy);
      g.lineTo(ox, oy + 9);
      g.lineTo(ox - 11, oy);
      g.closePath();
      g.fill();
      g.stroke();
    }
  }

  // Eye & crimson forked tongue
  g.fillStyle = '#fff5d8';
  g.beginPath();
  g.ellipse(-178, -97, 7, 4.5, 0, 0, TAU);
  g.fill();
  g.strokeStyle = '#c43228';
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(-208, -90);
  g.lineTo(-228, -90);
  g.moveTo(-224, -90);
  g.lineTo(-234, -96);
  g.moveTo(-224, -90);
  g.lineTo(-234, -84);
  g.stroke();

  g.restore();
}

function drawAchaemenidStandard(g: CanvasRenderingContext2D, w: number, h: number): void {
  // Deep imperial Achaemenid crimson field with burnished gold Shahbaz falcon
  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#7c1215');
  bg.addColorStop(0.5, '#9e1c1f');
  bg.addColorStop(1, '#680e12');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  // Subtle woven textile texture
  drawNoise(g, w, h, 800, () => 'rgba(0,0,0,0.16)', 0.4, 1, 5);

  // Ornamental gold & lapis stepped Achaemenid border
  g.strokeStyle = '#e8bd4c';
  g.lineWidth = 14;
  g.strokeRect(10, 10, w - 20, h - 20);
  g.strokeStyle = '#18377c';
  g.lineWidth = 6;
  g.strokeRect(24, 24, w - 48, h - 48);
  g.strokeStyle = '#f2d374';
  g.lineWidth = 3;
  g.strokeRect(34, 34, w - 68, h - 68);

  // Corner lotus rosettes
  for (const cx of [54, w - 54]) {
    for (const cy of [54, h - 54]) {
      g.fillStyle = '#f2cf66';
      g.beginPath();
      g.arc(cx, cy, 10, 0, TAU);
      g.fill();
    }
  }

  // Sun-disc behind the falcon (Derafsh Shahbaz)
  const cx = w / 2;
  const cy = h / 2 + 8;
  const s = h * 0.36;
  const sunGrad = g.createRadialGradient(cx, cy - s * 0.45, 6, cx, cy - s * 0.45, s * 0.65);
  sunGrad.addColorStop(0, 'rgba(255, 228, 128, 0.92)');
  sunGrad.addColorStop(0.5, 'rgba(232, 180, 62, 0.35)');
  sunGrad.addColorStop(1, 'rgba(232, 180, 62, 0)');
  g.fillStyle = sunGrad;
  g.beginPath();
  g.arc(cx, cy - s * 0.45, s * 0.65, 0, TAU);
  g.fill();

  // Golden Falcon body & outstretched wings
  const goldGrad = g.createLinearGradient(cx - s, cy - s, cx + s, cy + s);
  goldGrad.addColorStop(0, '#fff0b2');
  goldGrad.addColorStop(0.5, '#e8b944');
  goldGrad.addColorStop(1, '#b67d1b');
  g.fillStyle = goldGrad;
  g.strokeStyle = '#5c3906';
  g.lineWidth = 3;

  // Wings (tiered feathers)
  for (const dir of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + dir * 0.1 * s, cy - 0.18 * s);
    g.bezierCurveTo(
      cx + dir * 0.55 * s,
      cy - 0.68 * s,
      cx + dir * 1.15 * s,
      cy - 0.52 * s,
      cx + dir * 1.48 * s,
      cy - 0.1 * s,
    );
    for (let i = 0; i < 6; i++) {
      const fx = cx + dir * (1.42 - i * 0.21) * s;
      const fy = cy + (0.04 + (i % 2) * 0.16) * s;
      g.lineTo(fx, fy);
    }
    g.lineTo(cx + dir * 0.1 * s, cy + 0.18 * s);
    g.closePath();
    g.fill();
    g.stroke();
  }

  // Torso
  g.beginPath();
  g.ellipse(cx, cy + 0.04 * s, 0.18 * s, 0.42 * s, 0, 0, TAU);
  g.fill();
  g.stroke();

  // Tail fan
  g.beginPath();
  g.moveTo(cx - 0.11 * s, cy + 0.34 * s);
  g.lineTo(cx - 0.34 * s, cy + 0.85 * s);
  g.lineTo(cx + 0.34 * s, cy + 0.85 * s);
  g.lineTo(cx + 0.11 * s, cy + 0.34 * s);
  g.closePath();
  g.fill();
  g.stroke();

  // Eagle head & crown
  g.beginPath();
  g.arc(cx, cy - 0.42 * s, 0.15 * s, 0, TAU);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(cx + 0.1 * s, cy - 0.46 * s);
  g.lineTo(cx + 0.29 * s, cy - 0.4 * s);
  g.lineTo(cx + 0.1 * s, cy - 0.34 * s);
  g.closePath();
  g.fill();
  g.stroke();
}

export function createGameTextures(maxAniso: number): GameTextures {
  const created: THREE.CanvasTexture[] = [];
  const reg = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Desert Euphrates riverbed sand + bump
  const sand = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#7b6344';
        g.fillRect(0, 0, w, h);
        // Subtle water-carved riverbed ripples
        for (let y = 0; y < h; y += 16) {
          g.fillStyle = y % 32 === 0 ? 'rgba(62,47,30,0.22)' : 'rgba(164,136,96,0.16)';
          g.beginPath();
          g.moveTo(0, y);
          for (let x = 0; x <= w; x += 32) {
            g.lineTo(x, y + Math.sin((x / w) * TAU * 2 + y * 0.05) * 6);
          }
          g.lineTo(w, y + 10);
          g.lineTo(0, y + 10);
          g.closePath();
          g.fill();
        }
        drawNoise(g, w, h, 2400, () => `hsl(34, 30%, ${24 + Math.random() * 24}%)`, 0.32, 2, 10);
      },
      { maxAniso },
    ),
  );

  const sandBump = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#808080';
        g.fillRect(0, 0, w, h);
        drawNoise(g, w, h, 1800, () => `hsl(0, 0%, ${35 + Math.random() * 35}%)`, 0.35, 2, 8);
      },
      { isColor: false, maxAniso },
    ),
  );

  // 2. Limestone Processional Way flagstones + bump
  const stone = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#b99f77';
        g.fillRect(0, 0, w, h);
        for (let y = 0, r = 0; y < h; y += 64, r++) {
          const off = (r % 2) * 48;
          for (let x = -off; x < w; x += 96) {
            g.fillStyle = `hsl(36, ${26 + Math.random() * 10}%, ${50 + Math.random() * 14}%)`;
            g.fillRect(x + 2, y + 2, 92, 60);
            g.strokeStyle = 'rgba(42,30,18,0.45)';
            g.lineWidth = 2;
            g.strokeRect(x + 1, y + 1, 94, 62);
          }
        }
        drawNoise(g, w, h, 1500, () => `hsl(35, 25%, ${36 + Math.random() * 30}%)`, 0.2, 2, 12);
      },
      { maxAniso },
    ),
  );

  const stoneBump = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#909090';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#202020';
        g.lineWidth = 3;
        for (let y = 0, r = 0; y < h; y += 32, r++) {
          const off = (r % 2) * 24;
          for (let x = -off; x < w; x += 48) {
            g.strokeRect(x, y, 48, 32);
          }
        }
        drawNoise(g, w, h, 800, () => `hsl(0, 0%, ${42 + Math.random() * 25}%)`, 0.2, 2, 8);
      },
      { isColor: false, maxAniso },
    ),
  );

  // 3. Baked Babylonian mudbrick + bump
  const mud = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#6c5434';
        g.fillRect(0, 0, w, h);
        for (let y = 0, r = 0; y < h; y += 32, r++) {
          const off = (r % 2) * 32;
          for (let x = -off; x < w; x += 64) {
            g.fillStyle = `hsl(33, ${30 + Math.random() * 12}%, ${31 + Math.random() * 14}%)`;
            g.fillRect(x + 2, y + 2, 60, 28);
          }
        }
        drawNoise(g, w, h, 1200, () => 'rgba(30,20,10,0.18)', 0.35, 2, 10);
      },
      { maxAniso },
    ),
  );

  const mudBump = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#969696';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#252525';
        g.lineWidth = 2;
        for (let y = 0, r = 0; y < h; y += 16, r++) {
          const off = (r % 2) * 16;
          for (let x = -off; x < w; x += 32) {
            g.strokeRect(x, y, 32, 16);
          }
        }
      },
      { isColor: false, maxAniso },
    ),
  );

  // 4. Lapis glazed brick base + relief mortar bump
  const glazeBlue = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        drawGlazedBricks(g, w, h, 32, 16, 222);
      },
      { maxAniso },
    ),
  );

  const brickBump = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#a4a4a4';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#181818';
        g.lineWidth = 2.5;
        for (let y = 0, r = 0; y < h; y += 16, r++) {
          const off = (r % 2) * 16;
          for (let x = -off; x < w; x += 32) {
            g.strokeRect(x, y, 32, 16);
          }
        }
      },
      { isColor: false, maxAniso },
    ),
  );

  // 5. Rosette frieze band
  const rosetteBand = reg(
    makeCanvasTex(
      512,
      64,
      (g, w, h) => {
        drawRosetteStrip(g, 0, 0, w, h, 42);
      },
      { maxAniso },
    ),
  );

  // 6. Seamless 539 BC Babylonian Glazed-Brick Lion & Mushhushshu Relief Panels
  // + Clean Architectural Lapis-Brick Framed Backing Panels for our 3D Sculpted Bas-Reliefs!
  const lionCanvas = document.createElement('canvas');
  lionCanvas.width = 1024;
  lionCanvas.height = 512;
  const lg = lionCanvas.getContext('2d')!;
  drawGlazedBricks(lg, 1024, 512, 32, 16, 222);
  drawRosetteStrip(lg, 0, 0, 1024, 62, 48);
  drawRosetteStrip(lg, 0, 450, 1024, 62, 48);
  drawSculptedLionRelief(lg, 512, 256, 1.38);
  drawBrickSeamsOverlay(lg, 0, 62, 1024, 388, 32, 16, 0.24);
  const lionPanel = reg(new THREE.CanvasTexture(lionCanvas));
  lionPanel.colorSpace = THREE.SRGBColorSpace;
  lionPanel.wrapS = THREE.RepeatWrapping;
  lionPanel.wrapT = THREE.ClampToEdgeWrapping;
  lionPanel.anisotropy = maxAniso;

  const dragonCanvas = document.createElement('canvas');
  dragonCanvas.width = 1024;
  dragonCanvas.height = 512;
  const dg = dragonCanvas.getContext('2d')!;
  drawGlazedBricks(dg, 1024, 512, 32, 16, 222);
  drawRosetteStrip(dg, 0, 0, 1024, 62, 48);
  drawRosetteStrip(dg, 0, 450, 1024, 62, 48);
  drawSculptedDragonRelief(dg, 512, 256, 1.24);
  drawBrickSeamsOverlay(dg, 0, 62, 1024, 388, 32, 16, 0.24);
  const dragonPanel = reg(new THREE.CanvasTexture(dragonCanvas));
  dragonPanel.colorSpace = THREE.SRGBColorSpace;
  dragonPanel.wrapS = THREE.RepeatWrapping;
  dragonPanel.wrapT = THREE.ClampToEdgeWrapping;
  dragonPanel.anisotropy = maxAniso;

  // Combined Processional Way glazed relief wall (for Euphrates Bridge & distant views)
  const procCanvas = document.createElement('canvas');
  procCanvas.width = 2048;
  procCanvas.height = 512;
  const pg = procCanvas.getContext('2d')!;
  const paintProcessionalBase = (ctx: CanvasRenderingContext2D, with2DFigures: boolean) => {
    drawGlazedBricks(ctx, 2048, 512, 32, 16, 222);
    // Top & bottom Babylonian rosette friezes
    drawRosetteStrip(ctx, 0, 0, 2048, 66, 56);
    drawRosetteStrip(ctx, 0, 446, 2048, 66, 56);
    if (with2DFigures) {
      drawSculptedLionRelief(ctx, 512, 256, 1.32);
      drawSculptedDragonRelief(ctx, 1536, 256, 1.2);
      drawBrickSeamsOverlay(ctx, 24, 72, 2000, 368, 32, 16, 0.24);
    } else {
      // Subtle royal-blue architectural shadow vignette inside each bay behind the 3D sculpted reliefs
      for (const bx of [512, 1536]) {
        const rg = ctx.createRadialGradient(bx, 256, 40, bx, 256, 420);
        rg.addColorStop(0, 'rgba(34, 86, 194, 0.22)');
        rg.addColorStop(0.72, 'rgba(10, 24, 62, 0.06)');
        rg.addColorStop(1, 'rgba(6, 14, 38, 0.34)');
        ctx.fillStyle = rg;
        ctx.fillRect(bx - 488, 72, 976, 368);
      }
    }
    // Gold ornamental border frames around two grand bays
    ctx.strokeStyle = '#d9a438';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 72, 976, 368);
    ctx.strokeRect(1048, 72, 976, 368);
    // Vertical glazed brick pilaster divider with gold studs
    ctx.fillStyle = '#0e2860';
    ctx.fillRect(1004, 66, 40, 380);
    ctx.fillStyle = '#e8c05a';
    for (let y = 96; y < 430; y += 52) {
      ctx.beginPath();
      ctx.arc(1024, y, 7, 0, TAU);
      ctx.fill();
    }
  };
  paintProcessionalBase(pg, true);
  const processionalWall = reg(new THREE.CanvasTexture(procCanvas));
  processionalWall.colorSpace = THREE.SRGBColorSpace;
  processionalWall.wrapS = THREE.RepeatWrapping;
  processionalWall.wrapT = THREE.ClampToEdgeWrapping;
  processionalWall.anisotropy = maxAniso;

  // Clean architectural framed lapis wall (receives physical 3D extruded Lion & Mushhushshu bas-reliefs!)
  const procFrameCanvas = document.createElement('canvas');
  procFrameCanvas.width = 2048;
  procFrameCanvas.height = 512;
  paintProcessionalBase(procFrameCanvas.getContext('2d')!, false);
  const processionalFrameWall = reg(new THREE.CanvasTexture(procFrameCanvas));
  processionalFrameWall.colorSpace = THREE.SRGBColorSpace;
  processionalFrameWall.wrapS = THREE.RepeatWrapping;
  processionalFrameWall.wrapT = THREE.ClampToEdgeWrapping;
  processionalFrameWall.anisotropy = maxAniso;

  // Ishtar Gate Tall Tower Panel (tiered dragons & lions alternating) + clean framed front version for 3D reliefs
  const paintTowerPanel = (ctx: CanvasRenderingContext2D, with2DFigures: boolean) => {
    drawGlazedBricks(ctx, 512, 1024, 24, 12, 223);
    drawRosetteStrip(ctx, 0, 32, 512, 46, 36);
    drawRosetteStrip(ctx, 0, 248, 512, 42, 36);
    ctx.strokeStyle = '#d9a438';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 304, 484, 696);
    const rows = 4;
    const rh = 680 / rows;
    for (let r = 0; r < rows; r++) {
      const yTop = 312 + r * rh;
      const boxH = rh - 10;
      if (with2DFigures) {
        if (r % 2 === 0) {
          drawSculptedDragonRelief(ctx, 256, yTop + boxH / 2, 0.56);
        } else {
          drawSculptedLionRelief(ctx, 256, yTop + boxH / 2, 0.62);
        }
        drawBrickSeamsOverlay(ctx, 22, yTop, 468, boxH, 24, 12, 0.24);
      } else {
        const rg = ctx.createRadialGradient(256, yTop + boxH / 2, 16, 256, yTop + boxH / 2, 220);
        rg.addColorStop(0, 'rgba(34, 86, 194, 0.24)');
        rg.addColorStop(1, 'rgba(6, 14, 38, 0.34)');
        ctx.fillStyle = rg;
        ctx.fillRect(22, yTop, 468, boxH);
      }
      ctx.strokeStyle = 'rgba(217,164,56,0.78)';
      ctx.lineWidth = 3;
      ctx.strokeRect(22, yTop, 468, boxH);
    }
  };

  const towerCanvas = document.createElement('canvas');
  towerCanvas.width = 512;
  towerCanvas.height = 1024;
  paintTowerPanel(towerCanvas.getContext('2d')!, true);
  const ishtarTowerPanel = reg(new THREE.CanvasTexture(towerCanvas));
  ishtarTowerPanel.colorSpace = THREE.SRGBColorSpace;
  ishtarTowerPanel.wrapS = THREE.ClampToEdgeWrapping;
  ishtarTowerPanel.wrapT = THREE.ClampToEdgeWrapping;
  ishtarTowerPanel.anisotropy = maxAniso;

  const towerFrameCanvas = document.createElement('canvas');
  towerFrameCanvas.width = 512;
  towerFrameCanvas.height = 1024;
  paintTowerPanel(towerFrameCanvas.getContext('2d')!, false);
  const ishtarTowerFramePanel = reg(new THREE.CanvasTexture(towerFrameCanvas));
  ishtarTowerFramePanel.colorSpace = THREE.SRGBColorSpace;
  ishtarTowerFramePanel.wrapS = THREE.ClampToEdgeWrapping;
  ishtarTowerFramePanel.wrapT = THREE.ClampToEdgeWrapping;
  ishtarTowerFramePanel.anisotropy = maxAniso;

  // Clean framed lapis glazed bastion backing (for hero 3D Lion & Mushhushshu reliefs on Ishtar Gate flanks)
  const bastionFrameCanvas = document.createElement('canvas');
  bastionFrameCanvas.width = 1024;
  bastionFrameCanvas.height = 512;
  const bgCtx = bastionFrameCanvas.getContext('2d')!;
  drawGlazedBricks(bgCtx, 1024, 512, 32, 16, 222);
  drawRosetteStrip(bgCtx, 0, 0, 1024, 62, 48);
  drawRosetteStrip(bgCtx, 0, 450, 1024, 62, 48);
  const brg = bgCtx.createRadialGradient(512, 256, 40, 512, 256, 460);
  brg.addColorStop(0, 'rgba(34, 86, 194, 0.22)');
  brg.addColorStop(1, 'rgba(6, 14, 38, 0.34)');
  bgCtx.fillStyle = brg;
  bgCtx.fillRect(20, 70, 984, 372);
  bgCtx.strokeStyle = '#d9a438';
  bgCtx.lineWidth = 8;
  bgCtx.strokeRect(20, 70, 984, 372);
  const bastionFramePanel = reg(new THREE.CanvasTexture(bastionFrameCanvas));
  bastionFramePanel.colorSpace = THREE.SRGBColorSpace;
  bastionFramePanel.wrapS = THREE.ClampToEdgeWrapping;
  bastionFramePanel.wrapT = THREE.ClampToEdgeWrapping;
  bastionFramePanel.anisotropy = maxAniso;

  // 7. Nebuchadnezzar Palace Throne-Room Glazed Brick Wall (blue brick + stylized golden palms & volutes)
  const palaceFrieze = reg(
    makeCanvasTex(
      1024,
      512,
      (g, w, h) => {
        drawGlazedBricks(g, w, h, 32, 16, 224);
        drawRosetteStrip(g, 0, 0, w, 52, 42);
        drawRosetteStrip(g, 0, h - 52, w, 52, 42);
        // Stylized golden palm columns & double volute capitals (historic Babylon Throne Room!)
        for (let x = 128; x < w; x += 256) {
          g.fillStyle = '#d9a436';
          g.fillRect(x - 12, 140, 24, 290);
          g.strokeStyle = '#f2da8a';
          g.lineWidth = 4;
          for (let y = 160; y < 420; y += 26) {
            g.beginPath();
            g.moveTo(x - 12, y);
            g.lineTo(x + 12, y - 10);
            g.stroke();
          }
          // Twin golden spiral volutes & palm crown
          for (const dir of [-1, 1]) {
            g.strokeStyle = '#eac258';
            g.lineWidth = 8;
            g.beginPath();
            g.arc(x + dir * 32, 148, 22, 0, TAU);
            g.stroke();
            g.beginPath();
            g.arc(x + dir * 24, 102, 14, 0, TAU);
            g.stroke();
          }
          // Turquoise palm frond crown
          g.fillStyle = '#33a3ad';
          for (let f = -3; f <= 3; f++) {
            g.beginPath();
            g.ellipse(x + f * 18, 92 + Math.abs(f) * 6, 12, 34, f * 0.25, 0, TAU);
            g.fill();
          }
        }
      },
      { maxAniso },
    ),
  );

  // 8. Cyrus Cylinder Baked Clay + Cuneiform Bump
  const clay = reg(
    makeCanvasTex(
      512,
      256,
      (g, w, h) => {
        const bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#a88052');
        bg.addColorStop(0.5, '#c49b68');
        bg.addColorStop(1, '#9d7548');
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        drawNoise(g, w, h, 900, () => `hsl(32, 34%, ${35 + Math.random() * 24}%)`, 0.28, 2, 10);
        drawCuneiform(g, w, h, '#3d2810', 14);
      },
      { maxAniso },
    ),
  );

  const clayBump = reg(
    makeCanvasTex(
      512,
      256,
      (g, w, h) => {
        g.fillStyle = '#a0a0a0';
        g.fillRect(0, 0, w, h);
        drawCuneiform(g, w, h, '#222222', 14);
      },
      { isColor: false, maxAniso },
    ),
  );

  // Cuneiform decorative rule for UI
  const cuCanvas = document.createElement('canvas');
  cuCanvas.width = 480;
  cuCanvas.height = 24;
  drawCuneiform(cuCanvas.getContext('2d')!, 480, 24, '#e8c76a', 20);
  const cuneiformDataUrl = cuCanvas.toDataURL();

  // 9. Authentic Achaemenid Royal Standard (Derafsh Shahbaz)
  const flagCanvas = document.createElement('canvas');
  flagCanvas.width = 1024;
  flagCanvas.height = 1024;
  const fg = flagCanvas.getContext('2d')!;
  drawAchaemenidStandard(fg, 1024, 1024);
  const flagDataUrl = `${import.meta.env.BASE_URL}assets/aistudio/image_4a28b0f8.png`;
  const flag = reg(new THREE.CanvasTexture(flagCanvas));
  flag.colorSpace = THREE.SRGBColorSpace;
  flag.wrapS = THREE.ClampToEdgeWrapping;
  flag.wrapT = THREE.ClampToEdgeWrapping;
  flag.anisotropy = maxAniso;

  const flagImg = new Image();
  flagImg.onload = () => {
    fg.clearRect(0, 0, 1024, 1024);
    fg.drawImage(flagImg, 0, 0, 1024, 1024);
    // Subtle woven textile grain so the banner catches 3D torchlight naturally
    drawNoise(fg, 1024, 1024, 900, () => 'rgba(0,0,0,0.08)', 0.28, 1, 4);
    flag.needsUpdate = true;
  };
  flagImg.src = flagDataUrl;

  // 10. Torch / sun additive radial glow
  const glow = reg(
    makeCanvasTex(
      128,
      128,
      (g, w, h) => {
        const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        r.addColorStop(0, 'rgba(255, 224, 150, 1)');
        r.addColorStop(0.28, 'rgba(255, 155, 55, 0.55)');
        r.addColorStop(0.65, 'rgba(255, 100, 20, 0.14)');
        r.addColorStop(1, 'rgba(255, 80, 10, 0)');
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      },
      { repeat: false, maxAniso: 1 },
    ),
  );

  // 11. Persistent Sword Slash Mark Decal (carved steel gash with warm bronze rim)
  const slashDecal = reg(
    makeCanvasTex(
      256,
      64,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        // Subtle chipped stone/bronze halo
        const halo = g.createLinearGradient(0, 0, w, 0);
        halo.addColorStop(0, 'rgba(232,190,110,0)');
        halo.addColorStop(0.2, 'rgba(215,175,110,0.45)');
        halo.addColorStop(0.5, 'rgba(245,212,140,0.65)');
        halo.addColorStop(0.8, 'rgba(215,175,110,0.45)');
        halo.addColorStop(1, 'rgba(232,190,110,0)');
        g.fillStyle = halo;
        g.beginPath();
        g.moveTo(8, h / 2);
        g.quadraticCurveTo(w / 2, h * 0.12, w - 8, h / 2);
        g.quadraticCurveTo(w / 2, h * 0.88, 8, h / 2);
        g.fill();

        // Deep dark gash core
        const core = g.createLinearGradient(0, 0, w, 0);
        core.addColorStop(0, 'rgba(18,12,8,0)');
        core.addColorStop(0.18, 'rgba(18,12,8,0.92)');
        core.addColorStop(0.5, 'rgba(8,5,4,0.98)');
        core.addColorStop(0.82, 'rgba(18,12,8,0.92)');
        core.addColorStop(1, 'rgba(18,12,8,0)');
        g.fillStyle = core;
        g.beginPath();
        g.moveTo(18, h / 2);
        g.quadraticCurveTo(w / 2, h * 0.34, w - 18, h / 2);
        g.quadraticCurveTo(w / 2, h * 0.66, 18, h / 2);
        g.fill();
      },
      { repeat: false, maxAniso: 2 },
    ),
  );

  // 12. Crimson battle blood splatter pool & splash droplets (stamped flat on ground under wounded/fallen foes)
  const scorchDecal = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;

        // Irregular organic central arterial blood pool (layered overlapping lobes)
        const baseGrad = g.createRadialGradient(cx, cy, 6, cx, cy, w * 0.34);
        baseGrad.addColorStop(0, 'rgba(72, 4, 6, 0.94)');
        baseGrad.addColorStop(0.55, 'rgba(116, 10, 12, 0.82)');
        baseGrad.addColorStop(0.85, 'rgba(92, 8, 10, 0.42)');
        baseGrad.addColorStop(1, 'rgba(60, 4, 6, 0)');
        g.fillStyle = baseGrad;
        g.beginPath();
        g.arc(cx, cy, w * 0.34, 0, TAU);
        g.fill();

        // Organic radial splash lobes
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU + (i % 2) * 0.22;
          const dist = w * (0.14 + (i % 3) * 0.055);
          const rx = w * (0.09 + (i % 4) * 0.025);
          const ry = w * (0.065 + ((i + 1) % 3) * 0.02);
          const lx = cx + Math.cos(a) * dist;
          const ly = cy + Math.sin(a) * dist;
          const lg = g.createRadialGradient(lx, ly, 2, lx, ly, rx);
          lg.addColorStop(0, 'rgba(96, 6, 8, 0.88)');
          lg.addColorStop(0.7, 'rgba(124, 12, 14, 0.56)');
          lg.addColorStop(1, 'rgba(80, 6, 8, 0)');
          g.fillStyle = lg;
          g.beginPath();
          g.ellipse(lx, ly, rx, ry, a, 0, TAU);
          g.fill();
        }

        // Scattered outer crimson splash droplets
        for (let i = 0; i < 22; i++) {
          const a = (i * 2.39996) % TAU;
          const dist = w * (0.28 + ((i * 37) % 19) * 0.0095);
          const r = 2.5 + (i % 5) * 1.4;
          g.fillStyle = i % 3 === 0 ? 'rgba(138, 14, 16, 0.82)' : 'rgba(86, 6, 8, 0.78)';
          g.beginPath();
          g.ellipse(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, r * 1.35, r * 0.8, a, 0, TAU);
          g.fill();
        }
      },
      { repeat: false, maxAniso: 2 },
    ),
  );

  // 13. Soft radial contact shadow
  const contactShadow = reg(
    makeCanvasTex(
      128,
      128,
      (g, w, h) => {
        const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
        r.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
        r.addColorStop(0.6, 'rgba(0, 0, 0, 0.22)');
        r.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      },
      { repeat: false, maxAniso: 1 },
    ),
  );

  return {
    sand,
    sandBump,
    stone,
    stoneBump,
    mud,
    mudBump,
    glazeBlue,
    brickBump,
    processionalWall,
    processionalFrameWall,
    lionPanel,
    dragonPanel,
    ishtarTowerPanel,
    ishtarTowerFramePanel,
    bastionFramePanel,
    palaceFrieze,
    rosetteBand,
    clay,
    clayBump,
    flag,
    glow,
    slashDecal,
    scorchDecal,
    contactShadow,
    cuneiformDataUrl,
    flagDataUrl,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
