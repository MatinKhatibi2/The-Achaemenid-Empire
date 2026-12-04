import React, { useEffect, useRef } from 'react';
import { ROYAL_ROAD_STRINGS } from '../game/royalRoadI18n';
import type { Language } from '../game/types';

interface RoyalRoadMapCanvasProps {
  visible: boolean;
  mapTime: number;
  language: Language;
}

/**
 * Procedural antique Achaemenid Empire cartographic canvas (inspired by the 500 BC Royal Road map)
 * animating the dashed golden Royal Road & Chaparkhaneh relay stations from Susa to Sardis.
 */
export const RoyalRoadMapCanvas: React.FC<RoyalRoadMapCanvasProps> = ({
  visible,
  mapTime,
  language,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(320, Math.floor(window.innerWidth));
    const ch = Math.max(240, Math.floor(window.innerHeight));
    if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Coordinate transform from logical 1200x680 empire canvas to viewport
    const scale = Math.min(cw / 1200, ch / 680);
    const ox = (cw - 1200 * scale) * 0.5;
    const oy = (ch - 680 * scale) * 0.5;

    // Deep antique lapis-night parchment backdrop
    const bgGrad = ctx.createRadialGradient(cw * 0.5, ch * 0.45, 60, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.72);
    bgGrad.addColorStop(0, '#162442');
    bgGrad.addColorStop(1, '#080e1f');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cw, ch);

    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    // Subtle cartographic parchment frame
    ctx.fillStyle = '#1b2b48';
    ctx.fillRect(28, 24, 1144, 632);
    ctx.strokeStyle = 'rgba(232, 192, 92, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 24, 1144, 632);
    ctx.strokeStyle = 'rgba(232, 192, 92, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(36, 32, 1128, 616);

    // Faint latitude / longitude graticule
    ctx.strokeStyle = 'rgba(220, 195, 130, 0.08)';
    for (let x = 120; x < 1160; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 32);
      ctx.lineTo(x, 648);
      ctx.stroke();
    }
    for (let y = 110; y < 640; y += 110) {
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(1164, y);
      ctx.stroke();
    }

    // Warm sunlit terracotta-ochre Achaemenid Empire landmass silhouette (Anatolia -> Iran -> Indus)
    const landGrad = ctx.createLinearGradient(140, 140, 1080, 560);
    landGrad.addColorStop(0, '#b9895f');
    landGrad.addColorStop(0.45, '#c89b6e');
    landGrad.addColorStop(1, '#a97950');

    ctx.save();
    ctx.beginPath();
    // Anatolia (Lydia/Sardis) -> Syria/Egypt -> Mesopotamia -> Persia -> Bactria/Indus
    ctx.moveTo(155, 255);
    ctx.lineTo(245, 212);
    ctx.lineTo(415, 215);
    ctx.lineTo(495, 178);
    ctx.lineTo(595, 198);
    ctx.lineTo(665, 248);
    ctx.lineTo(758, 265);
    ctx.lineTo(845, 172);
    ctx.lineTo(968, 162);
    ctx.lineTo(1075, 224);
    ctx.lineTo(1122, 342);
    ctx.lineTo(1062, 438);
    ctx.lineTo(988, 502);
    ctx.lineTo(855, 488);
    ctx.lineTo(758, 466);
    ctx.lineTo(656, 398); // Persian Gulf north shore
    ctx.lineTo(568, 412);
    ctx.lineTo(482, 368);
    ctx.lineTo(395, 368);
    ctx.lineTo(324, 412);
    ctx.lineTo(256, 472);
    ctx.lineTo(158, 465);
    ctx.lineTo(148, 392);
    ctx.lineTo(265, 385);
    ctx.lineTo(324, 342);
    ctx.lineTo(306, 304);
    ctx.lineTo(192, 318);
    ctx.closePath();
    ctx.fillStyle = landGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(248, 218, 138, 0.52)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Styled Seas (Mediterranean, Black Sea, Caspian Sea, Persian Gulf)
    const drawSeaLabel = (text: string, x: number, y: number) => {
      ctx.fillStyle = 'rgba(146, 198, 232, 0.65)';
      ctx.font = 'italic 600 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(text, x, y);
    };
    drawSeaLabel(language === 'fa' ? 'دریای سیاه' : 'BLACK SEA', 340, 170);
    drawSeaLabel(language === 'fa' ? 'دریای کاسپین' : 'CASPIAN SEA', 672, 168);
    drawSeaLabel(language === 'fa' ? 'مدیترانه' : 'MEDITERRANEAN SEA', 196, 355);
    drawSeaLabel(language === 'fa' ? 'خلیج فارس' : 'PERSIAN GULF', 692, 476);

    // Tigris & Euphrates blue ribbons
    ctx.strokeStyle = 'rgba(92, 174, 218, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(456, 250);
    ctx.quadraticCurveTo(498, 312, 578, 392);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(426, 266);
    ctx.quadraticCurveTo(476, 336, 572, 396);
    ctx.stroke();

    // Royal Road Waypoints from Susa (East) -> Sardis (West), tracing the dashed line on the map!
    const routePts: Array<[number, number]> = [
      [624, 372], // Susa
      [576, 342], // Chaparkhaneh I (Elamite Frontier)
      [536, 304], // Tigris & Arbela / Zagros
      [476, 286], // Chaparkhaneh II (Zagros / Nineveh)
      [408, 282], // Euphrates Crossing
      [348, 254], // Chaparkhaneh III (Anatolian Plateau / Cilician Gate)
      [272, 258], // Phrygia
      [206, 272], // Sardis (Lydia)
    ];

    // Total progress 0..1 over the 18s prologue
    const progress = Math.max(0, Math.min(1, (mapTime - 0.6) / 15.2));

    // Faint dotted base line showing full highway
    ctx.save();
    ctx.strokeStyle = 'rgba(38, 22, 10, 0.55)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    routePts.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    // Compute cumulative segment lengths to animate glowing golden dashed trail
    const segLens: number[] = [];
    let totalLen = 0;
    for (let i = 0; i < routePts.length - 1; i++) {
      const l = Math.hypot(routePts[i + 1][0] - routePts[i][0], routePts[i + 1][1] - routePts[i][1]);
      segLens.push(l);
      totalLen += l;
    }

    let rem = totalLen * progress;
    let courierX = routePts[0][0];
    let courierY = routePts[0][1];

    ctx.save();
    ctx.strokeStyle = '#ffe17d';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 4.5;
    ctx.setLineDash([11, 7]);
    ctx.beginPath();
    ctx.moveTo(routePts[0][0], routePts[0][1]);
    for (let i = 0; i < segLens.length; i++) {
      const [x0, y0] = routePts[i];
      const [x1, y1] = routePts[i + 1];
      if (rem >= segLens[i]) {
        ctx.lineTo(x1, y1);
        rem -= segLens[i];
        courierX = x1;
        courierY = y1;
      } else {
        const f = segLens[i] > 0 ? rem / segLens[i] : 0;
        courierX = x0 + (x1 - x0) * f;
        courierY = y0 + (y1 - y0) * f;
        ctx.lineTo(courierX, courierY);
        break;
      }
    }
    ctx.stroke();
    ctx.restore();

    // Imperial Cities & Chaparkhaneh Station Markers
    const cities: Array<{ x: number; y: number; en: string; fa: string; major?: boolean; royal?: boolean }> = [
      { x: 624, y: 372, en: 'SUSA', fa: 'شوش', major: true, royal: true },
      { x: 206, y: 272, en: 'SARDIS', fa: 'سارد', major: true, royal: true },
      { x: 706, y: 416, en: 'Persepolis', fa: 'تخت جمشید', major: true },
      { x: 718, y: 398, en: 'Pasargadae', fa: 'پاسارگاد' },
      { x: 586, y: 320, en: 'Ecbatana', fa: 'هگمتانه', major: true },
      { x: 536, y: 368, en: 'Babylon', fa: 'بابل' },
    ];

    for (const c of cities) {
      ctx.fillStyle = c.royal ? '#ffe488' : '#241508';
      ctx.strokeStyle = c.royal ? '#8b1616' : '#f4d278';
      ctx.lineWidth = 2;
      if (c.major) {
        ctx.fillRect(c.x - 5.5, c.y - 5.5, 11, 11);
        ctx.strokeRect(c.x - 5.5, c.y - 5.5, 11, 11);
      } else {
        ctx.beginPath();
        ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = c.royal ? '#fff4cf' : '#2b1808';
      ctx.font = c.royal
        ? language === 'fa'
          ? 'bold 17px Vazirmatn, sans-serif'
          : 'bold 15px Cinzel, serif'
        : language === 'fa'
          ? '600 13px Vazirmatn, sans-serif'
          : '600 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(language === 'fa' ? c.fa : c.en, c.x, c.y + (c.royal ? 24 : 18));
    }

    // 3 Glowing Chaparkhaneh Relay Station Nodes along the Royal Road
    const relayNodes: Array<[number, number, string, string]> = [
      [576, 342, 'I', '۱'],
      [476, 286, 'II', '۲'],
      [348, 254, 'III', '۳'],
    ];
    relayNodes.forEach(([rx, ry, enN, faN], idx) => {
      const lit = progress >= (idx + 1) * 0.26;
      ctx.beginPath();
      ctx.arc(rx, ry, lit ? 8 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = lit ? '#f59e0b' : '#4a2e16';
      ctx.fill();
      ctx.strokeStyle = '#fff1b8';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#fff8dc';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(language === 'fa' ? faN : enN, rx, ry - 12);
    });

    // Moving Courier Crimson Banner Beacon along the path
    if (progress > 0.01) {
      const pulse = 9 + Math.sin(mapTime * 8) * 3;
      ctx.beginPath();
      ctx.arc(courierX, courierY, pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(248, 198, 72, 0.38)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(courierX, courierY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#d92626';
      ctx.fill();
      ctx.strokeStyle = '#ffe894';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Top Map Cartouche Title
    const str = ROYAL_ROAD_STRINGS[language];
    ctx.fillStyle = 'rgba(10, 16, 36, 0.88)';
    ctx.fillRect(54, 48, 430, 74);
    ctx.strokeStyle = 'rgba(232, 192, 92, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(54, 48, 430, 74);

    ctx.fillStyle = '#f8de8b';
    ctx.textAlign = 'left';
    ctx.font = language === 'fa' ? 'bold 20px Vazirmatn, sans-serif' : 'bold 18px Cinzel, serif';
    ctx.fillText(str.mapTitle, 74, 80);
    ctx.fillStyle = '#d9c592';
    ctx.font = language === 'fa' ? '13px Vazirmatn, sans-serif' : '12px Georgia, serif';
    ctx.fillText(str.mapSub, 74, 105);

    ctx.restore();
  }, [visible, mapTime, language]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full z-15 pointer-events-none"
      aria-label="Achaemenid Royal Road Map"
    />
  );
};
