import React, { useEffect, useRef } from 'react';
import { STRINGS } from '../game/i18n';
import type { Language } from '../game/types';

interface EmpireMapCanvasProps {
  visible: boolean;
  mapTime: number;
  language: Language;
  flagDataUrl: string;
}

const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (x: number) => x * x * (3 - 2 * x);

// Ancient Near-Eastern & Mediterranean Seas (longitude, latitude)
const SEAS: Array<Array<[number, number]>> = [
  // Mediterranean
  [
    [18, 40], [20, 39.5], [24, 40], [26, 40.5], [26.5, 38.5], [27, 37], [28.5, 36.7],
    [30.5, 36.2], [33, 36.1], [36, 36.7], [36, 35], [35, 33.5], [34, 31.5], [32, 31.2],
    [27, 31.2], [24, 32.2], [20, 32.3], [18, 32],
  ],
  // Black Sea
  [
    [28, 41.2], [31, 41.2], [34, 42], [37, 41], [40, 41], [41.7, 42], [40, 43.5],
    [38, 44.5], [36.5, 45.2], [34, 46], [32, 46.4], [30.5, 45.5], [29.5, 44.5], [28, 43],
  ],
  // Caspian Sea
  [
    [47, 44.5], [49, 46.5], [51, 47], [53, 45.5], [52.5, 42], [54, 40.5], [53.8, 37.2],
    [51, 36.8], [49.5, 37.5], [48.8, 39], [48.6, 41.5], [47.3, 43],
  ],
  // Persian Gulf
  [
    [48, 29.5], [49.5, 30.2], [50.5, 29.5], [52, 27.8], [54, 26.5], [56.3, 26.3],
    [56.2, 24.8], [54, 24.2], [51.5, 24.6], [50.5, 26], [49.5, 27.8], [48.2, 28.8],
  ],
  // Arabian Sea
  [
    [56.2, 25.5], [58, 25.2], [61, 25], [64, 24.6], [66.5, 24.3], [68, 23.6],
    [70, 22], [72, 20.5], [78, 20], [55, 20], [55, 24.5],
  ],
  // Red Sea
  [
    [32.5, 29.8], [34, 28], [35, 27], [37, 24], [39, 21], [41, 20],
    [43, 20], [40, 24], [38, 27], [35, 29.5], [34.5, 29.8], [33, 30],
  ],
];

// Great Rivers (Euphrates, Tigris, Nile, Indus)
const RIVERS: Array<Array<[number, number]>> = [
  [[39, 38.5], [41, 36], [43.5, 33.8], [44.4, 32.5], [46.5, 31], [48.2, 30]], // Euphrates
  [[41, 38], [43.2, 36], [44.4, 34], [46, 32], [48.2, 30]], // Tigris
  [[31.2, 31.2], [31.2, 29.8], [31, 27.5], [32.6, 25.5], [32.9, 24]], // Nile
  [[72.5, 35], [71, 32], [69.5, 28.5], [68, 25.5], [67.5, 24]], // Indus
];

const CITIES: Array<[number, string, string, number, number, CanvasTextAlign]> = [
  [0.8, 'Pasargadae', 'پاسارگاد', 53.2, 30.2, 'left'],
  [2.2, 'Ecbatana', 'هگمتانه', 48.5, 34.8, 'right'],
  [4.5, 'Sardis', 'سارد', 28.0, 38.5, 'right'],
  [9.2, 'Babylon', 'بابل', 44.4, 32.5, 'right'],
  [11.4, 'Jerusalem', 'اورشلیم', 35.2, 31.8, 'right'],
  [15.4, 'Persepolis', 'تخت جمشید', 52.9, 29.2, 'right'],
];

