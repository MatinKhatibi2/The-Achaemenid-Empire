import React from 'react';
import { ROYAL_ROAD_STRINGS } from '../game/royalRoadI18n';
import type { Language } from '../game/types';

interface RoyalRoadMapCanvasProps {
  visible: boolean;
  mapTime: number;
  language: Language;
}

// Exact coordinates on the 1280x960 historical Achaemenid Empire map (image_179b1f3c.png)
// tracing the real dashed Royal Road from Susa to Sardis.
const ROUTE_POINTS: Array<[number, number]> = [
  [640, 531], // Susa
  [618, 510], // Elamite foothills
  [580, 505], // Chaparkhaneh I (West of Ecbatana)
  [557, 474], // Zagros / Tigris Valley
  [531, 434], // Chaparkhaneh II (Northern Mesopotamia)
  [474, 425], // Upper Euphrates Crossing
  [390, 420], // Cilician turn
  [360, 375], // Chaparkhaneh III (Anatolian Plateau)
  [315, 366], // Royal Road highland crest
  [251, 377], // Lydia approach
  [186, 390], // Sardis
];

const SEGMENT_LENGTHS: number[] = [];
let TOTAL_ROUTE_LENGTH = 0;
for (let i = 0; i < ROUTE_POINTS.length - 1; i++) {
  const len = Math.hypot(
    ROUTE_POINTS[i + 1][0] - ROUTE_POINTS[i][0],
    ROUTE_POINTS[i + 1][1] - ROUTE_POINTS[i][1]
  );
  SEGMENT_LENGTHS.push(len);
  TOTAL_ROUTE_LENGTH += len;
}

const FULL_PATH_D = ROUTE_POINTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');

function sampleRoutePoint(progress: number): [number, number] {
  let rem = TOTAL_ROUTE_LENGTH * Math.max(0, Math.min(1, progress));
  for (let i = 0; i < SEGMENT_LENGTHS.length; i++) {
    const [x0, y0] = ROUTE_POINTS[i];
    const [x1, y1] = ROUTE_POINTS[i + 1];
    if (rem >= SEGMENT_LENGTHS[i]) {
      rem -= SEGMENT_LENGTHS[i];
    } else {
      const f = SEGMENT_LENGTHS[i] > 0 ? rem / SEGMENT_LENGTHS[i] : 0;
      return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
    }
  }
  return ROUTE_POINTS[ROUTE_POINTS.length - 1];
}

/**
 * Displays the authentic historical Achaemenid Empire & Royal Road map (image_179b1f3c.png)
 * using a crisp DOM <img> + aligned 1280x960 SVG animated golden courier trail from Susa to Sardis.
 */
export const RoyalRoadMapCanvas: React.FC<RoyalRoadMapCanvasProps> = ({
  visible,
  mapTime,
  language,
}) => {
  if (!visible) return null;

  const str = ROYAL_ROAD_STRINGS[language];
  const isFa = language === 'fa';
  const progress = Math.max(0, Math.min(1, (mapTime - 0.3) / 8.8));
  const drawnLen = TOTAL_ROUTE_LENGTH * progress;
  const [curX, curY] = sampleRoutePoint(progress);
  const pulseR = 13 + Math.sin(mapTime * 9) * 3.5;

  const stations: Array<{ pt: [number, number]; tReq: number; isEndpoint?: boolean }> = [
    { pt: ROUTE_POINTS[0], tReq: 0, isEndpoint: true },
    { pt: ROUTE_POINTS[2], tReq: 0.22 },
    { pt: ROUTE_POINTS[4], tReq: 0.45 },
    { pt: ROUTE_POINTS[7], tReq: 0.72 },
    { pt: ROUTE_POINTS[ROUTE_POINTS.length - 1], tReq: 0.96, isEndpoint: true },
  ];

  return (
    <div
      className="fixed inset-0 z-[15] bg-[#070c1b] flex items-center justify-center pt-5 pb-28 px-5 sm:px-10 pointer-events-none"
      aria-label="Achaemenid Empire Royal Road Historical Map"
    >
      <div className="relative max-w-full max-h-full aspect-[4/3] w-auto h-full flex items-center justify-center border-2 border-[#e8bc4e]/85 shadow-[0_0_40px_rgba(0,0,0,0.85)] bg-[#121828]">
        {/* Outer subtle architectural gold border */}
        <div className="absolute -inset-2 border border-[#e8bc4e]/35 pointer-events-none" />

        {/* Real Historical Achaemenid Empire & Royal Road Map */}
        <img
          src={`${import.meta.env.BASE_URL}assets/aistudio/image_179b1f3c.png`}
          alt={str.mapTitle}
          className="w-full h-full object-contain block select-none"
          style={{ filter: 'contrast(1.04) saturate(1.06) sepia(0.06)' }}
        />

        {/* Pixel-aligned Animated Golden Royal Road Trail & Chaparkhaneh Relay Nodes */}
        <svg
          viewBox="0 0 1280 960"
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <filter id="royalRoadGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#b91c1c" floodOpacity="0.95" />
            </filter>
          </defs>

          {/* Animated glowing golden dashed route tracing Susa -> Sardis */}
          {progress > 0.005 && (
            <>
              <path
                d={FULL_PATH_D}
                fill="none"
                stroke="#b91c1c"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${drawnLen} ${TOTAL_ROUTE_LENGTH + 40}`}
                opacity="0.48"
              />
              <path
                d={FULL_PATH_D}
                fill="none"
                stroke="#ffe066"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${drawnLen} ${TOTAL_ROUTE_LENGTH + 40}`}
                filter="url(#royalRoadGlow)"
              />
            </>
          )}

          {/* Susa, 3 Chaparkhaneh Relay Fortresses & Sardis nodes */}
          {stations.map((st, idx) => {
            const lit = progress >= st.tReq;
            const r = st.isEndpoint ? 8.5 : 6.2;
            return (
              <circle
                key={idx}
                cx={st.pt[0]}
                cy={st.pt[1]}
                r={r}
                fill={lit ? (st.isEndpoint ? '#b91c1c' : '#f59e0b') : 'rgba(42,24,12,0.72)'}
                stroke="#fff2ba"
                strokeWidth="2.6"
              />
            );
          })}

          {/* Pulsing Royal Courier Beacon */}
          {progress > 0.01 && (
            <g>
              <circle cx={curX} cy={curY} r={pulseR} fill="rgba(220,38,38,0.38)" />
              <circle cx={curX} cy={curY} r="7.5" fill="#ffe580" stroke="#991b1b" strokeWidth="2.8" />
            </g>
          )}
        </svg>

        {/* Clean Persian / English Title Cartouche tucked at bottom-left */}
        <div
          dir={isFa ? 'rtl' : 'ltr'}
          className={`absolute bottom-3 left-3 sm:bottom-4 sm:left-4 bg-[#090e1e]/90 border border-[#e8bc4e]/75 px-4 py-2.5 max-w-[85%] ${
            isFa ? 'text-right font-persian' : 'text-left'
          }`}
        >
          <div className={`${isFa ? 'text-sm sm:text-base font-bold' : 'font-display text-xs sm:text-sm font-bold tracking-wider'} text-[#f8de8b]`}>
            {str.mapTitle}
          </div>
          <div className="text-[11px] sm:text-xs text-[#dfd0a6] mt-0.5">{str.mapSub}</div>
        </div>
      </div>
    </div>
  );
};
