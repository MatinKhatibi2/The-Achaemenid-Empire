import React from 'react';
import { INDUS_STRINGS } from '../game/indusI18n';
import type { Language } from '../game/types';

interface IndusMapCanvasProps {
  visible: boolean;
  mapTime: number;
  language: Language;
}

// Pixel-aligned coordinates on the authentic 1280x960 Achaemenid Empire map (image_179b1f3c.png)
// tracing Admiral Scylax of Caryanda's historic 518-515 BC maritime voyage strictly over water:
// Leg 1: Taxila -> Indus River -> Indus Delta -> Arabian Sea -> Gulf of Oman -> offshore around Ras al-Hadd & Oman -> Gulf of Aden (exits southern frame toward Bab-el-Mandeb)
// Leg 2: Re-enters southern frame inside the Red Sea -> Red Sea -> Gulf of Suez -> Darius's Canal -> Canopus (Egypt)
const SCYLAX_LEG_1: Array<[number, number]> = [
  [1188, 496], // Taxila (Gandhara)
  [1164, 522], // Upper Indus River
  [1152, 578], // Middle Indus River
  [1124, 622], // Lower Indus (Hindush)
  [1096, 668], // Lower Indus Valley
  [1086, 720], // Indus Delta (Patala)
  [1036, 728], // Gedrosia Coast (Arabian Sea)
  [954, 718],  // Makran Coast
  [884, 706],  // Gulf of Oman / Hormuz Approach
  [914, 760],  // Ras al-Hadd (offshore east of Oman)
  [898, 810],  // Arabian Sea (offshore Oman)
  [856, 858],  // Arabian Sea (offshore Dhofar)
  [782, 900],  // Arabian Sea (offshore Hadhramaut)
  [698, 932],  // Gulf of Aden Approach
  [602, 960],  // Gulf of Aden (exits frame toward Bab-el-Mandeb)
];

const SCYLAX_LEG_2: Array<[number, number]> = [
  [516, 960],  // Southern Red Sea (re-enters from Bab-el-Mandeb)
  [502, 926],  // Lower Red Sea
  [486, 896],  // Red Sea
  [468, 864],  // Red Sea
  [448, 832],  // Central-South Red Sea
  [426, 796],  // Mid Red Sea
  [408, 760],  // Mid Red Sea
  [386, 722],  // Upper-Mid Red Sea
  [364, 686],  // Northern Red Sea
  [338, 650],  // Upper Red Sea
  [318, 632],  // Gulf of Suez Entrance
  [298, 608],  // Gulf of Suez (Head of Red Sea)
  [268, 582],  // Darius's Nile-Red Sea Canal
  [252, 560],  // Nile Delta / Canopus (Egypt)
];

function computeLegMetrics(pts: Array<[number, number]>) {
  const segLens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    segLens.push(d);
    total += d;
  }
  const dAttr = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  return { pts, segLens, total, dAttr };
}

const LEG_1 = computeLegMetrics(SCYLAX_LEG_1);
const LEG_2 = computeLegMetrics(SCYLAX_LEG_2);
const TOTAL_LEN = LEG_1.total + LEG_2.total;

function sampleLegPoint(leg: ReturnType<typeof computeLegMetrics>, dist: number): [number, number] {
  let rem = Math.max(0, Math.min(leg.total, dist));
  for (let i = 0; i < leg.segLens.length; i++) {
    if (rem >= leg.segLens[i]) {
      rem -= leg.segLens[i];
    } else {
      const f = leg.segLens[i] > 0 ? rem / leg.segLens[i] : 0;
      const [x0, y0] = leg.pts[i];
      const [x1, y1] = leg.pts[i + 1];
      return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
    }
  }
  return leg.pts[leg.pts.length - 1];
}

export const IndusMapCanvas: React.FC<IndusMapCanvasProps> = ({ visible, mapTime, language }) => {
  if (!visible) return null;

  const str = INDUS_STRINGS[language];
  const isFa = language === 'fa';
  const progress = Math.max(0, Math.min(1, (mapTime - 0.15) / 5.6));
  const drawnTotal = TOTAL_LEN * progress;
  const drawn1 = Math.min(LEG_1.total, drawnTotal);
  const drawn2 = Math.max(0, drawnTotal - LEG_1.total);
  const [curX, curY] =
    drawnTotal <= LEG_1.total
      ? sampleLegPoint(LEG_1, drawn1)
      : sampleLegPoint(LEG_2, drawn2);
  const pulseR = 13 + Math.sin(mapTime * 9) * 3.5;

  const ports: Array<{ pt: [number, number]; tReq: number; isEndpoint?: boolean; labelEn: string; labelFa: string }> = [
    { pt: SCYLAX_LEG_1[0], tReq: 0.0, isEndpoint: true, labelEn: 'Taxila', labelFa: 'تاکسیلا' },
    { pt: SCYLAX_LEG_1[5], tReq: 0.16, labelEn: 'Indus Delta', labelFa: 'دلتای سند' },
    { pt: SCYLAX_LEG_1[8], tReq: 0.34, labelEn: 'Gulf of Oman', labelFa: 'دریای عمان' },
    { pt: SCYLAX_LEG_2[5], tReq: 0.78, labelEn: 'Red Sea', labelFa: 'دریای سرخ' },
    { pt: SCYLAX_LEG_2[SCYLAX_LEG_2.length - 1], tReq: 0.96, isEndpoint: true, labelEn: 'Canopus (Egypt)', labelFa: 'کانوپوس (مصر)' },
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

          {/* Leg 1: Indus River -> Arabian Sea -> offshore Oman -> Gulf of Aden (strictly over water) */}
          {drawn1 > 2 && (
            <>
              <path
                d={LEG_1.dAttr}
                fill="none"
                stroke="#0f5f76"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${drawn1} ${LEG_1.total + 40}`}
                opacity="0.56"
              />
              <path
                d={LEG_1.dAttr}
                fill="none"
                stroke="#fde068"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${drawn1} ${LEG_1.total + 40}`}
                filter="url(#scylaxGlow)"
              />
            </>
          )}

          {/* Leg 2: Enters Red Sea from Bab-el-Mandeb -> Red Sea -> Suez -> Egypt (never crosses Arabia) */}
          {drawn2 > 2 && (
            <>
              <path
                d={LEG_2.dAttr}
                fill="none"
                stroke="#0f5f76"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${drawn2} ${LEG_2.total + 40}`}
                opacity="0.56"
              />
              <path
                d={LEG_2.dAttr}
                fill="none"
                stroke="#fde068"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={`${drawn2} ${LEG_2.total + 40}`}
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
