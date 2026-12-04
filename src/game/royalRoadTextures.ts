import * as THREE from 'three';

export interface RoyalRoadTextures {
  roadFlagstone: THREE.CanvasTexture;
  roadBump: THREE.CanvasTexture;
  adobe: THREE.CanvasTexture;
  adobeBump: THREE.CanvasTexture;
  sandGround: THREE.CanvasTexture;
  sandBump: THREE.CanvasTexture;
  mountainRock: THREE.CanvasTexture;
  rockBump: THREE.CanvasTexture;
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

  // 1. Royal Road Flagstone + Deep Relief Bump
  const [roadC, rCtx] = makeCanvas(512, 512);
  const [roadBC, rbCtx] = makeCanvas(512, 512);
  const randRoad = seededRand(515);
  rCtx.fillStyle = '#7e684c';
  rCtx.fillRect(0, 0, 512, 512);
  rbCtx.fillStyle = '#222222';
  rbCtx.fillRect(0, 0, 512, 512);

  // Carved kerbstone borders
  rCtx.fillStyle = '#bfa680';
  rCtx.fillRect(0, 0, 46, 512);
  rCtx.fillRect(466, 0, 46, 512);
  rbCtx.fillStyle = '#e0e0e0';
  rbCtx.fillRect(0, 0, 46, 512);
  rbCtx.fillRect(466, 0, 46, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let row = 0; row < rows; row++) {
    const y = row * rowH;
    let x = 48 - (row % 2) * 34;
    while (x < 464) {
      const w = 62 + Math.floor(randRoad() * 44);
      const sx = Math.max(48, x);
      const ex = Math.min(464, x + w - 4);
      if (ex - sx > 12) {
        const shade = Math.floor(randRoad() * 26 - 13);
        rCtx.fillStyle = `rgb(${182 + shade},${156 + shade},${118 + shade})`;
        rCtx.fillRect(sx + 2, y + 3, ex - sx - 4, rowH - 6);

        // Chiseled sunlit stone bevel
        rCtx.fillStyle = 'rgba(255,244,218,0.22)';
        rCtx.fillRect(sx + 2, y + 3, ex - sx - 4, 4);
        rCtx.fillStyle = 'rgba(65,48,28,0.22)';
        rCtx.fillRect(sx + 2, y + rowH - 6, ex - sx - 4, 3);
        for (let k = 0; k < 18; k++) {
          rCtx.fillStyle = randRoad() > 0.5 ? 'rgba(84,62,38,0.18)' : 'rgba(252,238,205,0.16)';
          rCtx.fillRect(
            sx + 4 + randRoad() * (ex - sx - 8),
            y + 5 + randRoad() * (rowH - 10),
            3 + randRoad() * 5,
            2
          );
        }

        const bv = 175 + Math.floor(randRoad() * 50);
        rbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        rbCtx.fillRect(sx + 2, y + 3, ex - sx - 4, rowH - 6);
      }
      x += w;
    }
  }
  // Chariot wheel ruts polished along highway
  rCtx.fillStyle = 'rgba(116,90,60,0.25)';
  rCtx.fillRect(148, 0, 34, 512);
  rCtx.fillRect(330, 0, 34, 512);
  for (let i = 0; i < 8; i++) {
    rCtx.fillStyle = '#5c4a34';
    rCtx.fillRect(0, i * 64, 46, 3);
    rCtx.fillRect(466, i * 64, 46, 3);
  }
  const roadFlagstone = makeRepeatTex(roadC, 1, 16, maxAniso, true);
  const roadBump = makeRepeatTex(roadBC, 1, 16, maxAniso, false);
  disposable.push(roadFlagstone, roadBump);

