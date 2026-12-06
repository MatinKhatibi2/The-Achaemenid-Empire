import React from 'react';
import { INDUS_STRINGS } from '../game/indusI18n';
import type { Language } from '../game/types';

interface IndusMapCanvasProps {
  visible: boolean;
  mapTime: number;
  language: Language;
}

// Pixel-aligned coordinates on the authentic 1280x960 Achaemenid Empire map (image_179b1f3c.png)
// tracing Admiral Scylax of Caryanda's historic 518-515 BC maritime voyage:
// Gandhara / Taxila -> down the Indus River -> Arabian Sea -> Strait of Hormuz -> Red Sea -> Egypt (Canopus)
const SCYLAX_ROUTE: Array<[number, number]> = [
  [1164, 488], // Gandhara / Peukelaa
  [1188, 496], // Taxila
  [1152, 548], // Upper Indus River
  [1106, 616], // Lower Indus (Hindush)
  [1078, 704], // Indus Delta (Patala)
  [974, 728],  // Gedrosia Coast (Arabian Sea)
  [850, 712],  // Strait of Hormuz / Oman Approach
  [808, 822],  // Arabian Sea Southern Bend
  [688, 902],  // Southern Arabia Coast
  [526, 932],  // Bab-el-Mandeb Approach
  [446, 860],  // Red Sea Entrance
  [378, 742],  // Mid Red Sea
  [316, 636],  // Upper Red Sea
  [284, 592],  // Gulf of Suez
  [256, 554],  // Nile Delta / Canopus (Egypt)
];

const SEG_LENS: number[] = [];
let TOTAL_LEN = 0;
for (let i = 0; i < SCYLAX_ROUTE.length - 1; i++) {
  const d = Math.hypot(
    SCYLAX_ROUTE[i + 1][0] - SCYLAX_ROUTE[i][0],
    SCYLAX_ROUTE[i + 1][1] - SCYLAX_ROUTE[i][1],
  );
  SEG_LENS.push(d);
  TOTAL_LEN += d;
}

const ROUTE_D = SCYLAX_ROUTE.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');

function sampleScylaxPoint(progress: number): [number, number] {
  let rem = TOTAL_LEN * Math.max(0, Math.min(1, progress));
  for (let i = 0; i < SEG_LENS.length; i++) {
    if (rem >= SEG_LENS[i]) {
      rem -= SEG_LENS[i];
    } else {
      const f = SEG_LENS[i] > 0 ? rem / SEG_LENS[i] : 0;
      const [x0, y0] = SCYLAX_ROUTE[i];
      const [x1, y1] = SCYLAX_ROUTE[i + 1];
      return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
    }
  }
  return SCYLAX_ROUTE[SCYLAX_ROUTE.length - 1];
}

export const IndusMapCanvas: React.FC<IndusMapCanvasProps> = ({ visible, mapTime, language }) => {
  if (!visible) return null;

  const str = INDUS_STRINGS[language];
  const isFa = language === 'fa';
  const progress = Math.max(0, Math.min(1, (mapTime - 0.15) / 5.6));
  const drawnLen = TOTAL_LEN * progress;
  const [curX, curY] = sampleScylaxPoint(progress);
  const pulseR = 13 + Math.sin(mapTime * 9) * 3.5;

  const ports: Array<{ pt: [number, number]; tReq: number; isEndpoint?: boolean; labelEn: string; labelFa: string }> = [
    { pt: SCYLAX_ROUTE[1], tReq: 0.0, isEndpoint: true, labelEn: 'Taxila', labelFa: 'تاکسیلا' },
    { pt: SCYLAX_ROUTE[4], tReq: 0.2, labelEn: 'Indus Delta', labelFa: 'دلتای سند' },
    { pt: SCYLAX_ROUTE[6], tReq: 0.42, labelEn: 'Hormuz', labelFa: 'تنگۀ هرمز' },
    { pt: SCYLAX_ROUTE[10], tReq: 0.72, labelEn: 'Red Sea', labelFa: 'دریای سرخ' },
    { pt: SCYLAX_ROUTE[SCYLAX_ROUTE.length - 1], tReq: 0.96, isEndpoint: true, labelEn: 'Canopus (Egypt)', labelFa: 'کانوپوس (مصر)' },
  ];

  return (
    <div
      className="fixed inset-0 z-[15] bg-[#060b18] flex items-center justify-center pt-5 pb-28 px-5 sm:px-10 pointer-events-none"
      aria-label="Scylax of Caryanda Indus Expedition Map"
    >
      <div className="relative max-w-full max-h-full aspect-[4/3] w-auto h-full flex items-center justify-center border-2 border-[#e8bc4e]/85 shadow-[0_0_40px_rgba(0,0,0,0.85)] bg-[#101828]">
        <div className="absolute -inset-2 border border-[#e8bc4e]/35 pointer-events-none" />

        <img
          src={`${import.meta.env.BASE_URL}assets/aistudio/image_179b1f3c.png`}
          alt={str.mapTitle}
          className="w-full h-full object-contain block select-none"
          style={{ filter: 'contrast(1.05) saturate(1.08) sepia(0.05)' }}
        />

        <svg
          viewBox="0 0 1280 960"
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <filter id="scylaxGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#0e7490" floodOpacity="0.95" />
            </filter>
          </defs>

          {/* Animated glowing maritime expedition route from Indus to Egypt */}
          {progress > 0.005 && (
            <>
              <path
                d={ROUTE_D}
                fill="none"
                stroke="#0f5f76"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${drawnLen} ${TOTAL_LEN + 40}`}
                opacity="0.56"
              />
              <path
                d={ROUTE_D}
                fill="none"
                stroke="#fde068"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${drawnLen} ${TOTAL_LEN + 40}`}
                filter="url(#scylaxGlow)"
              />
            </>
          )}

          {/* Key Maritime Waypoints */}
          {ports.map((p, idx) => {
            const lit = progress >= p.tReq;
            return (
              <g key={idx}>
                <circle
                  cx={p.pt[0]}
                  cy={p.pt[1]}
                  r={p.isEndpoint ? 8.5 : 6.2}
                  fill={lit ? (p.isEndpoint ? '#b91c1c' : '#0891b2') : 'rgba(20,30,48,0.7)'}
                  stroke="#fff2ba"
                  strokeWidth="2.6"
                />
              </g>
            );
          })}

          {/* Animated Scylax Fleet Beacon */}
          {progress > 0.01 && (
            <g>
              <circle cx={curX} cy={curY} r={pulseR} fill="rgba(56,189,248,0.36)" />
              <circle cx={curX} cy={curY} r="7.5" fill="#ffe580" stroke="#0e7490" strokeWidth="2.8" />
            </g>
          )}
        </svg>

        {/* Bottom-left Title Cartouche */}
        <div
          dir={isFa ? 'rtl' : 'ltr'}
          className={`absolute bottom-3 left-3 sm:bottom-4 sm:left-4 bg-[#090e1e]/92 border border-[#e8bc4e]/75 px-4 py-2.5 max-w-[85%] ${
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
