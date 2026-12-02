import * as THREE from 'three';

const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export interface SikayauvatisTextures {
  rock: THREE.CanvasTexture;
  rockBump: THREE.CanvasTexture;
  ashlar: THREE.CanvasTexture;
  ashlarBump: THREE.CanvasTexture;
  marbleFloor: THREE.CanvasTexture;
  marbleBump: THREE.CanvasTexture;
  tombStone: THREE.CanvasTexture;
  behistunRelief: THREE.CanvasTexture;
  faravaharRelief: THREE.CanvasTexture;
  lionBullRelief: THREE.CanvasTexture;
  immortalFrieze: THREE.CanvasTexture;
  medianGuardRelief: THREE.CanvasTexture;
  persianFlag: THREE.CanvasTexture;
  usurperBanner: THREE.CanvasTexture;
  shieldFace: THREE.CanvasTexture;
  glow: THREE.CanvasTexture;
  smokePuff: THREE.CanvasTexture;
  bloodDecal: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  cuneiformDataUrl: string;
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

function drawNoise(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
  count: number,
  colorFn: () => string,
  alpha: number,
  minSize = 2,
  maxSize = 12,
): void {
  g.save();
  g.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    g.fillStyle = colorFn();
    g.fillRect(Math.random() * w, Math.random() * h, rnd(minSize, maxSize), rnd(minSize, maxSize));
  }
  g.restore();
}