export const EmpireMapCanvas: React.FC<EmpireMapCanvasProps> = ({
  visible,
  mapTime,
  language,
  flagDataUrl,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flagImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!flagDataUrl) return;
    const img = new Image();
    img.src = flagDataUrl;
    flagImgRef.current = img;
  }, [flagDataUrl]);

  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext('2d');
    if (!g) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    g.save();
    g.scale(dpr, dpr);

    const z = Math.min((w * 0.92) / 60, (h * 0.62) / 28);
    const ox = (w - 60 * z) / 2;
    const oy = h * 0.08;
    const X = (lo: number) => ox + (lo - 18) * z;
    const Y = (la: number) => oy + (48 - la) * z;

    // Parchment-night backdrop
    g.fillStyle = '#0c0906';
    g.fillRect(0, 0, w, h);

    // Antique landmass gradient
    const landGrad = g.createLinearGradient(X(18), Y(48), X(78), Y(20));
    landGrad.addColorStop(0, '#3a2d1b');
    landGrad.addColorStop(0.5, '#473620');
    landGrad.addColorStop(1, '#312415');
    g.fillStyle = landGrad;
    g.fillRect(X(18), Y(48), 60 * z, 28 * z);

    // Seas in deep lapis blue
    g.fillStyle = '#112642';
    for (const poly of SEAS) {
      g.beginPath();
      poly.forEach((pt, idx) => (idx === 0 ? g.moveTo(X(pt[0]), Y(pt[1])) : g.lineTo(X(pt[0]), Y(pt[1]))));
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(130, 178, 232, 0.22)';
      g.lineWidth = 1;
      g.stroke();
    }

    // Ancient Rivers
    g.strokeStyle = 'rgba(92, 152, 214, 0.55)';
    g.lineWidth = 1.6;
    for (const riv of RIVERS) {
      g.beginPath();
      riv.forEach((pt, idx) => (idx === 0 ? g.moveTo(X(pt[0]), Y(pt[1])) : g.lineTo(X(pt[0]), Y(pt[1]))));
      g.stroke();
    }

    // Cartographic graticule lines
    g.strokeStyle = 'rgba(232, 199, 106, 0.1)';
    g.lineWidth = 1;
    for (let lo = 20; lo <= 76; lo += 8) {
      g.beginPath();
      g.moveTo(X(lo), Y(48));
      g.lineTo(X(lo), Y(20));
      g.stroke();
    }
    for (let la = 20; la <= 48; la += 7) {
      g.beginPath();
      g.moveTo(X(18), Y(la));
      g.lineTo(X(78), Y(la));
      g.stroke();
    }

    // Golden Achaemenid Empire Expansion Radiance (fixed clamp bug!)
    const strings = STRINGS[language];
    g.save();
    g.globalCompositeOperation = 'lighter';
    let currentMilestone: (typeof strings.mapMilestones)[number] | null = null;
    for (const m of strings.mapMilestones) {
      if (mapTime < m[0]) continue;
      if (m[1]) currentMilestone = m;
      const k = smooth(clamp((mapTime - m[0]) / 1.8, 0, 1));
      const r = m[5] * z * k;
      if (r <= 1) continue;
      const gr = g.createRadialGradient(X(m[3]), Y(m[4]), 0, X(m[3]), Y(m[4]), r);
      gr.addColorStop(0, 'rgba(225, 162, 48, 0.58)');
      gr.addColorStop(0.65, 'rgba(198, 120, 32, 0.34)');
      gr.addColorStop(1, 'rgba(180, 96, 20, 0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(X(m[3]), Y(m[4]), r, 0, TAU);
      g.fill();
    }
    g.restore();

    // Animated golden return-road arc from Babylon to Jerusalem (538 BC Return of the Exiles!)
    if (mapTime >= 11.4) {
      const rk = smooth(clamp((mapTime - 11.4) / 2.0, 0, 1));
      const x1 = X(44.4);
      const y1 = Y(32.5);
      const x2 = X(35.2);
      const y2 = Y(31.8);
      const cx = (x1 + x2) / 2;
      const cy = (y1 + y2) / 2 - 22;
      g.save();
      g.strokeStyle = '#ffe59c';
      g.lineWidth = 2.4;
      g.setLineDash([6, 4]);
      g.beginPath();
      g.moveTo(x1, y1);
      g.quadraticCurveTo(
        x1 + (cx - x1) * rk,
        y1 + (cy - y1) * rk,
        x1 + (x2 - x1) * rk,
        y1 + (y2 - y1) * rk,
      );
      g.stroke();
      g.restore();
    }

    // Ornate Map Frame
    g.strokeStyle = 'rgba(232, 199, 106, 0.65)';
    g.lineWidth = 2;
    g.strokeRect(X(18), Y(48), 60 * z, 28 * z);
    g.strokeStyle = 'rgba(232, 199, 106, 0.25)';
    g.strokeRect(X(18) - 6, Y(48) - 6, 60 * z + 12, 28 * z + 12);

    // Royal Capitals & Cities
    const labelFont =
      language === 'fa'
        ? `600 ${Math.max(12, z * 0.92)}px Vazirmatn, Tahoma, sans-serif`
        : `600 ${Math.max(11, z * 0.85)}px Cinzel, Georgia, serif`;
    g.font = labelFont;
    for (const c of CITIES) {
      if (mapTime < c[0]) continue;
      const cx = X(c[3]);
      const cy = Y(c[4]);
      g.save();
      g.translate(cx, cy);
      g.rotate(Math.PI / 4);
      g.fillStyle = '#fce192';
      g.fillRect(-4, -4, 8, 8);
      g.restore();
      g.fillStyle = '#f8e09b';
      g.textAlign = c[5];
      const name = language === 'fa' ? c[2] : c[1];
      g.fillText(name, cx + (c[5] === 'left' ? 10 : -10), cy + 4);
    }

    // Royal Achaemenid Falcon Standard over Pasargadae
    const fi = flagImgRef.current;
    if (mapTime >= 0.8 && fi && fi.complete && fi.naturalWidth > 0) {
      g.drawImage(fi, X(53.2) - 14, Y(30.2) - 42, 28, 28);
    }

    // Milestone Caption Banner
    const [headline, sub] =
      mapTime > 19.5
        ? strings.mapFinal
        : currentMilestone
          ? [currentMilestone[1], currentMilestone[2]]
          : ['', ''];
    const titleSize = Math.min(34, w / 22);
    g.textAlign = 'center';
    g.fillStyle = '#f6dc8e';
    g.font =
      language === 'fa'
        ? `700 ${titleSize}px Vazirmatn, Tahoma, sans-serif`
        : `700 ${titleSize}px Cinzel, Georgia, serif`;
    g.fillText(headline, w / 2, h * 0.82);

    g.fillStyle = '#f0e4c6';
    g.font =
      language === 'fa'
        ? `500 ${Math.min(22, w / 34)}px Vazirmatn, Tahoma, sans-serif`
        : `600 ${Math.min(25, w / 30)}px "Cormorant Garamond", Georgia, serif`;
    g.fillText(sub, w / 2, h * 0.82 + titleSize + 10);

    g.restore();
  }, [visible, mapTime, language]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 w-full h-full z-20 pointer-events-none transition-opacity duration-1000 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{ display: visible ? 'block' : 'none' }}
    />
  );
};