  // 2. Meybod Adobe Mudbrick Plaster + White Gypsum Stucco Frieze
  const [adobeC, aCtx] = makeCanvas(512, 512);
  const [adobeBC, abCtx] = makeCanvas(512, 512);
  const randAd = seededRand(812);
  const adGrad = aCtx.createLinearGradient(0, 0, 0, 512);
  adGrad.addColorStop(0, '#c79a6c');
  adGrad.addColorStop(0.5, '#ba8c5e');
  adGrad.addColorStop(1, '#a6774b');
  aCtx.fillStyle = adGrad;
  aCtx.fillRect(0, 0, 512, 512);
  abCtx.fillStyle = '#9c9c9c';
  abCtx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    aCtx.fillStyle = 'rgba(92,62,34,0.16)';
    aCtx.fillRect(0, y, 512, 2);
    abCtx.fillStyle = 'rgba(65,65,65,0.5)';
    abCtx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 1800; i++) {
    const x = randAd() * 512;
    const y = randAd() * 512;
    const len = 3 + randAd() * 7;
    const ang = randAd() * Math.PI;
    aCtx.strokeStyle = randAd() > 0.35 ? 'rgba(236,204,146,0.36)' : 'rgba(105,68,36,0.24)';
    aCtx.lineWidth = 1;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    aCtx.stroke();
    const bv = 128 + Math.floor(randAd() * 55);
    abCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    abCtx.fillRect(x, y, 3, 2);
  }
  aCtx.strokeStyle = 'rgba(246,238,220,0.78)';
  aCtx.lineWidth = 4;
  aCtx.beginPath();
  aCtx.moveTo(0, 44);
  aCtx.lineTo(512, 44);
  aCtx.moveTo(0, 62);
  aCtx.lineTo(512, 62);
  aCtx.stroke();
  for (let x = 32; x < 512; x += 64) {
    aCtx.strokeStyle = 'rgba(246,238,220,0.58)';
    aCtx.lineWidth = 2.5;
    aCtx.beginPath();
    aCtx.arc(x, 62, 16, 0, Math.PI, false);
    aCtx.stroke();
  }
  const adobe = makeRepeatTex(adobeC, 2, 1, maxAniso, true);
  const adobeBump = makeRepeatTex(adobeBC, 2, 1, maxAniso, false);
  disposable.push(adobe, adobeBump);

  // 3. Desert Sand & Elamite Steppe Ground + Wind Ripple Bump
  const [sandC, sCtx] = makeCanvas(512, 512);
  const [sandBC, sbCtx] = makeCanvas(512, 512);
  const randSand = seededRand(301);
  sCtx.fillStyle = '#c59a64';
  sCtx.fillRect(0, 0, 512, 512);
  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 14) {
    sCtx.strokeStyle = y % 28 === 0 ? 'rgba(238,208,158,0.3)' : 'rgba(142,102,58,0.24)';
    sCtx.lineWidth = 5;
    sbCtx.strokeStyle = y % 28 === 0 ? '#bcbcbc' : '#4a4a4a';
    sbCtx.lineWidth = 5;
    sCtx.beginPath();
    sbCtx.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const wy = y + Math.sin(x * 0.025 + y * 0.1) * 4;
      if (x === 0) {
        sCtx.moveTo(x, wy);
        sbCtx.moveTo(x, wy);
      } else {
        sCtx.lineTo(x, wy);
        sbCtx.lineTo(x, wy);
      }
    }
    sCtx.stroke();
    sbCtx.stroke();
  }
  for (let i = 0; i < 1400; i++) {
    sCtx.fillStyle = randSand() > 0.5 ? 'rgba(126,88,46,0.26)' : 'rgba(246,226,184,0.26)';
    sCtx.fillRect(randSand() * 512, randSand() * 512, 3, 2);
  }
  const sandGround = makeRepeatTex(sandC, 24, 140, maxAniso, true);
  const sandBump = makeRepeatTex(sandBC, 24, 140, maxAniso, false);
  disposable.push(sandGround, sandBump);

  // 4. Zagros Stratified Mountain Rock + Crag Bump
  const [rockC, rkCtx] = makeCanvas(512, 512);
  const [rockBC, rkbCtx] = makeCanvas(512, 512);
  const randRk = seededRand(904);
  rkCtx.fillStyle = '#6f5d4b';
  rkCtx.fillRect(0, 0, 512, 512);
  rkbCtx.fillStyle = '#707070';
  rkbCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 22) {
    const shade = Math.floor(randRk() * 36 - 18);
    rkCtx.fillStyle = `rgb(${112 + shade},${94 + shade},${76 + shade})`;
    rkCtx.fillRect(0, y, 512, 20);
    rkCtx.fillStyle = 'rgba(34,26,18,0.4)';
    rkCtx.fillRect(0, y + 18, 512, 3);

    const bv = 130 + shade * 2;
    rkbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    rkbCtx.fillRect(0, y, 512, 18);
    rkbCtx.fillStyle = '#242424';
    rkbCtx.fillRect(0, y + 18, 512, 4);
  }
  for (let i = 0; i < 1000; i++) {
    rkCtx.fillStyle = randRk() > 0.5 ? 'rgba(208,186,154,0.18)' : 'rgba(40,30,22,0.24)';
    rkCtx.fillRect(randRk() * 512, randRk() * 512, 8 + randRk() * 16, 4);
  }
  const mountainRock = makeRepeatTex(rockC, 4, 2, maxAniso, true);
  const rockBump = makeRepeatTex(rockBC, 4, 2, maxAniso, false);
  disposable.push(mountainRock, rockBump);

  // 5. Euphrates & Tigris River Water
  const [watC, wCtx] = makeCanvas(512, 512);
  const wGrad = wCtx.createLinearGradient(0, 0, 512, 512);
  wGrad.addColorStop(0, '#194964');
  wGrad.addColorStop(0.5, '#22607d');
  wGrad.addColorStop(1, '#163f58');
  wCtx.fillStyle = wGrad;
  wCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 180; i++) {
    wCtx.strokeStyle = i % 2 === 0 ? 'rgba(182,228,246,0.24)' : 'rgba(10,32,48,0.24)';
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

  // 6. AUTHENTIC Achaemenid Derafsh Shahbaz Flag (User's Real Flag: image_4a28b0f8.png)
  const [banC, bCtx] = makeCanvas(1024, 1024);
  bCtx.fillStyle = '#9c0f14';
  bCtx.fillRect(0, 0, 1024, 1024);
  const persianBanner = new THREE.CanvasTexture(banC);
  persianBanner.colorSpace = THREE.SRGBColorSpace;
  persianBanner.wrapS = THREE.ClampToEdgeWrapping;
  persianBanner.wrapT = THREE.ClampToEdgeWrapping;
  persianBanner.anisotropy = Math.min(8, maxAniso);
  disposable.push(persianBanner);

  const flagImg = new Image();
  flagImg.onload = () => {
    bCtx.clearRect(0, 0, 1024, 1024);
    bCtx.drawImage(flagImg, 0, 0, 1024, 1024);
    // Subtle woven fabric grain so it catches 3D lighting like genuine crimson silk
    const randF = seededRand(428);
    bCtx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let i = 0; i < 900; i++) {
      bCtx.fillRect(randF() * 1024, randF() * 1024, 2 + randF() * 4, 2);
    }
    persianBanner.needsUpdate = true;
  };
  flagImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_4a28b0f8.png`;

  // 7. REAL Gold Daric Coin Photograph (User's Real Coin: image_a16d7b1b.png)
  const [coinC, cCtx] = makeCanvas(512, 512);
  // Warm hammered gold fallback before photo loads
  const cGrad = cCtx.createRadialGradient(210, 190, 24, 256, 256, 256);
  cGrad.addColorStop(0, '#ffe894');
  cGrad.addColorStop(0.6, '#d9a430');
  cGrad.addColorStop(1, '#7c520d');
  cCtx.fillStyle = cGrad;
  cCtx.fillRect(0, 0, 512, 512);
  const daricCoin = new THREE.CanvasTexture(coinC);
  daricCoin.colorSpace = THREE.SRGBColorSpace;
  daricCoin.anisotropy = Math.min(8, maxAniso);
  disposable.push(daricCoin);

  const daricImg = new Image();
  daricImg.onload = () => {
    // Tightly crop the authentic gold Daric inside its circular hammered rim (excluding museum cloth backdrop)
    cCtx.save();
    cCtx.fillStyle = '#8b6116';
    cCtx.fillRect(0, 0, 512, 512);
    cCtx.beginPath();
    cCtx.arc(256, 256, 250, 0, Math.PI * 2);
    cCtx.clip();
    const iw = daricImg.naturalWidth;
    const ih = daricImg.naturalHeight;
    // Crop tightly around the oval gold medallion center
    const sx = iw * 0.08;
    const sy = ih * 0.05;
    const sw = iw * 0.84;
    const sh = ih * 0.88;
    cCtx.filter = 'contrast(1.08) saturate(1.12)';
    cCtx.drawImage(daricImg, sx, sy, sw, sh, 0, 0, 512, 512);
    cCtx.restore();
    daricCoin.needsUpdate = true;
  };
  daricImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_a16d7b1b.png`;

  // 8. REAL Terracotta Cylinder Seal of Darius Photograph (User's Real Seal: image_3acdaf29.png)
  const [sealC, slCtx] = makeCanvas(1024, 512);
  slCtx.fillStyle = '#a45d3c';
  slCtx.fillRect(0, 0, 1024, 512);
  const cylinderSeal = new THREE.CanvasTexture(sealC);
  cylinderSeal.colorSpace = THREE.SRGBColorSpace;
  cylinderSeal.anisotropy = Math.min(8, maxAniso);
  disposable.push(cylinderSeal);

  const sealImg = new Image();
  sealImg.onload = () => {
    // Crop the upper 88% of the photograph cleanly so the authentic relief & cuneiform wrap seamlessly without watermark
    const iw = sealImg.naturalWidth;
    const ih = sealImg.naturalHeight;
    slCtx.save();
    slCtx.filter = 'contrast(1.06) saturate(1.08)';
    slCtx.drawImage(sealImg, 0, ih * 0.02, iw, ih * 0.86, 0, 0, 1024, 512);
    slCtx.restore();
    cylinderSeal.needsUpdate = true;
  };
  sealImg.src = `${import.meta.env.BASE_URL}assets/aistudio/image_3acdaf29.png`;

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
  shGrad.addColorStop(0, 'rgba(0,0,0,0.62)');
  shGrad.addColorStop(0.65, 'rgba(0,0,0,0.24)');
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
    sandBump,
    mountainRock,
    rockBump,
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
