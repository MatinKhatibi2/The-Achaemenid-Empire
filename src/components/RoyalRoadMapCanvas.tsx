import React, { useEffect, useRef, useState } from 'react';
import { ROYAL_ROAD_STRINGS } from '../game/royalRoadI18n';
import type { Language } from '../game/types';

interface RoyalRoadMapCanvasProps {
  visible: boolean;
  mapTime: number;
  language: Language;
}

/**
 * Displays the authentic historical Achaemenid Empire & Royal Road map (image_179b1f3c.png)
 * with a glowing animated golden courier trail tracing the actual dashed Royal Road from Susa to Sardis.
 */
export const RoyalRoadMapCanvas: React.FC<RoyalRoadMapCanvasProps> = ({
  visible,
  mapTime,
  language,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mapImg, setMapImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setMapImg(img);
    };
    img.src = `${import.meta.env.BASE_URL}assets/aistudio/image_179b1f3c.png`;
    return () => {
      cancelled = true;
    };
  }, []);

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

    // Rich dark Achaemenid obsidian-lapis framing around the historical map
    ctx.fillStyle = '#070c1b';
    ctx.fillRect(0, 0, cw, ch);

    if (mapImg && mapImg.naturalWidth > 0) {
      // Fit the real historical map cleanly inside the viewport with breathing room for subtitles at bottom
      const padX = Math.max(20, cw * 0.04);
      const padTop = Math.max(20, ch * 0.04);
      const padBottom = Math.max(96, ch * 0.14);
      const availW = Math.max(260, cw - padX * 2);
      const availH = Math.max(180, ch - padTop - padBottom);
      const imgAspect = mapImg.naturalWidth / mapImg.naturalHeight;

      let drawW = availW;
      let drawH = drawW / imgAspect;
      if (drawH > availH) {
        drawH = availH;
        drawW = drawH * imgAspect;
      }
      const dx = (cw - drawW) * 0.5;
      const dy = padTop + (availH - drawH) * 0.5;

      // Antique gold architectural frame around the historical map
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.75)';
      ctx.shadowBlur = 28;
      ctx.fillStyle = '#121828';
      ctx.fillRect(dx - 8, dy - 8, drawW + 16, drawH + 16);
      ctx.restore();

      // Draw authentic historical Achaemenid Empire map
      ctx.save();
      ctx.filter = 'contrast(1.04) saturate(1.06) sepia(0.08)';
      ctx.drawImage(mapImg, dx, dy, drawW, drawH);
      ctx.restore();

      // Subtle warm vignette around edges of the map for dramatic focus
      const vig = ctx.createRadialGradient(
        dx + drawW * 0.36,
        dy + drawH * 0.46,
        drawW * 0.12,
        dx + drawW * 0.5,
        dy + drawH * 0.5,
        drawW * 0.68
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(8, 12, 24, 0.32)');
      ctx.fillStyle = vig;
      ctx.fillRect(dx, dy, drawW, drawH);

      // Double gold frame border
      ctx.strokeStyle = 'rgba(232, 188, 78, 0.82)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(dx - 5, dy - 5, drawW + 10, drawH + 10);
      ctx.strokeStyle = 'rgba(232, 188, 78, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(dx - 11, dy - 11, drawW + 22, drawH + 22);

      // Exact normalized coordinates matching the dashed Royal Road on image_179b1f3c.png (Susa -> Sardis)
      const normRoute: Array<[number, number]> = [
        [0.500, 0.553], // Susa
        [0.483, 0.531], // Elamite foothills
        [0.453, 0.526], // West of Ecbatana (Chaparkhaneh I)
        [0.435, 0.494], // Zagros / Tigris Valley
        [0.415, 0.452], // Northern Mesopotamia (Chaparkhaneh II)
        [0.370, 0.443], // Upper Euphrates Crossing
        [0.305, 0.437], // Cilician Gates turn
        [0.281, 0.391], // Anatolian Plateau (Chaparkhaneh III)
        [0.246, 0.381], // Royal Road highland crest
        [0.196, 0.393], // Phrygia / Lydia approach
        [0.145, 0.406], // Sardis
      ];

      const pts = normRoute.map(([nx, ny]) => [dx + nx * drawW, dy + ny * drawH] as [number, number]);
      const segLens: number[] = [];
      let totalLen = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        segLens.push(l);
        totalLen += l;
      }

      // Animate glowing royal crimson-gold trail over the 10-second map briefing phase
      const progress = Math.max(0, Math.min(1, (mapTime - 0.5) / 8.8));
      let rem = totalLen * progress;
      let curX = pts[0][0];
      let curY = pts[0][1];

      // Glowing golden highlight along the real dashed line
      ctx.save();
      ctx.strokeStyle = '#ffd859';
      ctx.shadowColor = '#c81e1e';
      ctx.shadowBlur = 14;
      ctx.lineWidth = Math.max(3.5, drawW * 0.0046);
      ctx.lineCap = 'round';
      ctx.setLineDash([Math.max(8, drawW * 0.011), Math.max(5, drawW * 0.006)]);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 0; i < segLens.length; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        if (rem >= segLens[i]) {
          ctx.lineTo(x1, y1);
          rem -= segLens[i];
          curX = x1;
          curY = y1;
        } else {
          const f = segLens[i] > 0 ? rem / segLens[i] : 0;
          curX = x0 + (x1 - x0) * f;
          curY = y0 + (y1 - y0) * f;
          ctx.lineTo(curX, curY);
          break;
        }
      }
      ctx.stroke();
      ctx.restore();

      // Highlight Susa origin, 3 Chaparkhaneh relay nodes, and Sardis destination
      const stations: Array<{ pt: [number, number]; tReq: number; isEndpoint?: boolean }> = [
        { pt: pts[0], tReq: 0, isEndpoint: true }, // Susa
        { pt: pts[2], tReq: 0.24 }, // Chaparkhaneh I
        { pt: pts[4], tReq: 0.48 }, // Chaparkhaneh II
        { pt: pts[7], tReq: 0.74 }, // Chaparkhaneh III
        { pt: pts[pts.length - 1], tReq: 0.96, isEndpoint: true }, // Sardis
      ];

      for (const st of stations) {
        const lit = progress >= st.tReq;
        const r = st.isEndpoint ? Math.max(5.5, drawW * 0.0065) : Math.max(4.2, drawW * 0.005);
        ctx.beginPath();
        ctx.arc(st.pt[0], st.pt[1], r, 0, Math.PI * 2);
        ctx.fillStyle = lit ? (st.isEndpoint ? '#b91c1c' : '#f59e0b') : 'rgba(42, 24, 12, 0.75)';
        ctx.fill();
        ctx.strokeStyle = '#fff1b3';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Pulsing Royal Courier beacon moving along the Royal Road
      if (progress > 0.01) {
        const pulse = Math.max(9, drawW * 0.012) + Math.sin(mapTime * 9) * 3;
        ctx.beginPath();
        ctx.arc(curX, curY, pulse, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.35)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(curX, curY, Math.max(5, drawW * 0.006), 0, Math.PI * 2);
        ctx.fillStyle = '#ffe580';
        ctx.fill();
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // Clean Persian / English title cartouche tucked neatly at bottom-left of the map frame
      const str = ROYAL_ROAD_STRINGS[language];
      const boxW = Math.min(410, drawW * 0.48);
      const boxH = 62;
      const bx = dx + 16;
      const by = dy + drawH - boxH - 16;

      ctx.fillStyle = 'rgba(9, 14, 30, 0.88)';
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = 'rgba(232, 188, 78, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.fillStyle = '#f8de8b';
      ctx.textAlign = language === 'fa' ? 'right' : 'left';
      const txPos = language === 'fa' ? bx + boxW - 16 : bx + 16;
      ctx.font = language === 'fa' ? 'bold 17px Vazirmatn, sans-serif' : 'bold 15px Cinzel, serif';
      ctx.fillText(str.mapTitle, txPos, by + 27);
      ctx.fillStyle = '#dfd0a6';
      ctx.font = language === 'fa' ? '12px Vazirmatn, sans-serif' : '11px Georgia, serif';
      ctx.fillText(str.mapSub, txPos, by + 48);
    }

    ctx.restore();
  }, [visible, mapTime, language, mapImg]);

  if (!visible) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full z-15 pointer-events-none"
      aria-label="Achaemenid Empire Royal Road Historical Map"
    />
  );
};
