import * as THREE from 'three';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export interface IndusTextures {
  earth: THREE.CanvasTexture;
  earthBump: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  sandstone: THREE.CanvasTexture;
  sandstoneBump: THREE.CanvasTexture;
  templeRelief: THREE.CanvasTexture;
  riverWater: THREE.CanvasTexture;
  elephantHide: THREE.CanvasTexture;
  elephantBump: THREE.CanvasTexture;
  caparison: THREE.CanvasTexture;
  wickerShield: THREE.CanvasTexture;
  bamboo: THREE.CanvasTexture;
  flag: THREE.Texture;
  apadanaGold: THREE.Texture;
  glow: THREE.CanvasTexture;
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

export function cloneIndusRepeat(t: THREE.CanvasTexture, rx: number, ry: number): THREE.CanvasTexture {
  const c = t.clone();
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
}

export function createIndusTextures(maxAniso = 4): IndusTextures {
  const disposables: THREE.Texture[] = [];
  const reg = <T extends THREE.Texture>(t: T): T => {
    disposables.push(t);
    return t;
  };

  // 1. Warm Gandhara / Indus Valley Ochre Battlefield Earth
  const earth = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#9c784d';
        g.fillRect(0, 0, w, h);
        // Subtle alluvial silt streaks & trampled track patches
        for (let i = 0; i < 650; i++) {
          g.fillStyle = i % 3 === 0 ? 'rgba(122,88,50,0.22)' : i % 3 === 1 ? 'rgba(176,142,92,0.18)' : 'rgba(84,96,52,0.14)';
          g.fillRect(Math.random() * w, Math.random() * h, rnd(6, 38), rnd(4, 24));
        }
        for (let i = 0; i < 1600; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(62,44,24,0.28)' : 'rgba(218,188,136,0.24)';
          g.fillRect(Math.random() * w, Math.random() * h, rnd(1.5, 4.5), rnd(1.5, 4.5));
        }
      },
      { maxAniso },
    ),
  );

  const earthBump = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#808080';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1400; i++) {
          const v = Math.floor(rnd(90, 175));
          g.fillStyle = `rgb(${v},${v},${v})`;
          g.fillRect(Math.random() * w, Math.random() * h, rnd(2, 9), rnd(2, 9));
        }
      },
      { isColor: false, maxAniso },
    ),
  );

  // 2. Lush Indus Riverbank & Jungle Grass
  const grass = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#486030';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 1200; i++) {
          g.fillStyle = i % 3 === 0 ? 'rgba(92,122,48,0.34)' : i % 3 === 1 ? 'rgba(52,78,30,0.36)' : 'rgba(136,120,62,0.24)';
          g.fillRect(Math.random() * w, Math.random() * h, rnd(3, 18), rnd(3, 14));
        }
      },
      { maxAniso },
    ),
  );

  // 3. Carved Indian Red-Ochre Sandstone Blocks (Hindush Fortress & Temple)
  const sandstone = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#a86442';
        g.fillRect(0, 0, w, h);
        const bw = 64;
        const bh = 32;
        for (let y = 0, row = 0; y < h; y += bh, row++) {
          const off = (row % 2) * (bw * 0.5);
          for (let x = -off; x < w; x += bw) {
            const hue = 18 + rnd(-4, 6);
            const sat = 42 + rnd(-6, 10);
            const lit = 44 + rnd(-7, 8);
            g.fillStyle = `hsl(${hue}, ${sat}%, ${lit}%)`;
            g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
            g.fillStyle = 'rgba(255,214,166,0.12)';
            g.fillRect(x + 2, y + 2, bw - 4, 3);
            g.fillStyle = 'rgba(42,18,10,0.22)';
            g.fillRect(x + 2, y + bh - 4, bw - 4, 2);
          }
        }
        // Subtle sandstone grain
        for (let i = 0; i < 900; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(58,28,16,0.16)' : 'rgba(235,192,140,0.14)';
          g.fillRect(Math.random() * w, Math.random() * h, rnd(1, 5), rnd(1, 4));
        }
      },
      { maxAniso },
    ),
  );

  const sandstoneBump = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#404040';
        g.fillRect(0, 0, w, h);
        const bw = 32;
        const bh = 16;
        for (let y = 0, row = 0; y < h; y += bh, row++) {
          const off = (row % 2) * (bw * 0.5);
          for (let x = -off; x < w; x += bw) {
            const v = Math.floor(rnd(145, 200));
            g.fillStyle = `rgb(${v},${v},${v})`;
            g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
          }
        }
      },
      { isColor: false, maxAniso },
    ),
  );

  // 4. Ornate Carved Indian Temple Lotus & Chakra Frieze
  const templeRelief = reg(
    makeCanvasTex(
      512,
      256,
      (g, w, h) => {
        g.fillStyle = '#9e5838';
        g.fillRect(0, 0, w, h);
        // Top & bottom carved cornices
        g.fillStyle = '#c88456';
        g.fillRect(0, 0, w, 24);
        g.fillRect(0, h - 24, w, 24);
        g.fillStyle = '#68341c';
        g.fillRect(0, 24, w, 6);
        g.fillRect(0, h - 30, w, 6);
        // Repeating carved Indian lotus medallions
        for (let cx = 64; cx < w; cx += 128) {
          g.save();
          g.translate(cx, h / 2);
          g.strokeStyle = '#5c2a15';
          g.fillStyle = '#d4945e';
          g.lineWidth = 3;
          g.beginPath();
          g.arc(0, 0, 56, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          for (let p = 0; p < 12; p++) {
            g.save();
            g.rotate((p * Math.PI * 2) / 12);
            g.fillStyle = p % 2 === 0 ? '#e3aa70' : '#b87244';
            g.beginPath();
            g.ellipse(0, -32, 9, 20, 0, 0, Math.PI * 2);
            g.fill();
            g.stroke();
            g.restore();
          }
          g.fillStyle = '#f0c47e';
          g.beginPath();
          g.arc(0, 0, 14, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
      },
      { maxAniso },
    ),
  );

  // 5. Shimmering Indus River Water
  const riverWater = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, '#1e5862');
        grad.addColorStop(0.35, '#29727b');
        grad.addColorStop(0.65, '#256c78');
        grad.addColorStop(1, '#1a4f5a');
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          const y = Math.random() * h;
          const x = Math.random() * w;
          g.fillStyle = i % 3 === 0 ? 'rgba(182,232,230,0.22)' : 'rgba(16,46,56,0.26)';
          g.fillRect(x, y, rnd(2, 6), rnd(18, 65));
        }
      },
      { maxAniso },
    ),
  );

  // 6. Wrinkled Charcoal-Slate War Elephant Hide
  const elephantHide = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#5c5e61';
        g.fillRect(0, 0, w, h);
        for (let i = 0; i < 700; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(42,43,46,0.28)' : 'rgba(116,118,120,0.22)';
          g.fillRect(Math.random() * w, Math.random() * h, rnd(8, 36), rnd(4, 18));
        }
        // Horizontal and diagonal leathery skin folds
        g.strokeStyle = 'rgba(32,33,36,0.34)';
        for (let y = 0; y < h; y += 11) {
          g.lineWidth = rnd(1, 2.6);
          g.beginPath();
          g.moveTo(0, y);
          for (let x = 0; x <= w; x += 32) {
            g.lineTo(x, y + Math.sin(x * 0.04 + y) * 3.5);
          }
          g.stroke();
        }
      },
      { maxAniso },
    ),
  );

  const elephantBump = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#888888';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = '#383838';
        for (let y = 0; y < h; y += 7) {
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(0, y);
          for (let x = 0; x <= w; x += 18) {
            g.lineTo(x, y + Math.sin(x * 0.07 + y) * 2.5);
          }
          g.stroke();
        }
      },
      { isColor: false, maxAniso },
    ),
  );

  // 7. Crimson & Saffron-Gold Indian Elephant Battle Caparison
  const caparison = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        g.fillStyle = '#8f1b1b';
        g.fillRect(0, 0, w, h);
        // Gold brocade diamond lattice
        g.strokeStyle = '#e5b84b';
        g.lineWidth = 3;
        const step = 48;
        for (let y = -step; y < h + step; y += step) {
          for (let x = -step; x < w + step; x += step) {
            g.beginPath();
            g.moveTo(x, y + step / 2);
            g.lineTo(x + step / 2, y);
            g.lineTo(x + step, y + step / 2);
            g.lineTo(x + step / 2, y + step);
            g.closePath();
            g.stroke();
            g.fillStyle = '#f5d273';
            g.beginPath();
            g.arc(x + step / 2, y + step / 2, 5, 0, Math.PI * 2);
            g.fill();
          }
        }
        // Rich saffron-gold borders
        g.fillStyle = '#e8b339';
        g.fillRect(0, 0, w, 28);
        g.fillRect(0, h - 38, w, 38);
        g.fillStyle = '#204569';
        g.fillRect(0, 28, w, 12);
        g.fillRect(0, h - 50, w, 12);
      },
      { maxAniso },
    ),
  );

  // 8. Ancient Indian Tall Wicker Tower Shield with Painted Lotus (inspired by reference image_e2bad167.png)
  const wickerShield = reg(
    makeCanvasTex(
      256,
      512,
      (g, w, h) => {
        g.fillStyle = '#c49664';
        g.fillRect(0, 0, w, h);
        // Woven rawhide/wicker ribs
        for (let y = 0; y < h; y += 8) {
          g.fillStyle = y % 16 === 0 ? 'rgba(92,62,32,0.16)' : 'rgba(235,204,158,0.14)';
          g.fillRect(0, y, w, 4);
        }
        // Border rim
        g.strokeStyle = '#734a22';
        g.lineWidth = 14;
        g.strokeRect(7, 7, w - 14, h - 14);
        // Twin white horizontal war stripes
        g.fillStyle = '#f2e8d4';
        g.fillRect(18, 250, w - 36, 16);
        g.fillRect(18, 294, w - 36, 16);
        // Ornate painted Indian lotus rosette in upper half
        g.save();
        g.translate(w / 2, 138);
        g.strokeStyle = '#6e3f1a';
        g.lineWidth = 3;
        for (let i = 0; i < 10; i++) {
          g.save();
          g.rotate((i * Math.PI * 2) / 10);
          g.fillStyle = i % 2 === 0 ? '#a85f2c' : '#d6a468';
          g.beginPath();
          g.ellipse(0, -42, 12, 26, 0, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.restore();
        }
        g.fillStyle = '#8b3e1b';
        g.beginPath();
        g.arc(0, 0, 20, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#f5d68a';
        g.beginPath();
        g.arc(0, 0, 9, 0, Math.PI * 2);
        g.fill();
        g.restore();
        // Lower small sun-dot
        g.fillStyle = '#f2e8d4';
        g.beginPath();
        g.arc(w / 2, 355, 11, 0, Math.PI * 2);
        g.fill();
      },
      { repeat: false, maxAniso },
    ),
  );

  // 9. Knotted Bamboo Stalks
  const bamboo = reg(
    makeCanvasTex(
      256,
      256,
      (g, w, h) => {
        g.fillStyle = '#9b8d4c';
        g.fillRect(0, 0, w, h);
        for (let x = 0; x < w; x += 24) {
          const grad = g.createLinearGradient(x, 0, x + 24, 0);
          grad.addColorStop(0, '#6a5f2d');
          grad.addColorStop(0.45, '#b8aa62');
          grad.addColorStop(1, '#5d5326');
          g.fillStyle = grad;
          g.fillRect(x, 0, 22, h);
        }
        // Horizontal bamboo nodes
        g.fillStyle = '#4a401b';
        for (let y = 32; y < h; y += 64) {
          g.fillRect(0, y, w, 5);
        }
      },
      { maxAniso },
    ),
  );

  // 10. Authentic Derafsh Shahbaz Square Imperial Standard (image_4a28b0f8.png)
  const flagLoader = new THREE.TextureLoader();
  const flag = reg(flagLoader.load(`${import.meta.env.BASE_URL}assets/aistudio/image_4a28b0f8.png`));
  flag.colorSpace = THREE.SRGBColorSpace;
  flag.anisotropy = maxAniso;

  // 11. Authentic Apadana Gold Foundation Tablet of Darius I (DPh) — crisp hammered gold cuneiform plaque
  // Automatically upgrades to image_8997073f.png if present, with full high-detail procedural gold DPh plaque built-in
  const apadanaGold = reg(
    makeCanvasTex(
      512,
      512,
      (g, w, h) => {
        const grad = g.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#c8962c');
        grad.addColorStop(0.28, '#f5d268');
        grad.addColorStop(0.54, '#dfab3b');
        grad.addColorStop(0.78, '#fae084');
        grad.addColorStop(1, '#b68222');
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);

        // Hammered gold micro-texture
        for (let i = 0; i < 1400; i++) {
          g.fillStyle = i % 2 === 0 ? 'rgba(255,248,205,0.12)' : 'rgba(115,72,14,0.12)';
          g.fillRect(Math.random() * w, Math.random() * h, rnd(2, 10), rnd(1, 5));
        }

        // Outer beveled gold plaque frame
        g.strokeStyle = '#7c5112';
        g.lineWidth = 10;
        g.strokeRect(14, 14, w - 28, h - 28);
        g.strokeStyle = 'rgba(255,246,196,0.55)';
        g.lineWidth = 3;
        g.strokeRect(22, 22, w - 44, h - 44);

        // 10 crisp carved Old Persian / Elamite / Babylonian cuneiform registers (DPh layout)
        const marginX = 42;
        const marginTop = 44;
        const rowH = 42;
        for (let row = 0; row < 10; row++) {
          const y = marginTop + row * rowH;
          g.fillStyle = 'rgba(98, 60, 10, 0.36)';
          g.fillRect(marginX, y + rowH - 8, w - marginX * 2, 2);

          for (let x = marginX + 4; x < w - marginX - 16; x += 22) {
            const wedges = 2 + ((x + row * 7) % 3);
            for (let k = 0; k < wedges; k++) {
              const px = x + k * 6.5;
              const py = y + 6 + ((k * 5 + row * 3) % 14);
              const kind = (row + x + k) % 3;
              // Recessed dark-gold shadow
              g.fillStyle = '#5e3809';
              g.beginPath();
              if (kind === 0) {
                g.moveTo(px, py);
                g.lineTo(px + 12, py + 2.4);
                g.lineTo(px, py + 4.8);
              } else if (kind === 1) {
                g.moveTo(px, py);
                g.lineTo(px + 4.8, py);
                g.lineTo(px + 2.4, py + 12);
              } else {
                g.moveTo(px, py);
                g.lineTo(px + 9, py + 5);
                g.lineTo(px + 5, py + 9);
              }
              g.closePath();
              g.fill();
              // Bright metallic edge catchlight
              g.fillStyle = 'rgba(255,248,200,0.42)';
              g.fillRect(px, py - 1, 4, 1);
            }
          }
        }
      },
      { repeat: false, maxAniso },
    ),
  );
  const apadanaImg = new Image();
  apadanaImg.onload = () => {
    const c = apadanaGold.image as HTMLCanvasElement;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.drawImage(apadanaImg, 0, 0, c.width, c.height);
      apadanaGold.needsUpdate = true;
    }
  };
  apadanaImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_8997073f.png`;

  // 12. Radial Warm Flame / Ember Glow
  const glow = reg(
    makeCanvasTex(
      128,
      128,
      (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(255,244,200,1)');
        gr.addColorStop(0.32, 'rgba(255,168,54,0.72)');
        gr.addColorStop(0.7, 'rgba(220,76,18,0.22)');
        gr.addColorStop(1, 'rgba(220,60,12,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      },
      { repeat: false, maxAniso: 1 },
    ),
  );

  // 13. Soft Ground Contact Shadow
  const contactShadow = reg(
    makeCanvasTex(
      128,
      128,
      (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(12,8,4,0.68)');
        gr.addColorStop(0.65, 'rgba(12,8,4,0.28)');
        gr.addColorStop(1, 'rgba(12,8,4,0)');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      },
      { repeat: false, maxAniso: 1 },
    ),
  );

  // 14. Decorative Old Persian Cuneiform Banner Data URL
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 256;
  cCanvas.height = 24;
  const cg = cCanvas.getContext('2d')!;
  cg.fillStyle = '#e5bd5c';
  for (let x = 6; x < 248; x += 14) {
    cg.beginPath();
    cg.moveTo(x, 6);
    cg.lineTo(x + 8, 9);
    cg.lineTo(x, 12);
    cg.closePath();
    cg.fill();
    cg.beginPath();
    cg.moveTo(x + 9, 4);
    cg.lineTo(x + 12, 4);
    cg.lineTo(x + 10.5, 16);
    cg.closePath();
    cg.fill();
  }
  const cuneiformDataUrl = cCanvas.toDataURL('image/png');

  return {
    earth,
    earthBump,
    grass,
    sandstone,
    sandstoneBump,
    templeRelief,
    riverWater,
    elephantHide,
    elephantBump,
    caparison,
    wickerShield,
    bamboo,
    flag,
    apadanaGold,
    glow,
    contactShadow,
    cuneiformDataUrl,
    dispose: () => {
      disposables.forEach((t) => t.dispose());
    },
  };
}