function drawRosetteBorder(g: CanvasRenderingContext2D, w: number, h: number, bandH = 38): void {
  g.save();
  g.fillStyle = '#473d31';
  g.fillRect(0, 0, w, bandH);
  g.fillRect(0, h - bandH, w, bandH);
  g.fillStyle = '#b9934d';
  g.fillRect(0, bandH - 4, w, 4);
  g.fillRect(0, h - bandH, w, 4);
  const r = bandH * 0.3;
  for (const cy of [bandH / 2, h - bandH / 2]) {
    for (let cx = bandH / 2; cx < w; cx += bandH) {
      g.fillStyle = '#d5c199';
      for (let p = 0; p < 12; p++) {
        const a = (p / 12) * TAU;
        g.beginPath();
        g.ellipse(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.4, r * 0.14, a, 0, TAU);
        g.fill();
      }
      g.fillStyle = '#cfa24e';
      g.beginPath();
      g.arc(cx, cy, r * 0.3, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

function drawCuneiform(g: CanvasRenderingContext2D, w: number, h: number, color: string): void {
  g.save();
  g.fillStyle = color;
  for (let x = 6; x < w - 12; x += 14) {
    for (let k = 0; k < 2; k++) {
      const px = x + rnd(0, 7);
      const py = 5 + rnd(0, h - 14);
      g.beginPath();
      if (k === 0) {
        g.moveTo(px, py);
        g.lineTo(px + 8, py + 2);
        g.lineTo(px, py + 4);
      } else {
        g.moveTo(px, py);
        g.lineTo(px + 3.5, py);
        g.lineTo(px + 1.75, py + 8);
      }
      g.closePath();
      g.fill();
    }
  }
  g.restore();
}

export function createSikayauvatisTextures(maxAniso: number): SikayauvatisTextures {
  const created: THREE.CanvasTexture[] = [];
  const reg = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Zagros mountain limestone cliff & gravel
  const rock = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#53493f';
        g.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 22) {
          g.fillStyle = y % 44 === 0 ? 'rgba(34,29,24,0.34)' : 'rgba(135,121,103,0.18)';
          g.beginPath();
          g.moveTo(0, y);
          for (let x = 0; x <= w; x += 32) {
            g.lineTo(x, y + Math.sin(x * 0.03 + y * 0.1) * 7);
          }
          g.lineTo(w, y + 14);
          g.lineTo(0, y + 14);
          g.closePath();
          g.fill();
        }
        drawNoise(g, w, h, 2600, () => `hsl(30, 12%, ${22 + Math.random() * 24}%)`, 0.32, 2, 12);
      },
      { maxAniso },
    ),
  );

  const rockBump = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#808080';
        g.fillRect(0, 0, w, h);
        drawNoise(g, w, h, 2000, () => `hsl(0, 0%, ${25 + Math.random() * 48}%)`, 0.42, 2, 10);
      },
      { isColor: false, maxAniso },
    ),
  );

  // 2. Sikayauvatis Fortress Dressed Limestone Ashlar
  const ashlar = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#6f6454';
        g.fillRect(0, 0, w, h);
        for (let y = 0, r = 0; y < h; y += 48, r++) {
          const off = (r % 2) * 48;
          for (let x = -off; x < w; x += 96) {
            g.fillStyle = `hsl(35, ${14 + Math.random() * 8}%, ${36 + Math.random() * 12}%)`;
            g.fillRect(x + 2, y + 2, 92, 44);
            g.strokeStyle = 'rgba(24,18,12,0.55)';
            g.lineWidth = 2;
            g.strokeRect(x + 1, y + 1, 94, 46);
            g.fillStyle = 'rgba(230,215,190,0.08)';
            g.fillRect(x + 3, y + 3, 90, 3);
          }
        }
        drawNoise(g, w, h, 1400, () => 'rgba(20,16,12,0.16)', 0.3, 2, 10);
      },
      { maxAniso },
    ),
  );

  const ashlarBump = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#989898';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#1d1d1d';
        g.lineWidth = 2.5;
        for (let y = 0, r = 0; y < h; y += 24, r++) {
          const off = (r % 2) * 24;
          for (let x = -off; x < w; x += 48) {
            g.strokeRect(x, y, 48, 24);
          }
        }
      },
      { isColor: false, maxAniso },
    ),
  );

  // 3. Citadel Courtyard & Hypostyle Hall Carved Flagstones
  const marbleFloor = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#5b534a';
        g.fillRect(0, 0, w, h);
        for (let y = 0, r = 0; y < h; y += 64, r++) {
          const off = (r % 2) * 32;
          for (let x = -off; x < w; x += 64) {
            g.fillStyle = `hsl(32, 12%, ${31 + Math.random() * 10}%)`;
            g.fillRect(x + 2, y + 2, 60, 60);
            g.strokeStyle = 'rgba(18,14,10,0.48)';
            g.lineWidth = 2;
            g.strokeRect(x + 1, y + 1, 62, 62);
          }
        }
        drawNoise(g, w, h, 1400, () => 'rgba(255,240,210,0.06)', 0.35, 2, 12);
      },
      { maxAniso },
    ),
  );

  const marbleBump = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#929292';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#202020';
        g.lineWidth = 2;
        for (let y = 0, r = 0; y < h; y += 32, r++) {
          const off = (r % 2) * 16;
          for (let x = -off; x < w; x += 32) {
            g.strokeRect(x, y, 32, 32);
          }
        }
      },
      { isColor: false, maxAniso },
    ),
  );

  // 4. Tomb of Cyrus Warm Weathered Pasargadae Limestone (inspired by user's Tomb of Cyrus references)
  const tombStone = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        const bg = g.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#c8ae82');
        bg.addColorStop(0.5, '#b6976a');
        bg.addColorStop(1, '#9a7d54');
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        for (let y = 0, r = 0; y < h; y += 64, r++) {
          const off = (r % 2) * 64;
          for (let x = -off; x < w; x += 128) {
            g.fillStyle = `hsl(36, ${26 + Math.random() * 10}%, ${54 + Math.random() * 11}%)`;
            g.fillRect(x + 2, y + 2, 124, 60);
            g.strokeStyle = 'rgba(62,44,24,0.45)';
            g.lineWidth = 2;
            g.strokeRect(x + 1, y + 1, 126, 62);
          }
        }
        drawNoise(g, w, h, 2000, () => `hsl(32, 24%, ${32 + Math.random() * 28}%)`, 0.22, 2, 10);
      },
      { maxAniso },
    ),
  );

  // 5. Color-Graded Behistun Inscription & Relief (user's image_6dc5ddaa.png, warmed & balanced for sunlit cliff!)
  const behCanvas = document.createElement('canvas');
  behCanvas.width = 1024;
  behCanvas.height = 512;
  const bgCtx = behCanvas.getContext('2d')!;
  bgCtx.fillStyle = '#9c8a6e';
  bgCtx.fillRect(0, 0, 1024, 512);
  const behistunRelief = reg(new THREE.CanvasTexture(behCanvas));
  behistunRelief.colorSpace = THREE.SRGBColorSpace;
  behistunRelief.wrapS = THREE.ClampToEdgeWrapping;
  behistunRelief.wrapT = THREE.ClampToEdgeWrapping;
  behistunRelief.anisotropy = maxAniso;

  const behImg = new Image();
  behImg.onload = () => {
    bgCtx.save();
    // Subtle warm sunlit contrast & balance tuning so the carved limestone blends into Mount Behistun
    bgCtx.filter = 'contrast(1.12) saturate(1.08) brightness(1.03)';
    bgCtx.drawImage(behImg, 0, 0, 1024, 512);
    bgCtx.filter = 'none';
    // Soft warm amber-limestone rock blend along outer border so it sits organically inside the cliff
    const edge = bgCtx.createRadialGradient(512, 256, 260, 512, 256, 560);
    edge.addColorStop(0, 'rgba(255, 224, 170, 0.04)');
    edge.addColorStop(0.8, 'rgba(130, 108, 82, 0.16)');
    edge.addColorStop(1, 'rgba(72, 60, 46, 0.55)');
    bgCtx.fillStyle = edge;
    bgCtx.fillRect(0, 0, 1024, 512);
    bgCtx.restore();
    behistunRelief.needsUpdate = true;
  };
  behImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_6dc5ddaa.png`;

  // 6. Carved Faravahar Stone Relief (from user's image_e143636e.png)
  const farCanvas = document.createElement('canvas');
  farCanvas.width = 512;
  farCanvas.height = 512;
  const farCtx = farCanvas.getContext('2d')!;
  farCtx.fillStyle = '#9b896f';
  farCtx.fillRect(0, 0, 512, 512);
  const faravaharRelief = reg(new THREE.CanvasTexture(farCanvas));
  faravaharRelief.colorSpace = THREE.SRGBColorSpace;
  faravaharRelief.wrapS = THREE.ClampToEdgeWrapping;
  faravaharRelief.wrapT = THREE.ClampToEdgeWrapping;
  faravaharRelief.anisotropy = maxAniso;

  const farImg = new Image();
  farImg.onload = () => {
    farCtx.save();
    farCtx.filter = 'contrast(1.08) brightness(0.96)';
    farCtx.drawImage(farImg, 0, 0, 512, 512);
    farCtx.filter = 'none';
    farCtx.strokeStyle = '#c89e4b';
    farCtx.lineWidth = 10;
    farCtx.strokeRect(8, 8, 496, 496);
    farCtx.restore();
    faravaharRelief.needsUpdate = true;
  };
  farImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_e143636e.png`;

  // 7. Persepolis Lion & Bull Relief (from user's image_ae26d064.png)
  const lbCanvas = document.createElement('canvas');
  lbCanvas.width = 1024;
  lbCanvas.height = 512;
  const lbCtx = lbCanvas.getContext('2d')!;
  lbCtx.fillStyle = '#8b7a60';
  lbCtx.fillRect(0, 0, 1024, 512);
  const lionBullRelief = reg(new THREE.CanvasTexture(lbCanvas));
  lionBullRelief.colorSpace = THREE.SRGBColorSpace;
  lionBullRelief.wrapS = THREE.ClampToEdgeWrapping;
  lionBullRelief.wrapT = THREE.ClampToEdgeWrapping;
  lionBullRelief.anisotropy = maxAniso;

  const lbImg = new Image();
  lbImg.onload = () => {
    lbCtx.save();
    lbCtx.filter = 'contrast(1.06) brightness(0.95)';
    lbCtx.drawImage(lbImg, 0, 38, 1024, 436);
    lbCtx.filter = 'none';
    drawRosetteBorder(lbCtx, 1024, 512, 38);
    lbCtx.restore();
    lionBullRelief.needsUpdate = true;
  };
  lbImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_ae26d064.png`;

  // 8. Susa Immortals Glazed Brick Frieze (from user's image_a5899449.png)
  const immCanvas = document.createElement('canvas');
  immCanvas.width = 1024;
  immCanvas.height = 512;
  const immCtx = immCanvas.getContext('2d')!;
  immCtx.fillStyle = '#3d7474';
  immCtx.fillRect(0, 0, 1024, 512);
  const immortalFrieze = reg(new THREE.CanvasTexture(immCanvas));
  immortalFrieze.colorSpace = THREE.SRGBColorSpace;
  immortalFrieze.wrapS = THREE.RepeatWrapping;
  immortalFrieze.wrapT = THREE.ClampToEdgeWrapping;
  immortalFrieze.anisotropy = maxAniso;

  const immImg = new Image();
  immImg.onload = () => {
    immCtx.save();
    immCtx.drawImage(immImg, 0, 28, 1024, 456);
    drawRosetteBorder(immCtx, 1024, 512, 30);
    immCtx.restore();
    immortalFrieze.needsUpdate = true;
  };
  immImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_a5899449.png`;

  // 9. Median & Persian Guards Relief (from user's image_1f27f08a.png)
  const mgCanvas = document.createElement('canvas');
  mgCanvas.width = 1024;
  mgCanvas.height = 512;
  const mgCtx = mgCanvas.getContext('2d')!;
  mgCtx.fillStyle = '#7e7568';
  mgCtx.fillRect(0, 0, 1024, 512);
  const medianGuardRelief = reg(new THREE.CanvasTexture(mgCanvas));
  medianGuardRelief.colorSpace = THREE.SRGBColorSpace;
  medianGuardRelief.wrapS = THREE.RepeatWrapping;
  medianGuardRelief.wrapT = THREE.ClampToEdgeWrapping;
  medianGuardRelief.anisotropy = maxAniso;

  const mgImg = new Image();
  mgImg.onload = () => {
    mgCtx.save();
    mgCtx.filter = 'contrast(1.06) brightness(0.92)';
    mgCtx.drawImage(mgImg, 0, 32, 1024, 448);
    mgCtx.filter = 'none';
    drawRosetteBorder(mgCtx, 1024, 512, 34);
    mgCtx.restore();
    medianGuardRelief.needsUpdate = true;
  };
  mgImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_1f27f08a.png`;

  // 10. Authentic Achaemenid Derafsh Shahbaz Flag (user's image_4a28b0f8.png)
  const flagCanvas = document.createElement('canvas');
  flagCanvas.width = 1024;
  flagCanvas.height = 1024;
  const fgCtx = flagCanvas.getContext('2d')!;
  fgCtx.fillStyle = '#9c0f14';
  fgCtx.fillRect(0, 0, 1024, 1024);
  const persianFlag = reg(new THREE.CanvasTexture(flagCanvas));
  persianFlag.colorSpace = THREE.SRGBColorSpace;
  persianFlag.wrapS = THREE.ClampToEdgeWrapping;
  persianFlag.wrapT = THREE.ClampToEdgeWrapping;
  persianFlag.anisotropy = maxAniso;

  const flagImg = new Image();
  flagImg.onload = () => {
    fgCtx.clearRect(0, 0, 1024, 1024);
    fgCtx.drawImage(flagImg, 0, 0, 1024, 1024);
    drawNoise(fgCtx, 1024, 1024, 800, () => 'rgba(0,0,0,0.08)', 0.25, 1, 4);
    persianFlag.needsUpdate = true;
  };
  flagImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_4a28b0f8.png`;

  // 11. Gaumata Usurper Dark Obsidian & Deep Violet Banner
  const usurperBanner = reg(
    makeCanvasTex(
      512,
      1024,
      (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#1c0f2b');
        gr.addColorStop(0.5, '#34174c');
        gr.addColorStop(1, '#140920');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        drawNoise(g, w, h, 900, () => 'rgba(0,0,0,0.22)', 0.4, 1, 5);
        // Dark smoked-bronze border
        g.strokeStyle = '#9c7838';
        g.lineWidth = 14;
        g.strokeRect(18, 18, w - 36, h - 36);
        g.strokeStyle = '#5e2c82';
        g.lineWidth = 6;
        g.strokeRect(36, 36, w - 72, h - 72);
        // Stylised eclipsed fire-altar sigil
        const cx = w / 2;
        const cy = h * 0.44;
        g.fillStyle = '#c89b44';
        g.beginPath();
        g.arc(cx, cy, 86, 0, TAU);
        g.fill();
        g.fillStyle = '#1b0e29';
        g.beginPath();
        g.arc(cx + 22, cy - 12, 74, 0, TAU);
        g.fill();
        // Three flame tongues below
        g.fillStyle = '#d97724';
        for (const ox of [-48, 0, 48]) {
          g.beginPath();
          g.moveTo(cx + ox, cy + 120);
          g.quadraticCurveTo(cx + ox - 28, cy + 190, cx + ox, cy + 250);
          g.quadraticCurveTo(cx + ox + 28, cy + 190, cx + ox, cy + 120);
          g.fill();
        }
      },
      { repeat: false, maxAniso },
    ),
  );

  // 12. Ornate Achaemenid Shield Face (inspired by user's image_91535261.png: dark obsidian steel & embossed golden winged beasts)
  const shieldFace = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        const bg = g.createRadialGradient(w / 2, h / 2, 24, w / 2, h / 2, w * 0.52);
        bg.addColorStop(0, '#2a2b34');
        bg.addColorStop(0.7, '#191a22');
        bg.addColorStop(1, '#0f1016');
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        // Gold perimeter border & studs
        g.strokeStyle = '#d8aa45';
        g.lineWidth = 18;
        g.beginPath();
        g.ellipse(w / 2, h / 2, w * 0.44, h * 0.46, 0, 0, TAU);
        g.stroke();
        // Embossed golden rosette arcs (top & bottom winged motifs)
        g.strokeStyle = '#e5bc5b';
        g.lineWidth = 5;
        for (const cy of [h * 0.26, h * 0.74]) {
          for (const s of [-1, 1]) {
            g.beginPath();
            g.moveTo(w / 2, cy);
            g.bezierCurveTo(w / 2 + s * 60, cy - 42, w / 2 + s * 130, cy - 26, w / 2 + s * 155, cy + 12);
            g.stroke();
            g.beginPath();
            g.moveTo(w / 2, cy + 14);
            g.bezierCurveTo(w / 2 + s * 55, cy - 18, w / 2 + s * 115, cy - 8, w / 2 + s * 138, cy + 26);
            g.stroke();
          }
        }
        // Central boss ring
        g.fillStyle = '#e2b54d';
        g.beginPath();
        g.arc(w / 2, h / 2, 54, 0, TAU);
        g.fill();
        g.fillStyle = '#24252e';
        g.beginPath();
        g.arc(w / 2, h / 2, 34, 0, TAU);
        g.fill();
      },
      { repeat: false, maxAniso },
    ),
  );

  // 13. Torch / Fireball Radial Glow
  const glow = reg(
    makeCanvasTex(
      128,
      128,
      (g, w, h) => {
        const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        r.addColorStop(0, 'rgba(255, 232, 162, 1)');
        r.addColorStop(0.28, 'rgba(255, 148, 42, 0.58)');
        r.addColorStop(0.65, 'rgba(255, 84, 18, 0.16)');
        r.addColorStop(1, 'rgba(255, 60, 10, 0)');
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      },
      { repeat: false, maxAniso: 1 },
    ),
  );

  // 14. Soft Billowing Smoke Cloud Sprite (for doused torches & Gaumata's Smoke Vanish!)
  const smokePuff = reg(
    makeCanvasTex(
      128,
      128,
      (g, w, h) => {
        const r = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w * 0.48);
        r.addColorStop(0, 'rgba(130, 118, 142, 0.85)');
        r.addColorStop(0.45, 'rgba(68, 56, 82, 0.52)');
        r.addColorStop(1, 'rgba(24, 18, 32, 0)');
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      },
      { repeat: false, maxAniso: 1 },
    ),
  );

  // 15. Crimson battle blood splatter pool & splash droplets (stamped flat on floor when foes fall)
  const bloodDecal = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;

        // Irregular organic central arterial blood pool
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

  // 16. Contact shadow
  const contactShadow = reg(
    makeCanvasTex(
      128,
      128,
      (g, w, h) => {
        const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
        r.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
        r.addColorStop(0.6, 'rgba(0, 0, 0, 0.24)');
        r.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = r;
        g.fillRect(0, 0, w, h);
      },
      { repeat: false, maxAniso: 1 },
    ),
  );

  const cuCanvas = document.createElement('canvas');
  cuCanvas.width = 480;
  cuCanvas.height = 24;
  drawCuneiform(cuCanvas.getContext('2d')!, 480, 24, '#e8c76a');
  const cuneiformDataUrl = cuCanvas.toDataURL();

  return {
    rock,
    rockBump,
    ashlar,
    ashlarBump,
    marbleFloor,
    marbleBump,
    tombStone,
    behistunRelief,
    faravaharRelief,
    lionBullRelief,
    immortalFrieze,
    medianGuardRelief,
    persianFlag,
    usurperBanner,
    shieldFace,
    glow,
    smokePuff,
    bloodDecal,
    contactShadow,
    cuneiformDataUrl,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
