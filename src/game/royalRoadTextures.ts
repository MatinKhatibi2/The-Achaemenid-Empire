import * as THREE from 'three';

export interface RoyalRoadTextures {
  roadFlagstone: THREE.CanvasTexture;
  roadBump: THREE.CanvasTexture;
  adobe: THREE.CanvasTexture;
  adobeBump: THREE.CanvasTexture;
  sandGround: THREE.CanvasTexture;
  mountainRock: THREE.CanvasTexture;
  riverWater: THREE.CanvasTexture;
  persianBanner: THREE.CanvasTexture;
  daricCoin: THREE.CanvasTexture;
  cylinderSeal: THREE.CanvasTexture;
  bloodDecal: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  glow: THREE.CanvasTexture;
  cuneiformDataUrl: string;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function makeRepeatTex(
  canvas: HTMLCanvasElement,
  rx: number,
  ry: number,
  maxAniso: number,
  srgb = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createRoyalRoadTextures(maxAniso = 4): RoyalRoadTextures {
  const disposable: THREE.Texture[] = [];

  // 1. Royal Road Flagstone + Bump (inspired by ancient Achaemenid paved highway)
  const [roadC, rCtx] = makeCanvas(512, 512);
  const [roadBC, rbCtx] = makeCanvas(512, 512);
  const randRoad = seededRand(515);
  rCtx.fillStyle = '#927b5b';
  rCtx.fillRect(0, 0, 512, 512);
  rbCtx.fillStyle = '#303030';
  rbCtx.fillRect(0, 0, 512, 512);

  // Side curb bands
  rCtx.fillStyle = '#b49b76';
  rCtx.fillRect(0, 0, 42, 512);
  rCtx.fillRect(470, 0, 42, 512);
  rbCtx.fillStyle = '#d4d4d4';
  rbCtx.fillRect(0, 0, 42, 512);
  rbCtx.fillRect(470, 0, 42, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let row = 0; row < rows; row++) {
    const y = row * rowH;
    let x = 44;
    const stagger = (row % 2) * 32;
    x -= stagger;
    while (x < 468) {
      const w = 64 + Math.floor(randRoad() * 44);
      const sx = Math.max(44, x);
      const ex = Math.min(468, x + w - 4);
      if (ex - sx > 12) {
        const shade = Math.floor(randRoad() * 24 - 12);
        const cr = 186 + shade;
        const cg = 160 + shade;
        const cb = 122 + shade;
        rCtx.fillStyle = `rgb(${cr},${cg},${cb})`;
        rCtx.fillRect(sx + 2, y + 3, ex - sx - 4, rowH - 6);

        // Subtle sunlit top bevel & sandstone flecks
        rCtx.fillStyle = 'rgba(255,244,218,0.16)';
        rCtx.fillRect(sx + 2, y + 3, ex - sx - 4, 4);
        for (let k = 0; k < 14; k++) {
          rCtx.fillStyle = randRoad() > 0.5 ? 'rgba(90,68,42,0.15)' : 'rgba(250,235,200,0.14)';
          rCtx.fillRect(
            sx + 4 + randRoad() * (ex - sx - 8),
            y + 5 + randRoad() * (rowH - 10),
            3 + randRoad() * 4,
            2
          );
        }

        const bv = 175 + Math.floor(randRoad() * 45);
        rbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        rbCtx.fillRect(sx + 2, y + 3, ex - sx - 4, rowH - 6);
      }
      x += w;
    }
  }
  // Subtle chariot wheel wear tracks along the paved highway
  rCtx.fillStyle = 'rgba(122,98,68,0.22)';
  rCtx.fillRect(148, 0, 34, 512);
  rCtx.fillRect(330, 0, 34, 512);
  // Curb joints
  for (let i = 0; i < 8; i++) {
    rCtx.fillStyle = '#6c583f';
    rCtx.fillRect(0, i * 64, 42, 3);
    rCtx.fillRect(470, i * 64, 42, 3);
  }
  const roadFlagstone = makeRepeatTex(roadC, 1, 14, maxAniso, true);
  const roadBump = makeRepeatTex(roadBC, 1, 14, maxAniso, false);
  disposable.push(roadFlagstone, roadBump);

  // 2. Meybod Adobe Mudbrick Plaster + White Stucco Frieze (inspired by Meybod Chaparkhaneh)
  const [adobeC, aCtx] = makeCanvas(512, 512);
  const [adobeBC, abCtx] = makeCanvas(512, 512);
  const randAd = seededRand(812);
  const adGrad = aCtx.createLinearGradient(0, 0, 0, 512);
  adGrad.addColorStop(0, '#c6996b');
  adGrad.addColorStop(0.5, '#ba8c5e');
  adGrad.addColorStop(1, '#a97b4f');
  aCtx.fillStyle = adGrad;
  aCtx.fillRect(0, 0, 512, 512);
  abCtx.fillStyle = '#9c9c9c';
  abCtx.fillRect(0, 0, 512, 512);

  // Subtle mudbrick courses beneath kahgel (mud-straw plaster)
  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    aCtx.fillStyle = 'rgba(98,66,38,0.12)';
    aCtx.fillRect(0, y, 512, 2);
    abCtx.fillStyle = 'rgba(70,70,70,0.45)';
    abCtx.fillRect(0, y, 512, 2);
  }
  // Fine golden straw flecks (kahgel)
  for (let i = 0; i < 1600; i++) {
    const x = randAd() * 512;
    const y = randAd() * 512;
    const len = 3 + randAd() * 7;
    const ang = randAd() * Math.PI;
    aCtx.strokeStyle = randAd() > 0.35 ? 'rgba(232,199,138,0.34)' : 'rgba(110,74,40,0.22)';
    aCtx.lineWidth = 1;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    aCtx.stroke();

    const bv = 130 + Math.floor(randAd() * 50);
    abCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    abCtx.fillRect(x, y, 3, 2);
  }
  // Traditional white gypsum plaster arch-trim lines near top (seen in Meybod courtyard)
  aCtx.strokeStyle = 'rgba(244,235,216,0.72)';
  aCtx.lineWidth = 4;
  aCtx.beginPath();
  aCtx.moveTo(0, 44);
  aCtx.lineTo(512, 44);
  aCtx.moveTo(0, 62);
  aCtx.lineTo(512, 62);
  aCtx.stroke();
  for (let x = 32; x < 512; x += 64) {
    aCtx.strokeStyle = 'rgba(244,235,216,0.52)';
    aCtx.lineWidth = 2.5;
    aCtx.beginPath();
    aCtx.arc(x, 62, 16, 0, Math.PI, false);
    aCtx.stroke();
  }
  const adobe = makeRepeatTex(adobeC, 2, 1, maxAniso, true);
  const adobeBump = makeRepeatTex(adobeBC, 2, 1, maxAniso, false);
  disposable.push(adobe, adobeBump);

  // 3. Desert Sand & Elamite Steppe Ground
  const [sandC, sCtx] = makeCanvas(512, 512);
  const randSand = seededRand(301);
  sCtx.fillStyle = '#c89e68';
  sCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 14) {
    sCtx.strokeStyle = y % 28 === 0 ? 'rgba(235,204,152,0.28)' : 'rgba(148,108,62,0.22)';
    sCtx.lineWidth = 5;
    sCtx.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const wy = y + Math.sin(x * 0.025 + y * 0.1) * 4;
      if (x === 0) sCtx.moveTo(x, wy);
      else sCtx.lineTo(x, wy);
    }
    sCtx.stroke();
  }
  for (let i = 0; i < 1200; i++) {
    sCtx.fillStyle = randSand() > 0.5 ? 'rgba(130,92,50,0.25)' : 'rgba(246,224,180,0.25)';
    sCtx.fillRect(randSand() * 512, randSand() * 512, 3, 2);
  }
  const sandGround = makeRepeatTex(sandC, 22, 140, maxAniso, true);
  disposable.push(sandGround);

  // 4. Zagros Stratified Mountain Rock
  const [rockC, rkCtx] = makeCanvas(512, 512);
  const randRk = seededRand(904);
  rkCtx.fillStyle = '#6f5d4b';
  rkCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 22) {
    const shade = Math.floor(randRk() * 34 - 17);
    rkCtx.fillStyle = `rgb(${112 + shade},${94 + shade},${76 + shade})`;
    rkCtx.fillRect(0, y, 512, 20);
    rkCtx.fillStyle = 'rgba(38,30,22,0.35)';
    rkCtx.fillRect(0, y + 18, 512, 3);
  }
  for (let i = 0; i < 900; i++) {
    rkCtx.fillStyle = randRk() > 0.5 ? 'rgba(204,182,150,0.16)' : 'rgba(42,33,24,0.22)';
    rkCtx.fillRect(randRk() * 512, randRk() * 512, 8 + randRk() * 16, 4);
  }
  const mountainRock = makeRepeatTex(rockC, 4, 2, maxAniso, true);
  disposable.push(mountainRock);

  // 5. Euphrates & Tigris River Water
  const [watC, wCtx] = makeCanvas(512, 512);
  const wGrad = wCtx.createLinearGradient(0, 0, 512, 512);
  wGrad.addColorStop(0, '#194964');
  wGrad.addColorStop(0.5, '#22607d');
  wGrad.addColorStop(1, '#163f58');
  wCtx.fillStyle = wGrad;
  wCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    wCtx.strokeStyle = i % 2 === 0 ? 'rgba(178,225,244,0.22)' : 'rgba(10,32,48,0.24)';
    wCtx.lineWidth = 2;
    const x = (i * 53) % 512;
    const y = (i * 97) % 512;
    wCtx.beginPath();
    wCtx.moveTo(x, y);
    wCtx.quadraticCurveTo(x + 28, y - 5, x + 56, y);
    wCtx.stroke();
  }
  const riverWater = makeRepeatTex(watC, 6, 3, maxAniso, true);
  disposable.push(riverWater);

  // 6. Achaemenid Derafsh Shahbaz Standard (Crimson & Gold Royal Eagle Banner)
  const [banC, bCtx] = makeCanvas(512, 384);
  // Rich Achaemenid royal crimson cloth with subtle fabric weave
  const bGrad = bCtx.createLinearGradient(0, 0, 512, 384);
  bGrad.addColorStop(0, '#96171a');
  bGrad.addColorStop(0.5, '#b21f22');
  bGrad.addColorStop(1, '#7a1114');
  bCtx.fillStyle = bGrad;
  bCtx.fillRect(0, 0, 512, 384);

  // Decorative gold & lapis Achaemenid rosette border
  bCtx.strokeStyle = '#ebc45c';
  bCtx.lineWidth = 14;
  bCtx.strokeRect(18, 18, 476, 348);
  bCtx.strokeStyle = '#1b3d85';
  bCtx.lineWidth = 5;
  bCtx.strokeRect(30, 30, 452, 324);

  // Corner lotus/rosette studs
  const drawRosette = (cx: number, cy: number, r: number) => {
    bCtx.save();
    bCtx.translate(cx, cy);
    bCtx.fillStyle = '#f7d97a';
    for (let i = 0; i < 12; i++) {
      bCtx.rotate((Math.PI * 2) / 12);
      bCtx.beginPath();
      bCtx.ellipse(r * 0.55, 0, r * 0.45, r * 0.18, 0, 0, Math.PI * 2);
      bCtx.fill();
    }
    bCtx.fillStyle = '#9b181b';
    bCtx.beginPath();
    bCtx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    bCtx.fill();
    bCtx.restore();
  };
  drawRosette(56, 56, 16);
  drawRosette(456, 56, 16);
  drawRosette(56, 328, 16);
  drawRosette(456, 328, 16);

  // Golden Winged Shahbaz (Imperial Achaemenid Falcon Standard)
  bCtx.save();
  bCtx.translate(256, 198);
  // Subtle radiant halo behind falcon
  const halo = bCtx.createRadialGradient(0, -14, 12, 0, -14, 148);
  halo.addColorStop(0, 'rgba(255,222,126,0.36)');
  halo.addColorStop(1, 'rgba(255,222,126,0)');
  bCtx.fillStyle = halo;
  bCtx.beginPath();
  bCtx.arc(0, -14, 148, 0, Math.PI * 2);
  bCtx.fill();

  const goldGrad = bCtx.createLinearGradient(0, -110, 0, 110);
  goldGrad.addColorStop(0, '#fff0ad');
  goldGrad.addColorStop(0.5, '#e8bc4e');
  goldGrad.addColorStop(1, '#b88322');
  bCtx.fillStyle = goldGrad;
  bCtx.strokeStyle = '#5a3908';
  bCtx.lineWidth = 3;

  // Outstretched tiered wings
  for (const dir of [-1, 1]) {
    bCtx.save();
    bCtx.scale(dir, 1);
    bCtx.beginPath();
    bCtx.moveTo(18, -22);
    bCtx.quadraticCurveTo(92, -88, 178, -62);
    bCtx.lineTo(162, -26);
    bCtx.lineTo(148, -14);
    bCtx.lineTo(132, 8);
    bCtx.lineTo(106, 20);
    bCtx.lineTo(24, 18);
    bCtx.closePath();
    bCtx.fill();
    bCtx.stroke();

    // Feather engraving lines
    bCtx.strokeStyle = '#754c0b';
    bCtx.lineWidth = 2;
    for (let f = 0; f < 6; f++) {
      bCtx.beginPath();
      bCtx.moveTo(34 + f * 18, -20 + f * 5);
      bCtx.lineTo(148 - f * 10, -48 + f * 14);
      bCtx.stroke();
    }
    bCtx.restore();
  }

  // Falcon torso & tail feathers
  bCtx.fillStyle = goldGrad;
  bCtx.strokeStyle = '#5a3908';
  bCtx.lineWidth = 3;
  bCtx.beginPath();
  bCtx.moveTo(0, -68);
  bCtx.lineTo(28, -28);
  bCtx.lineTo(22, 34);
  bCtx.lineTo(44, 88);
  bCtx.lineTo(0, 74);
  bCtx.lineTo(-44, 88);
  bCtx.lineTo(-22, 34);
  bCtx.lineTo(-28, -28);
  bCtx.closePath();
  bCtx.fill();
  bCtx.stroke();

  // Falcon head & solar disc above crown
  bCtx.beginPath();
  bCtx.arc(0, -82, 22, 0, Math.PI * 2);
  bCtx.fill();
  bCtx.stroke();
  // Golden solar crescent & orb held in talons
  bCtx.fillStyle = '#fff1b5';
  bCtx.beginPath();
  bCtx.arc(0, -116, 15, 0, Math.PI * 2);
  bCtx.fill();
  bCtx.stroke();
  // Chest lapis jewel
  bCtx.fillStyle = '#1b479e';
  bCtx.beginPath();
  bCtx.arc(0, -10, 14, 0, Math.PI * 2);
  bCtx.fill();
  bCtx.strokeStyle = '#ffe794';
  bCtx.lineWidth = 2.5;
  bCtx.stroke();
  bCtx.restore();

  const persianBanner = new THREE.CanvasTexture(banC);
  persianBanner.colorSpace = THREE.SRGBColorSpace;
  persianBanner.anisotropy = Math.min(8, maxAniso);
  disposable.push(persianBanner);

  // 7. Gold Daric Coin Face Texture (modeled after authentic Achaemenid Gold Daric)
  const [coinC, cCtx] = makeCanvas(512, 512);
  const randCoin = seededRand(5151);
  const cGrad = cCtx.createRadialGradient(210, 190, 24, 256, 256, 246);
  cGrad.addColorStop(0, '#fff2b0');
  cGrad.addColorStop(0.45, '#e8bc47');
  cGrad.addColorStop(0.82, '#b98620');
  cGrad.addColorStop(1, '#78500b');
  cCtx.fillStyle = cGrad;
  cCtx.beginPath();
  cCtx.arc(256, 256, 246, 0, Math.PI * 2);
  cCtx.fill();

  // Hand-struck ancient uneven rim & hammer dimples
  cCtx.strokeStyle = 'rgba(255,244,190,0.65)';
  cCtx.lineWidth = 10;
  cCtx.beginPath();
  cCtx.arc(256, 256, 228, 0, Math.PI * 2);
  cCtx.stroke();
  for (let i = 0; i < 160; i++) {
    const a = randCoin() * Math.PI * 2;
    const rad = randCoin() * 218;
    cCtx.fillStyle = randCoin() > 0.5 ? 'rgba(255,248,200,0.12)' : 'rgba(92,58,8,0.14)';
    cCtx.beginPath();
    cCtx.arc(256 + Math.cos(a) * rad, 256 + Math.sin(a) * rad, 3 + randCoin() * 8, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Embossed Kneeling Crowned Persian Great King (Archer holding Bow & Spear)
  cCtx.save();
  cCtx.translate(256, 266);
  cCtx.shadowColor = 'rgba(65,38,4,0.75)';
  cCtx.shadowBlur = 10;
  cCtx.shadowOffsetX = 6;
  cCtx.shadowOffsetY = 6;
  cCtx.fillStyle = '#f8d873';
  cCtx.strokeStyle = '#7c510a';
  cCtx.lineWidth = 4;

  // Crowned head & royal beard
  cCtx.beginPath();
  cCtx.arc(-8, -112, 26, 0, Math.PI * 2);
  cCtx.fill();
  cCtx.stroke();
  // Jagged Kidaris crown
  cCtx.beginPath();
  cCtx.moveTo(-36, -132);
  cCtx.lineTo(-28, -158);
  cCtx.lineTo(-14, -142);
  cCtx.lineTo(0, -162);
  cCtx.lineTo(14, -142);
  cCtx.lineTo(28, -156);
  cCtx.lineTo(30, -130);
  cCtx.closePath();
  cCtx.fill();
  cCtx.stroke();
  // Flowing Persian robe & kneeling-running legs
  cCtx.beginPath();
  cCtx.moveTo(-26, -86);
  cCtx.lineTo(28, -82);
  cCtx.lineTo(46, 36);
  cCtx.lineTo(96, 84);
  cCtx.lineTo(64, 108);
  cCtx.lineTo(8, 54);
  cCtx.lineTo(-42, 118);
  cCtx.lineTo(-96, 98);
  cCtx.lineTo(-48, 22);
  cCtx.closePath();
  cCtx.fill();
  cCtx.stroke();
  // Quiver behind shoulder
  cCtx.fillRect(-58, -76, 22, 62);
  cCtx.strokeRect(-58, -76, 22, 62);
  // Extended arm & Persian Recurve Bow
  cCtx.lineWidth = 10;
  cCtx.strokeStyle = '#fae187';
  cCtx.beginPath();
  cCtx.moveTo(14, -58);
  cCtx.lineTo(92, -46);
  cCtx.stroke();
  cCtx.beginPath();
  cCtx.moveTo(82, -136);
  cCtx.quadraticCurveTo(148, -48, 86, 42);
  cCtx.stroke();
  // Diagonal Royal Spear across torso
  cCtx.strokeStyle = '#ffe99d';
  cCtx.lineWidth = 9;
  cCtx.beginPath();
  cCtx.moveTo(-108, -96);
  cCtx.lineTo(106, 82);
  cCtx.stroke();
  cCtx.restore();

  const daricCoin = new THREE.CanvasTexture(coinC);
  daricCoin.colorSpace = THREE.SRGBColorSpace;
  daricCoin.anisotropy = Math.min(8, maxAniso);
  disposable.push(daricCoin);

  // 8. Royal Cylinder Seal of Darius (Terracotta Relief Wrap — chariot lion hunt + palms + cuneiform)
  const [sealC, slCtx] = makeCanvas(1024, 512);
  const sealGrad = slCtx.createLinearGradient(0, 0, 0, 512);
  sealGrad.addColorStop(0, '#965536');
  sealGrad.addColorStop(0.5, '#b66b46');
  sealGrad.addColorStop(1, '#844629');
  slCtx.fillStyle = sealGrad;
  slCtx.fillRect(0, 0, 1024, 512);

  // Subtle clay texture grain
  const randSeal = seededRand(5221);
  for (let i = 0; i < 1400; i++) {
    slCtx.fillStyle = randSeal() > 0.5 ? 'rgba(244,192,152,0.1)' : 'rgba(62,28,12,0.14)';
    slCtx.fillRect(randSeal() * 1024, randSeal() * 512, 4, 2);
  }

  // Helper for embossed terracotta relief strokes
  const reliefStyle = () => {
    slCtx.shadowColor = 'rgba(54,22,8,0.85)';
    slCtx.shadowBlur = 6;
    slCtx.shadowOffsetX = 4;
    slCtx.shadowOffsetY = 4;
    slCtx.fillStyle = '#d78c62';
    slCtx.strokeStyle = '#5c2a12';
    slCtx.lineWidth = 3;
  };

  // Left & Right Old Persian Cuneiform Inscription Columns
  slCtx.save();
  reliefStyle();
  for (const colX of [34, 80, 868, 914, 960]) {
    slCtx.strokeStyle = '#5b2810';
    slCtx.lineWidth = 3;
    slCtx.strokeRect(colX, 42, 38, 428);
    slCtx.fillStyle = '#e19a70';
    for (let cy = 62; cy < 454; cy += 22) {
      slCtx.beginPath();
      slCtx.moveTo(colX + 8, cy);
      slCtx.lineTo(colX + 28, cy + 4);
      slCtx.lineTo(colX + 8, cy + 8);
      slCtx.closePath();
      slCtx.fill();
      if ((cy + colX) % 44 === 0) {
        slCtx.beginPath();
        slCtx.moveTo(colX + 16, cy + 8);
        slCtx.lineTo(colX + 22, cy + 19);
        slCtx.lineTo(colX + 12, cy + 19);
        slCtx.closePath();
        slCtx.fill();
      }
    }
  }

  // Two Flanking Date Palms
  for (const px of [175, 792]) {
    slCtx.fillStyle = '#cf845a';
    slCtx.fillRect(px - 10, 140, 20, 310);
    for (let f = -4; f <= 4; f++) {
      slCtx.beginPath();
      slCtx.moveTo(px, 148);
      slCtx.quadraticCurveTo(px + f * 24, 84 + Math.abs(f) * 8, px + f * 38, 128 + Math.abs(f) * 14);
      slCtx.lineWidth = 7;
      slCtx.strokeStyle = '#df986e';
      slCtx.stroke();
    }
  }

  // Winged Faravahar above the royal chariot
  slCtx.save();
  slCtx.translate(486, 122);
  slCtx.fillStyle = '#e49f76';
  slCtx.beginPath();
  slCtx.moveTo(-124, -14);
  slCtx.lineTo(124, -14);
  slCtx.lineTo(106, 26);
  slCtx.lineTo(-106, 26);
  slCtx.closePath();
  slCtx.fill();
  slCtx.beginPath();
  slCtx.arc(0, -16, 22, 0, Math.PI * 2);
  slCtx.fill();
  slCtx.fillRect(-18, 22, 36, 34);
  slCtx.restore();

  // Spoked Royal Chariot + Darius Drawing Bow + Charioteer + Rearing Horse
  slCtx.lineWidth = 10;
  slCtx.strokeStyle = '#e19a70';
  slCtx.beginPath();
  slCtx.arc(285, 378, 72, 0, Math.PI * 2);
  slCtx.stroke();
  for (let sp = 0; sp < 8; sp++) {
    const a = (sp * Math.PI) / 4;
    slCtx.lineWidth = 5;
    slCtx.beginPath();
    slCtx.moveTo(285, 378);
    slCtx.lineTo(285 + Math.cos(a) * 70, 378 + Math.sin(a) * 70);
    slCtx.stroke();
  }
  // Chariot cab & Darius with crown and bow
  slCtx.fillStyle = '#d98f64';
  slCtx.fillRect(256, 268, 118, 92);
  slCtx.fillRect(270, 190, 30, 82);
  slCtx.beginPath();
  slCtx.arc(285, 174, 18, 0, Math.PI * 2);
  slCtx.fill();
  // Bow arc
  slCtx.lineWidth = 6;
  slCtx.beginPath();
  slCtx.moveTo(318, 146);
  slCtx.quadraticCurveTo(362, 188, 322, 232);
  slCtx.stroke();
  // Charioteer
  slCtx.fillRect(344, 214, 28, 60);
  slCtx.beginPath();
  slCtx.arc(360, 198, 15, 0, Math.PI * 2);
  slCtx.fill();
  // Galloping chariot horse
  slCtx.beginPath();
  slCtx.ellipse(485, 344, 72, 34, -0.14, 0, Math.PI * 2);
  slCtx.fill();
  slCtx.beginPath();
  slCtx.arc(544, 294, 22, 0, Math.PI * 2);
  slCtx.fill();
  // Rampant Lion confronting Darius
  slCtx.beginPath();
  slCtx.ellipse(668, 316, 40, 86, 0.2, 0, Math.PI * 2);
  slCtx.fill();
  slCtx.beginPath();
  slCtx.arc(642, 224, 30, 0, Math.PI * 2);
  slCtx.fill();
  // Ground baseline
  slCtx.fillRect(142, 446, 686, 10);
  slCtx.restore();

  const cylinderSeal = new THREE.CanvasTexture(sealC);
  cylinderSeal.colorSpace = THREE.SRGBColorSpace;
  cylinderSeal.anisotropy = Math.min(8, maxAniso);
  disposable.push(cylinderSeal);

  // 9. Restrained Blood Ground Splatter (consistent with Chapters I & II)
  const [blC, blCtx] = makeCanvas(256, 256);
  const randBl = seededRand(77);
  const blGrad = blCtx.createRadialGradient(128, 128, 10, 128, 128, 92);
  blGrad.addColorStop(0, 'rgba(98, 8, 8, 0.85)');
  blGrad.addColorStop(0.55, 'rgba(72, 6, 6, 0.65)');
  blGrad.addColorStop(1, 'rgba(54, 4, 4, 0)');
  blCtx.fillStyle = blGrad;
  blCtx.beginPath();
  blCtx.arc(128, 128, 88, 0, Math.PI * 2);
  blCtx.fill();
  for (let i = 0; i < 16; i++) {
    const a = randBl() * Math.PI * 2;
    const d = 32 + randBl() * 78;
    blCtx.fillStyle = 'rgba(84, 7, 7, 0.72)';
    blCtx.beginPath();
    blCtx.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 4 + randBl() * 11, 0, Math.PI * 2);
    blCtx.fill();
  }
  const bloodDecal = new THREE.CanvasTexture(blC);
  bloodDecal.colorSpace = THREE.SRGBColorSpace;
  disposable.push(bloodDecal);

  // 10. Contact Shadow
  const [shC, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(0,0,0,0.58)');
  shGrad.addColorStop(0.65, 'rgba(0,0,0,0.22)');
  shGrad.addColorStop(1, 'rgba(0,0,0,0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shC);
  disposable.push(contactShadow);

  // 11. Warm Lantern Glow Sprite
  const [glC, glCtx] = makeCanvas(128, 128);
  const glGrad = glCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  glGrad.addColorStop(0, 'rgba(255, 232, 162, 1)');
  glGrad.addColorStop(0.4, 'rgba(255, 166, 64, 0.55)');
  glGrad.addColorStop(1, 'rgba(255, 110, 20, 0)');
  glCtx.fillStyle = glGrad;
  glCtx.fillRect(0, 0, 128, 128);
  const glow = new THREE.CanvasTexture(glC);
  glow.colorSpace = THREE.SRGBColorSpace;
  disposable.push(glow);

  // 12. Old Persian Cuneiform Trim Ribbon
  const [cunC, cunCtx] = makeCanvas(320, 24);
  cunCtx.fillStyle = '#e9c66c';
  for (let x = 8; x < 312; x += 28) {
    cunCtx.beginPath();
    cunCtx.moveTo(x, 6);
    cunCtx.lineTo(x + 14, 10);
    cunCtx.lineTo(x, 14);
    cunCtx.closePath();
    cunCtx.fill();
    cunCtx.beginPath();
    cunCtx.moveTo(x + 17, 4);
    cunCtx.lineTo(x + 21, 18);
    cunCtx.lineTo(x + 13, 18);
    cunCtx.closePath();
    cunCtx.fill();
  }
  const cuneiformDataUrl = cunC.toDataURL('image/png');

  return {
    roadFlagstone,
    roadBump,
    adobe,
    adobeBump,
    sandGround,
    mountainRock,
    riverWater,
    persianBanner,
    daricCoin,
    cylinderSeal,
    bloodDecal,
    contactShadow,
    glow,
    cuneiformDataUrl,
    dispose: () => {
      for (const t of disposable) t.dispose();
    },
  };
}
