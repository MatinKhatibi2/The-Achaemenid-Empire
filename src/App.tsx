import React, { useCallback, useEffect, useRef, useState } from 'react';
import { EmpireMapCanvas } from './components/EmpireMapCanvas';
import { GameGuideModal } from './components/GameGuideModal';
import { IndusMapCanvas } from './components/IndusMapCanvas';
import { RoyalRoadMapCanvas } from './components/RoyalRoadMapCanvas';
import { BabylonGameEngine } from './game/engine';
import { STRINGS } from './game/i18n';
import { IndusGameEngine } from './game/indusEngine';
import { INDUS_STRINGS } from './game/indusI18n';
import { RoyalRoadGameEngine } from './game/royalRoadEngine';
import { ROYAL_ROAD_STRINGS } from './game/royalRoadI18n';
import { SikayauvatisGameEngine } from './game/sikayauvatisEngine';
import { EMPIRE_MENU, SIKAYAUVATIS_STRINGS } from './game/sikayauvatisI18n';
import type { ChapterId, HudState, IndusFormation, Language } from './game/types';

const LEGACY_CH1_UNLOCK_KEY = 'achaemenid_ch2_unlocked';
const CH1_DONE_STORAGE_KEY = 'achaemenid_done_ch1';
const CH2_DONE_STORAGE_KEY = 'achaemenid_done_ch2';
const CH3_DONE_STORAGE_KEY = 'achaemenid_done_ch3_indus';
const CH4_DONE_STORAGE_KEY = 'achaemenid_done_ch4_royal';

const INITIAL_HUD: HudState = {
  chapter: 1,
  mode: 'title',
  hp: 100,
  maxHp: 100,
  stamina: 100,
  maxStamina: 100,
  detection: 0,
  alerted: false,
  sneaking: false,
  sprinting: false,
  mounted: true,
  spears: 5,
  maxSpears: 5,
  arrows: 24,
  maxArrows: 24,
  blocking: false,
  canExtinguishTorch: false,
  torchesExtinguished: 0,
  torchesTotal: 22,
  inShadow: false,
  alliesAlive: 6,
  alliesTotal: 6,
  kills: 0,
  stealthKills: 0,
  objectiveIndex: 0,
  checkpointIndex: 0,
  bossVisible: false,
  bossHp: 28,
  bossMaxHp: 28,
  bossPhase: 1,
  bossGuarding: false,
  bossBroken: false,
  bossTelegraph: '',
  caption: '',
  captionVisible: false,
  callout: '',
  calloutVisible: false,
  hitFlash: 0,
  hitFlashGold: false,
  hitMarker: 'none',
  pointerLocked: false,
  mapVisible: false,
  mapTime: 0,
  cylinderShowcase: false,
  behistunShowcase: false,
  muted: false,
};

function readCh1Done(): boolean {
  try {
    return (
      window.localStorage.getItem(CH1_DONE_STORAGE_KEY) === '1' ||
      window.localStorage.getItem(LEGACY_CH1_UNLOCK_KEY) === '1'
    );
  } catch {
    return false;
  }
}

function saveCh1Done(): void {
  try {
    window.localStorage.setItem(CH1_DONE_STORAGE_KEY, '1');
    window.localStorage.setItem(LEGACY_CH1_UNLOCK_KEY, '1');
  } catch {
    // ignore storage errors in restricted iframes
  }
}

function readCh2Done(): boolean {
  try {
    return window.localStorage.getItem(CH2_DONE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveCh2Done(): void {
  try {
    window.localStorage.setItem(CH2_DONE_STORAGE_KEY, '1');
  } catch {
    // ignore
  }
}

function readCh3Done(): boolean {
  try {
    return window.localStorage.getItem(CH3_DONE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveCh3Done(): void {
  try {
    window.localStorage.setItem(CH3_DONE_STORAGE_KEY, '1');
  } catch {
    // ignore
  }
}

function readCh4Done(): boolean {
  try {
    return window.localStorage.getItem(CH4_DONE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveCh4Done(): void {
  try {
    window.localStorage.setItem(CH4_DONE_STORAGE_KEY, '1');
  } catch {
    // ignore
  }
}

let cachedFaravaharGoldUrl: string | null = null;

/** Renders the user's exact Faravahar artwork (/assets/aistudio/image_78f619ed.png) in a cohesive subtle gold gradient */
const AchaemenidEmblem: React.FC<{ className?: string }> = ({ className }) => {
  const [src, setSrc] = useState<string | null>(cachedFaravaharGoldUrl);

  useEffect(() => {
    if (cachedFaravaharGoldUrl) {
      setSrc(cachedFaravaharGoldUrl);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const w = img.naturalWidth || 512;
      const h = img.naturalHeight || 512;
      const raw = document.createElement('canvas');
      raw.width = w;
      raw.height = h;
      const rCtx = raw.getContext('2d');
      if (!rCtx) return;
      rCtx.drawImage(img, 0, 0, w, h);
      const data = rCtx.getImageData(0, 0, w, h);
      const d = data.data;

      let minX = w;
      let minY = h;
      let maxX = 0;
      let maxY = 0;

      // Convert dark ink lines on white/transparent background into clean alpha silhouette
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const lum = (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
          const origA = d[i + 3] / 255;
          const ink = (1 - lum) * origA;
          const alpha = Math.max(0, Math.min(1, (ink - 0.06) / 0.52));
          const aByte = Math.round(alpha * 255);
          d[i] = 255;
          d[i + 1] = 255;
          d[i + 2] = 255;
          d[i + 3] = aByte;
          if (aByte > 16) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      rCtx.putImageData(data, 0, 0);

      // Auto-crop empty padding so scale is crisp and compact
      const pad = 6;
      const cx = Math.max(0, minX - pad);
      const cy = Math.max(0, minY - pad);
      const cw = Math.max(1, Math.min(w - cx, maxX - minX + 1 + pad * 2));
      const ch = Math.max(1, Math.min(h - cy, maxY - minY + 1 + pad * 2));

      const out = document.createElement('canvas');
      out.width = cw;
      out.height = ch;
      const oCtx = out.getContext('2d');
      if (!oCtx) return;

      oCtx.drawImage(raw, cx, cy, cw, ch, 0, 0, cw, ch);
      oCtx.globalCompositeOperation = 'source-in';
      // Uniform, cohesive warm Achaemenid gold with a gentle metallic sheen
      const grad = oCtx.createLinearGradient(0, 0, cw, ch);
      grad.addColorStop(0, '#d8ac4b');
      grad.addColorStop(0.5, '#f6de8c');
      grad.addColorStop(1, '#cfa03e');
      oCtx.fillStyle = grad;
      oCtx.fillRect(0, 0, cw, ch);

      const url = out.toDataURL('image/png');
      cachedFaravaharGoldUrl = url;
      setSrc(url);
    };
    img.src = `${import.meta.env.BASE_URL}assets/aistudio/image_78f619ed.png`;
    return () => {
      cancelled = true;
    };
  }, []);

  if (!src) return <div className={className} aria-hidden="true" />;
  return <img src={src} alt="Faravahar" className={className} draggable={false} />;
};

/** Bespoke inline SVG: Sculpted Cyrus Cylinder Charter Illustration */
const CyrusCylinderSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 240 84" className={className} fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="clayBody" x1="0" y1="0" x2="0" y2="84" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#8c663d" />
        <stop offset="35%" stopColor="#d4ab74" />
        <stop offset="70%" stopColor="#b08450" />
        <stop offset="100%" stopColor="#694827" />
      </linearGradient>
    </defs>
    <path
      d="M28 18 C75 4 165 4 212 18 C222 28 222 56 212 66 C165 80 75 80 28 66 C18 56 18 28 28 18 Z"
      fill="url(#clayBody)"
      stroke="#f2d382"
      strokeWidth="1.5"
    />
    <ellipse cx="28" cy="42" rx="9" ry="24" fill="#6f4d2a" stroke="#d8b06a" strokeWidth="1" />
    {/* Stylized Akkadian Cuneiform Register Lines */}
    {[24, 34, 44, 54, 62].map((y, idx) => (
      <g key={y} opacity={0.68 - idx * 0.04}>
        <line x1="42" y1={y} x2="202" y2={y} stroke="#3c250e" strokeWidth="0.9" />
        {[50, 68, 86, 108, 126, 146, 166, 184].map((x) => (
          <path
            key={x}
            d={`M${x} ${y - 4} L${x + 7} ${y - 2.5} L${x} ${y - 1} Z M${x + 10} ${y - 5} L${x + 12} ${y - 1} L${x + 8} ${y - 1} Z`}
            fill="#321e0a"
          />
        ))}
      </g>
    ))}
  </svg>
);

/** Bespoke inline SVG: Pure Gold Apadana Foundation Tablet (DPh) in its Persepolis Stone Coffer */
const ApadanaGoldTabletSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 240 120" className={className} fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="apadanaStone" x1="0" y1="0" x2="240" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6c645a" />
        <stop offset="50%" stopColor="#857b6f" />
        <stop offset="100%" stopColor="#4f4941" />
      </linearGradient>
      <linearGradient id="apadanaGold" x1="48" y1="14" x2="192" y2="106" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#b88424" />
        <stop offset="32%" stopColor="#f9df7b" />
        <stop offset="58%" stopColor="#e4b640" />
        <stop offset="100%" stopColor="#a7721b" />
      </linearGradient>
    </defs>
    {/* Carved Persepolis Limestone Foundation Box */}
    <rect x="20" y="6" width="200" height="108" rx="4" fill="url(#apadanaStone)" stroke="#c8ab68" strokeWidth="1.2" />
    <rect x="32" y="14" width="176" height="92" rx="2" fill="#2c261f" stroke="#9d8d76" strokeWidth="1" />
    {/* Hammered Pure Gold Trilingual Cuneiform Plaque (DPh) */}
    <rect x="44" y="20" width="152" height="80" rx="2" fill="url(#apadanaGold)" stroke="#fff0b3" strokeWidth="1.5" />
    <rect x="50" y="26" width="140" height="68" fill="none" stroke="#8a5e10" strokeWidth="0.9" opacity="0.7" />
    {/* 3 Cuneiform Register Bands: Old Persian, Elamite, Babylonian */}
    {[34, 44, 54, 66, 76, 86].map((y, idx) => (
      <g key={y} opacity={0.78 - (idx % 2) * 0.08}>
        <line x1="56" y1={y} x2="184" y2={y} stroke="#6c4508" strokeWidth="0.75" />
        {[60, 74, 90, 106, 122, 138, 154, 170].map((x) => (
          <path
            key={x}
            d={`M${x} ${y - 4.5} L${x + 6} ${y - 3} L${x} ${y - 1.5} Z M${x + 8} ${y - 5} L${x + 9.5} ${y - 1.2} L${x + 6.8} ${y - 1.2} Z`}
            fill="#4d2e04"
          />
        ))}
      </g>
    ))}
  </svg>
);

const SpearIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M4 20 L18 6" strokeLinecap="round" />
    <path d="M15 5 L20 4 L19 9 Z" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="19.5" r="2" fill="currentColor" stroke="none" />
  </svg>
);

const BowIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M7 4 C14 7 14 17 7 20" strokeLinecap="round" />
    <line x1="7" y1="4" x2="7" y2="20" strokeWidth="1.1" opacity="0.7" />
    <line x1="5" y1="12" x2="20" y2="12" strokeLinecap="round" />
    <path d="M17 9 L21 12 L17 15 Z" fill="currentColor" stroke="none" />
  </svg>
);

const ShieldIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M12 3 L19 6 V12 C19 16.5 15.8 19.8 12 21 C8.2 19.8 5 16.5 5 12 V6 Z" fill="#a61d1c" stroke="#e8c76a" />
    <circle cx="12" cy="11.5" r="2.2" fill="#f3d67d" stroke="none" />
  </svg>
);

const LockIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="5" y="11" width="14" height="10" rx="1.5" />
    <path d="M8 11 V7.5 C8 5 10 3.5 12 3.5 C14 3.5 16 5 16 7.5 V11" />
  </svg>
);

const FlameIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M12 3 C15 7 18 10 18 14.5 C18 18.2 15.3 21 12 21 C8.7 21 6 18.2 6 14.5 C6 11.5 8 8.8 10 7 C9.8 9.2 11 10.5 12 10.5 C12.5 8.2 12.8 5.6 12 3 Z" />
  </svg>
);

const EyeIcon: React.FC<{ active: boolean }> = ({ active }) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M2 12 C5 6.5 9 4.5 12 4.5 C15 4.5 19 6.5 22 12 C19 17.5 15 19.5 12 19.5 C9 19.5 5 17.5 2 12 Z" />
    <circle cx="12" cy="12" r={active ? 3.5 : 2.2} fill={active ? '#ef4444' : 'currentColor'} stroke="none" />
  </svg>
);

const SoundIcon: React.FC<{ muted: boolean }> = ({ muted }) => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4 Z" fill="currentColor" stroke="none" />
    {muted ? (
      <path d="M16.5 9.5 L21 14 M21 9.5 L16.5 14" strokeLinecap="round" />
    ) : (
      <>
        <path d="M16.5 8.5 C18 10 18 14 16.5 15.5" strokeLinecap="round" />
        <path d="M19 6 C21.8 8.8 21.8 15.2 19 18" strokeLinecap="round" />
      </>
    )}
  </svg>
);

const GuideBookIcon: React.FC = () => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7">
    <path d="M3 4.5 C5.5 3.6 8 3.8 10 5 C12 3.8 14.5 3.6 17 4.5 V15.5 C14.5 14.6 12 14.8 10 16 C8 14.8 5.5 14.6 3 15.5 Z" />
    <path d="M10 5 V16" />
  </svg>
);

const ChevronIcon: React.FC<{ dir: 'left' | 'right' }> = ({ dir }) => (
  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
    {dir === 'left' ? (
      <path d="M15 6 L9 12 L15 18" strokeLinecap="square" strokeLinejoin="miter" />
    ) : (
      <path d="M9 6 L15 12 L9 18" strokeLinecap="square" strokeLinejoin="miter" />
    )}
  </svg>
);

type ActiveEngine = BabylonGameEngine | SikayauvatisGameEngine | IndusGameEngine | RoyalRoadGameEngine;

export function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ActiveEngine | null>(null);
  const languageRef = useRef<Language>('en');
  const pendingLaunchRef = useRef<ChapterId | null>(null);

  const [activeChapter, setActiveChapter] = useState<ChapterId>(1);
  const [ch1Done, setCh1Done] = useState<boolean>(() => readCh1Done());
  const [ch2Done, setCh2Done] = useState<boolean>(() => readCh2Done());
  const [ch3Done, setCh3Done] = useState<boolean>(() => readCh3Done());
  const [ch4Done, setCh4Done] = useState<boolean>(() => readCh4Done());
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);
  const [language, setLanguage] = useState<Language>('en');
  const [flagUrl, setFlagUrl] = useState<string>('');
  const [cuneiformUrl, setCuneiformUrl] = useState<string>('');
  const [isTouch, setIsTouch] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const chapterRailRef = useRef<HTMLDivElement | null>(null);

  const ch2Unlocked = ch1Done;
  const ch3Unlocked = ch1Done && ch2Done;
  const ch4Unlocked = ch1Done && ch2Done && ch3Done;

  // Touch joystick tracking
  const joyRef = useRef<HTMLDivElement | null>(null);
  const joyKnobRef = useRef<HTMLDivElement | null>(null);
  const touchPointersRef = useRef<Map<number, 'joy' | { x: number; y: number }>>(new Map());

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  // Initialize isolated 3D WebGL Engine for the selected chapter
  useEffect(() => {
    if (!mountRef.current) return;

    let engine: ActiveEngine;
    if (activeChapter === 1) {
      const ch1 = new BabylonGameEngine(mountRef.current, (nextHud) => {
        if (nextHud.mode === 'fin') {
          saveCh1Done();
          setCh1Done(true);
        }
        setHud({ ...nextHud, chapter: 1 });
      });
      ch1.setLanguage(languageRef.current);
      setFlagUrl(ch1.getFlagDataUrl());
      setCuneiformUrl(ch1.getCuneiformDataUrl());
      engine = ch1;
    } else if (activeChapter === 2) {
      const ch2 = new SikayauvatisGameEngine(mountRef.current, (nextHud) => {
        if (nextHud.mode === 'fin') {
          saveCh2Done();
          setCh2Done(true);
        }
        setHud({ ...nextHud, chapter: 2 });
      });
      ch2.setLanguage(languageRef.current);
      setCuneiformUrl(ch2.getCuneiformDataUrl());
      engine = ch2;
    } else if (activeChapter === 3) {
      const ch3 = new IndusGameEngine(mountRef.current, (nextHud) => {
        if (nextHud.mode === 'fin') {
          saveCh3Done();
          setCh3Done(true);
        }
        setHud({ ...nextHud, chapter: 3 });
      });
      ch3.setLanguage(languageRef.current);
      setCuneiformUrl(ch3.getCuneiformDataUrl());
      engine = ch3;
    } else {
      const ch4 = new RoyalRoadGameEngine(mountRef.current, (nextHud) => {
        if (nextHud.mode === 'fin') {
          saveCh4Done();
          setCh4Done(true);
        }
        setHud({ ...nextHud, chapter: 4 });
      });
      ch4.setLanguage(languageRef.current);
      setCuneiformUrl(ch4.getCuneiformDataUrl());
      engine = ch4;
    }

    engineRef.current = engine;

    if (pendingLaunchRef.current === activeChapter) {
      pendingLaunchRef.current = null;
      engine.startCampaign(0, false);
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [activeChapter]);

  const handleLanguageSwitch = useCallback((lang: Language) => {
    languageRef.current = lang;
    setLanguage(lang);
    engineRef.current?.setLanguage(lang);
  }, []);

  const handleEnterChapter1 = useCallback(() => {
    setShowGuide(false);
    if (activeChapter === 1) {
      engineRef.current?.startCampaign(0, false);
    } else {
      pendingLaunchRef.current = 1;
      setActiveChapter(1);
    }
  }, [activeChapter]);

  const handleEnterChapter2 = useCallback(() => {
    if (!ch2Unlocked) return;
    setShowGuide(false);
    if (activeChapter === 2) {
      engineRef.current?.startCampaign(0, false);
    } else {
      pendingLaunchRef.current = 2;
      setActiveChapter(2);
    }
  }, [activeChapter, ch2Unlocked]);

  const handleEnterChapter3 = useCallback(() => {
    if (!ch3Unlocked) return;
    setShowGuide(false);
    if (activeChapter === 3) {
      engineRef.current?.startCampaign(0, false);
    } else {
      pendingLaunchRef.current = 3;
      setActiveChapter(3);
    }
  }, [activeChapter, ch3Unlocked]);

  const handleEnterChapter4 = useCallback(() => {
    if (!ch4Unlocked) return;
    setShowGuide(false);
    if (activeChapter === 4) {
      engineRef.current?.startCampaign(0, false);
    } else {
      pendingLaunchRef.current = 4;
      setActiveChapter(4);
    }
  }, [activeChapter, ch4Unlocked]);

  const handleScrollChapters = useCallback((visualDeltaX: number) => {
    chapterRailRef.current?.scrollBy({ left: visualDeltaX, behavior: 'smooth' });
  }, []);

  const handleSetFormation = useCallback((f: IndusFormation) => {
    if (activeChapter === 3) {
      (engineRef.current as IndusGameEngine | null)?.setFormation(f);
    }
  }, [activeChapter]);

  const handleStartFull = useCallback(() => {
    if (activeChapter === 2) {
      (engineRef.current as SikayauvatisGameEngine | null)?.startCampaign(0, true, false);
    } else if (activeChapter === 3) {
      (engineRef.current as IndusGameEngine | null)?.startCampaign(0, true);
    } else if (activeChapter === 4) {
      (engineRef.current as RoyalRoadGameEngine | null)?.startCampaign(0, true);
    } else {
      engineRef.current?.startCampaign(0, false);
    }
  }, [activeChapter]);

  const handleReplayChapter2 = useCallback(() => {
    (engineRef.current as SikayauvatisGameEngine | null)?.startCampaign(0, false, false);
  }, []);

  const handleReplayChapter3 = useCallback(() => {
    (engineRef.current as IndusGameEngine | null)?.startCampaign(0, false);
  }, []);

  const handleReplayChapter4 = useCallback(() => {
    (engineRef.current as RoyalRoadGameEngine | null)?.startCampaign(0, false);
  }, []);

  const handleRestartCheckpoint = useCallback(() => {
    if (activeChapter === 2) {
      (engineRef.current as SikayauvatisGameEngine | null)?.startCampaign(hud.checkpointIndex, true, true);
    } else {
      engineRef.current?.startCampaign(hud.checkpointIndex, true);
    }
  }, [activeChapter, hud.checkpointIndex]);

  const handleResume = useCallback(() => {
    engineRef.current?.resumeGame();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pauseGame();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleReturnToTitle = useCallback(() => {
    engineRef.current?.returnToTitle();
    if (activeChapter !== 1) {
      setActiveChapter(1);
    }
  }, [activeChapter]);

  const handleSkipIntro = useCallback(() => {
    if (activeChapter === 2) {
      (engineRef.current as SikayauvatisGameEngine | null)?.skipIntro();
    } else if (activeChapter === 3) {
      (engineRef.current as IndusGameEngine | null)?.skipIntro();
    } else if (activeChapter === 4) {
      (engineRef.current as RoyalRoadGameEngine | null)?.skipIntro();
    }
  }, [activeChapter]);

  // Mobile touch look & joystick handlers
  const updateJoyFromClient = (clientX: number, clientY: number) => {
    const joy = joyRef.current;
    const knob = joyKnobRef.current;
    if (!joy || !knob) return;
    const r = joy.getBoundingClientRect();
    const dx = clientX - (r.left + r.width / 2);
    const dy = clientY - (r.top + r.height / 2);
    const mag = Math.min(1, Math.hypot(dx, dy) / 48);
    const ang = Math.atan2(dy, dx);
    const jx = Math.cos(ang) * mag;
    const jy = Math.sin(ang) * mag;
    knob.style.transform = `translate(${jx * 36}px, ${jy * 36}px)`;
    engineRef.current?.setTouchJoystick(jx, jy);
  };

  const handleTouchOverlayDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch' || hud.mode !== 'play') return;
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    if (target.closest('[data-joy]')) {
      touchPointersRef.current.set(e.pointerId, 'joy');
      updateJoyFromClient(e.clientX, e.clientY);
    } else {
      touchPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
  };

  const handleTouchOverlayMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const tracked = touchPointersRef.current.get(e.pointerId);
    if (!tracked) return;
    if (tracked === 'joy') {
      updateJoyFromClient(e.clientX, e.clientY);
    } else {
      engineRef.current?.addTouchLook(e.clientX - tracked.x, e.clientY - tracked.y);
      tracked.x = e.clientX;
      tracked.y = e.clientY;
    }
  };

  const handleTouchOverlayUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const tracked = touchPointersRef.current.get(e.pointerId);
    if (tracked === 'joy') {
      engineRef.current?.setTouchJoystick(0, 0);
      if (joyKnobRef.current) joyKnobRef.current.style.transform = 'translate(0px, 0px)';
    }
    touchPointersRef.current.delete(e.pointerId);
  };

  const str = STRINGS[language];
  const ch2Str = SIKAYAUVATIS_STRINGS[language];
  const ch3Str = INDUS_STRINGS[language];
  const ch4Str = ROYAL_ROAD_STRINGS[language];
  const menuStr = EMPIRE_MENU[language];
  const isFa = language === 'fa';
  const isCh1 = activeChapter === 1;
  const isCh2 = activeChapter === 2;
  const isCh3 = activeChapter === 3;
  const isCh4 = activeChapter === 4;
  const langFont = isFa ? 'font-persian' : '';

  const activeControlsHint = isCh4
    ? ch4Str.controlsHint
    : isCh3
      ? ch3Str.controlsHint
      : isCh2
        ? ch2Str.controlsHint
        : str.controlsHint;
  const activeObjectives = isCh4
    ? ch4Str.objectives
    : isCh3
      ? ch3Str.objectives
      : isCh2
        ? ch2Str.objectives
        : str.objectives;
  const activeBossName = isCh3 ? ch3Str.bossName : isCh2 ? ch2Str.bossName : str.bossName;
  const activeBossPhases = isCh3 ? ch3Str.bossPhases : isCh2 ? ch2Str.bossPhases : str.bossPhases;

  const hitColor =
    hud.hitMarker === 'stealth' || hud.hitMarker === 'guardBreak'
      ? '#ffe078'
      : hud.hitMarker === 'crit'
        ? '#ff9d3b'
        : hud.hitMarker === 'blocked'
          ? '#6eb2ff'
          : '#ffffff';

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-[#070b1f] text-[#f2d98d] ${langFont}`}
      onPointerDown={handleTouchOverlayDown}
      onPointerMove={handleTouchOverlayMove}
      onPointerUp={handleTouchOverlayUp}
      onPointerCancel={handleTouchOverlayUp}
    >
      {/* Isolated WebGL Viewport Container */}
      <div ref={mountRef} className="fixed inset-0 w-full h-full z-0" />

      {/* Damage / Golden Liberation Flash Vignette */}
      <div
        className="fixed inset-0 z-10 pointer-events-none transition-opacity duration-100"
        style={{
          opacity: hud.hitFlash,
          background: hud.hitFlashGold
            ? 'radial-gradient(circle, transparent 35%, rgba(255, 212, 118, 0.72) 100%)'
            : 'radial-gradient(circle, transparent 42%, rgba(168, 18, 18, 0.78) 100%)',
        }}
      />

      {/* Subtle Stealth Shadow Rim when crouching or in darkness */}
      {hud.mode === 'play' && (hud.sneaking || (isCh2 && hud.inShadow)) && (
        <div
          className="fixed inset-0 z-10 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, transparent 58%, rgba(4, 8, 22, 0.58) 100%)',
          }}
        />
      )}

      {/* Animated Achaemenid Empire Expansion Map (Chapter I End Finale) */}
      {isCh1 && (
        <EmpireMapCanvas
          visible={hud.mapVisible}
          mapTime={hud.mapTime}
          language={language}
          flagDataUrl={flagUrl}
        />
      )}

      {/* Animated Scylax of Caryanda Voyage Map (Chapter III Indus Finale) */}
      {isCh3 && (
        <IndusMapCanvas
          visible={Boolean(hud.indusMapVisible)}
          mapTime={hud.indusMapTime ?? 0}
          language={language}
        />
      )}

      {/* Animated Achaemenid Royal Road Susa -> Sardis Map (Chapter IV Prologue) */}
      {isCh4 && (
        <RoyalRoadMapCanvas
          visible={Boolean(hud.royalMapVisible)}
          mapTime={hud.royalMapTime ?? 0}
          language={language}
        />
      )}

      {/* ==================================================================== */}
      {/* ACTIVE GAMEPLAY HUD (Low-Occlusion Perimeter Clusters, zero blur)    */}
      {/* ==================================================================== */}
      {hud.mode === 'play' && (
        <div className="fixed inset-0 z-10 pointer-events-none">
          {/* Top-Left: Vitality, Stamina, Detection, Arsenal & Allies */}
          <div className="absolute top-4 left-4 flex flex-col gap-2 w-[min(278px,48vw)] bg-[#080d22]/82 border border-[#d9b252]/35 px-3.5 py-2.5">
            {/* Vitality */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-[11px] tracking-widest text-[#e9d292]">
                <span className={isFa ? '' : 'font-display'}>{str.hud.health}</span>
                <span className="tabular-nums font-semibold">
                  {hud.hp}/{hud.maxHp}
                </span>
              </div>
              <div className="h-2 w-full bg-[#1a0d0b] border border-[#d9b252]/50">
                <div
                  className="h-full transition-transform duration-100 origin-left"
                  style={{
                    transform: `scaleX(${Math.max(0, hud.hp / hud.maxHp)})`,
                    background: 'linear-gradient(90deg, #8b1e1b 0%, #d4422a 55%, #e6a944 100%)',
                  }}
                />
              </div>
            </div>

            {/* Stamina (Sprinting & Shield Block OR Horse Stamina in Chapter IV) */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-[10px] tracking-wider text-[#cfc198]">
                <span className={isFa ? '' : 'font-display'}>
                  {isCh4
                    ? ch4Str.hud.horseStamina
                    : (isCh2 || isCh3) && hud.blocking
                      ? isCh3
                        ? ch3Str.hud.blocking
                        : ch2Str.hud.blocking
                      : str.hud.stamina}
                </span>
                <span className="tabular-nums">{isCh4 ? hud.horseStamina ?? hud.stamina : hud.stamina}%</span>
              </div>
              <div className="h-1.5 w-full bg-[#0d1428] border border-[#d9b252]/35">
                <div
                  className="h-full origin-left"
                  style={{
                    transform: `scaleX(${Math.max(
                      0,
                      (isCh4 ? hud.horseStamina ?? hud.stamina : hud.stamina) /
                        (isCh4 ? hud.horseMaxStamina ?? 100 : hud.maxStamina)
                    )})`,
                    background: isCh4
                      ? 'linear-gradient(90deg, #b87a1d 0%, #f7d66b 100%)'
                      : (isCh2 || isCh3) && hud.blocking
                        ? 'linear-gradient(90deg, #b98324 0%, #ffe07d 100%)'
                        : 'linear-gradient(90deg, #2d7d6e 0%, #65c9a8 100%)',
                  }}
                />
              </div>
            </div>

            {isCh4 ? (
              <>
                {/* Chapter IV: Speed, Distance to Sardis & Weather/Branch */}
                <div className="flex items-center justify-between pt-1 text-[11px] text-[#f2dfaa] tabular-nums">
                  <span>
                    {ch4Str.hud.speed}: <strong className="text-[#ffe28a]">{hud.speedKmh ?? 0}</strong> {ch4Str.hud.kmh}
                  </span>
                  <span className="text-[#d9b252]/40">·</span>
                  <span>
                    {ch4Str.hud.distanceLabel}:{' '}
                    <strong className="text-[#ffe28a]">
                      {Math.max(0, (hud.totalDistance ?? 1548) - (hud.distanceDone ?? 0))}
                    </strong>
                    {ch4Str.hud.sardisRemaining}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-[#d9b252]/25 text-xs text-[#f2dfaa] gap-1.5">
                  <div className="flex items-center gap-1" title="Persian Bow (Q / RMB)">
                    <BowIcon />
                    <span className="tabular-nums font-bold text-[#ffe28a]">{hud.arrows ?? 0}</span>
                  </div>
                  <span className="text-[#d9b252]/40">·</span>
                  <span className="text-[11px] text-[#e8d49b]">
                    {ch4Str.hud.relays}: <strong className="text-[#ffe28a]">{hud.relayIndex ?? 0}/{hud.relaysTotal ?? 3}</strong>
                  </span>
                  <span className="text-[#d9b252]/40">·</span>
                  <span className="text-[11px] text-[#f6d97e] tabular-nums">
                    {ch4Str.hud.darics}: <strong>{hud.daricCount ?? 0}</strong>
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] tracking-wider text-[#d9c48c] pt-0.5">
                  <span>{ch4Str.hud.weather[hud.weather ?? 'clear']}</span>
                  <span className={hud.hornReady ? 'text-[#8be0a4] font-semibold' : 'text-[#8c816c]'}>
                    {hud.hornReady ? `[F] ${ch4Str.hud.hornBtn}` : ch4Str.hud.branch[hud.routeBranch ?? 'main']}
                  </span>
                </div>
              </>
            ) : isCh3 ? (
              <>
                {/* Chapter III: Indus Valley — Arrows, Fire Arrows, Vanguard Immortals & Elephants Routed */}
                <div className="flex items-center justify-between pt-1.5 border-t border-[#d9b252]/25 text-xs text-[#f2dfaa] gap-1.5">
                  <div className="flex items-center gap-1" title="Persian Bow (Q)">
                    <BowIcon />
                    <span className="tabular-nums font-bold text-[#ffe28a]">{hud.arrows ?? 0}</span>
                  </div>
                  <span className="text-[#d9b252]/40">·</span>
                  <div
                    className={`flex items-center gap-1 ${
                      (hud.fireArrows ?? 0) > 0 ? 'text-[#ff9c42]' : 'text-[#9c8c6c]'
                    }`}
                    title="Fire Arrows (Ignite at Brazier [E])"
                  >
                    <FlameIcon />
                    <span className="tabular-nums font-bold">
                      {hud.fireArrows ?? 0}/{hud.maxFireArrows ?? 5}
                    </span>
                  </div>
                  <span className="text-[#d9b252]/40">·</span>
                  <div className="flex items-center gap-1">
                    <ShieldIcon />
                    <span
                      className={`tabular-nums font-bold ${
                        hud.alliesAlive <= 2 ? 'text-[#f87171]' : 'text-[#ffe28a]'
                      }`}
                    >
                      {hud.alliesAlive}/{hud.alliesTotal}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[10px] tracking-wider text-[#d9c48c] pt-0.5 tabular-nums">
                  <span>
                    {ch3Str.hud.elephants}:{' '}
                    <strong className="text-[#ffe28a]">
                      {hud.elephantsRouted ?? 0}/{hud.elephantsTotal ?? 6}
                    </strong>
                  </span>
                  <span className={hud.lockedTarget ? 'text-[#ffe078] font-semibold' : hud.hornReady ? 'text-[#8be0a4] font-semibold' : 'text-[#8c816c]'}>
                    {hud.lockedTarget
                      ? ch3Str.hud.locked
                      : hud.hornReady
                        ? `[F] ${ch3Str.hud.hornBtn}`
                        : ch3Str.hud.formationShort[hud.formation ?? 'shield']}
                  </span>
                </div>
              </>
            ) : (
              <>
                {/* Stealth Detection & Shadow State Bar (Ch1 & Ch2) */}
                <div className="flex items-center gap-2 pt-0.5">
                  <span className={hud.alerted ? 'text-[#ef4444]' : isCh2 && hud.inShadow ? 'text-[#89a6e8]' : 'text-[#e8c76a]'}>
                    <EyeIcon active={hud.alerted} />
                  </span>
                  <div className="flex-1 h-1.5 bg-[#0c1020] border border-[#d9b252]/35">
                    <div
                      className="h-full origin-left"
                      style={{
                        transform: `scaleX(${hud.alerted ? 1 : hud.detection})`,
                        background: hud.alerted ? '#dc2626' : '#f4e6be',
                      }}
                    />
                  </div>
                  <span className="text-[10px] tracking-wider text-[#e8d49b] min-w-[50px] text-right">
                    {isCh2 && hud.lockedTarget
                      ? ch2Str.hud.locked
                      : hud.alerted
                        ? str.hud.alerted
                        : isCh2
                          ? hud.inShadow
                            ? ch2Str.hud.inShadow
                            : ch2Str.hud.lit
                          : hud.mounted
                            ? str.hud.mounted
                            : hud.sneaking
                              ? str.hud.crouched
                              : hud.sprinting
                                ? str.hud.sprint
                                : ''}
                  </span>
                </div>

                {/* Weapons & Allies (clean unboxed tabular metadata) */}
                <div className="flex items-center justify-between pt-1.5 border-t border-[#d9b252]/25 text-xs text-[#f2dfaa] gap-1.5">
                  {isCh2 && (
                    <>
                      <div className="flex items-center gap-1" title="Persian Bow (Q)">
                        <BowIcon />
                        <span className="tabular-nums font-bold text-[#ffe28a]">{hud.arrows ?? 0}</span>
                      </div>
                      <span className="text-[#d9b252]/40">·</span>
                    </>
                  )}
                  <div className="flex items-center gap-1">
                    <SpearIcon />
                    {!isCh2 && <span className={isFa ? '' : 'font-display text-[11px]'}>{str.hud.spears}</span>}
                    <span className="tabular-nums font-bold text-[#ffe28a]">
                      {hud.spears}/{hud.maxSpears}
                    </span>
                  </div>
                  <span className="text-[#d9b252]/40">·</span>
                  <div className="flex items-center gap-1">
                    <ShieldIcon />
                    <span className={isFa ? '' : 'font-display text-[11px]'}>
                      {isCh2 ? ch2Str.hud.nobles : str.hud.immortals}
                    </span>
                    <span
                      className={`tabular-nums font-bold ${
                        hud.alliesAlive <= 2 ? 'text-[#f87171]' : 'text-[#ffe28a]'
                      }`}
                    >
                      {hud.alliesAlive}/{hud.alliesTotal}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Top-Center: Active War Elephant HP & Panic Meter (Chapter III — Act II Elephants) */}
          {isCh3 && !hud.bossVisible && hud.elephantPanic !== undefined && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[min(410px,68vw)] bg-[#140e08]/88 border border-[#e3b84c]/55 px-4 py-2 text-center">
              <div className="flex items-center justify-between text-xs tracking-widest text-[#f6dc8d] mb-1">
                <span className={isFa ? 'font-bold' : 'font-display font-bold'}>
                  {hud.elephantLabel ?? ch3Str.hud.elephants}
                </span>
                <span
                  className={`text-[11px] font-bold tabular-nums ${
                    hud.elephantStampeding ? 'text-[#ff7043]' : 'text-[#f5c75d]'
                  }`}
                >
                  {hud.elephantStampeding
                    ? ch3Str.hud.stampedeLabel
                    : `${ch3Str.hud.panicLabel}: ${hud.elephantPanic}%`}
                </span>
              </div>
              {hud.elephantHp !== undefined && hud.elephantMaxHp !== undefined && (
                <div className="h-1.5 w-full bg-[#1f120b] border border-[#e3b84c]/45 mb-1.5">
                  <div
                    className="h-full origin-left transition-transform duration-100"
                    style={{
                      transform: `scaleX(${Math.max(0, hud.elephantHp / Math.max(1, hud.elephantMaxHp))})`,
                      background: 'linear-gradient(90deg, #7c2d12, #d97706)',
                    }}
                  />
                </div>
              )}
              <div className="h-2 w-full bg-[#1a0d0a] border border-[#ff9c42]/60">
                <div
                  className="h-full origin-left transition-transform duration-100"
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(1, hud.elephantPanic / 100))})`,
                    background: hud.elephantStampeding
                      ? 'linear-gradient(90deg, #dc2626, #fde047)'
                      : 'linear-gradient(90deg, #c2410c, #f59e0b, #fef08a)',
                  }}
                />
              </div>
            </div>
          )}

          {/* Top-Center: Boss Bar & Telegraphs */}
          {hud.bossVisible && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-[min(460px,70vw)] bg-[#0b102c]/88 border border-[#e3b84c]/55 px-4 py-2.5 text-center">
              <div className="flex items-center justify-between text-xs tracking-widest text-[#f6dc8d] mb-1.5">
                <span className={isFa ? 'font-bold' : 'font-display font-bold'}>{activeBossName}</span>
                <span className="text-[#c9b785] text-[11px]">{activeBossPhases[hud.bossPhase - 1]}</span>
              </div>
              <div className="h-2.5 w-full bg-[#150c24] border border-[#e3b84c]/60">
                <div
                  className="h-full origin-left transition-transform duration-100"
                  style={{
                    transform: `scaleX(${Math.max(0, hud.bossHp / hud.bossMaxHp)})`,
                    background: isCh3
                      ? hud.bossPhase === 1
                        ? 'linear-gradient(90deg, #8b3a12, #d97706, #f7d66b)'
                        : 'linear-gradient(90deg, #8b1e1b, #e6492d, #f5b942)'
                      : isCh2
                        ? hud.bossPhase === 3
                          ? 'linear-gradient(90deg, #9b1c1c, #ff7b1c)'
                          : 'linear-gradient(90deg, #3b1854, #8b3dc2, #e8a448)'
                        : hud.bossPhase === 3
                          ? 'linear-gradient(90deg, #9b1c1c, #f59e0b)'
                          : 'linear-gradient(90deg, #214099, #8c6be8, #e8c76a)',
                  }}
                />
              </div>
              {/* Royal War Elephant Live Panic Meter inside Boss Bar (Phase I) */}
              {isCh3 && hud.bossPhase === 1 && hud.elephantPanic !== undefined && (
                <div className="mt-1.5">
                  <div className="flex justify-between text-[10px] tracking-wider text-[#f6d27a] mb-0.5 tabular-nums">
                    <span>{ch3Str.hud.panicLabel}</span>
                    <span>
                      {hud.elephantStampeding ? ch3Str.hud.stampedeLabel : `${hud.elephantPanic}%`}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1b0e08] border border-[#ff9c42]/55">
                    <div
                      className="h-full origin-left transition-transform duration-100"
                      style={{
                        transform: `scaleX(${Math.max(0, Math.min(1, hud.elephantPanic / 100))})`,
                        background: 'linear-gradient(90deg, #b91c1c, #f59e0b, #fde047)',
                      }}
                    />
                  </div>
                </div>
              )}
              <div className="mt-1.5 text-[11px] tracking-wider font-semibold min-h-[16px]">
                {hud.bossTelegraph ? (
                  <span className="text-[#ff9c42]">{hud.bossTelegraph}</span>
                ) : hud.bossBroken ? (
                  <span className="text-[#fde047]">{str.bossBrokenText}</span>
                ) : hud.bossGuarding ? (
                  <span className="text-[#b89eff]">{isCh2 ? ch2Str.bossSmokeText : str.bossGuardText}</span>
                ) : null}
              </div>
            </div>
          )}

          {/* Top-Right: Act Objective + Mute, Pause & Main Menu Controls */}
          <div className="absolute top-4 right-4 flex items-center gap-2.5 pointer-events-auto">
            <div className="hidden sm:block text-right bg-[#080d22]/80 border border-[#d9b252]/35 px-3 py-1.5">
              <div className={`${isFa ? 'text-xs font-semibold' : 'font-display text-xs tracking-wider'} text-[#f5da8b]`}>
                {activeObjectives[hud.objectiveIndex]}
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleMute}
              title={hud.muted ? 'Unmute (M)' : 'Mute (M)'}
              className="w-9 h-9 flex items-center justify-center bg-[#080d22]/85 border border-[#d9b252]/45 text-[#f2d98d] hover:bg-[#16234d] transition-colors cursor-pointer"
            >
              <SoundIcon muted={hud.muted} />
            </button>
            <button
              type="button"
              onClick={handlePause}
              title="Pause (Esc)"
              className={`h-9 px-3 flex items-center justify-center bg-[#080d22]/85 border border-[#d9b252]/45 text-[#f2d98d] hover:bg-[#16234d] transition-colors text-xs ${
                isFa ? 'font-persian' : 'font-display tracking-wider'
              } cursor-pointer whitespace-nowrap`}
            >
              {isFa ? 'مکث' : 'II'}
            </button>
            <button
              type="button"
              onClick={handleReturnToTitle}
              title={str.mainMenuBtn}
              className={`h-9 px-3 flex items-center justify-center bg-[#080d22]/85 border border-[#d9b252]/45 text-[#f2d98d] hover:bg-[#16234d] transition-colors text-xs ${
                isFa ? 'font-persian' : 'font-display tracking-wider'
              } cursor-pointer whitespace-nowrap`}
            >
              {str.mainMenuShort}
            </button>
          </div>

          {/* Minimal Center Aim Crosshair & Hitmarker */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
            {(isCh2 || isCh3) && hud.lockedTarget && (
              <svg viewBox="0 0 36 36" className="w-9 h-9 absolute" fill="none" stroke="#ffd86b" strokeWidth="1.6">
                <path d="M9 4 H4 V9" />
                <path d="M27 4 H32 V9" />
                <path d="M9 32 H4 V27" />
                <path d="M27 32 H32 V27" />
              </svg>
            )}
            <div
              className="w-1.5 h-1.5 rotate-45 border border-[#f5da8b]/85 bg-[#f5da8b]/45"
              style={{
                transform: hud.hitMarker !== 'none' ? 'rotate(45deg) scale(1.6)' : 'rotate(45deg)',
                borderColor: (isCh2 || isCh3) && hud.lockedTarget && hud.hitMarker === 'none' ? '#ffe078' : hitColor,
                transition: 'transform 100ms ease-out',
              }}
            />
            {hud.hitMarker !== 'none' && (
              <svg viewBox="0 0 28 28" className="w-7 h-7 absolute" stroke={hitColor} strokeWidth="2">
                <line x1="4" y1="4" x2="9" y2="9" />
                <line x1="24" y1="4" x2="19" y2="9" />
                <line x1="4" y1="24" x2="9" y2="19" />
                <line x1="24" y1="24" x2="19" y2="19" />
              </svg>
            )}
          </div>

          {/* Contextual Torch Extinguish Prompt (Chapter II) */}
          {isCh2 && hud.canExtinguishTorch && (
            <div className="absolute top-[63%] left-1/2 -translate-x-1/2 text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#080d22]/85 border border-[#e3b84c]/55 text-[#ffe494] text-xs tracking-wider">
                <FlameIcon />
                <span>{ch2Str.hud.extinguishPrompt}</span>
              </div>
            </div>
          )}

          {/* Contextual Brazier Fire Arrow Ignition Prompt (Chapter III) */}
          {isCh3 && hud.canIgniteBrazier && (
            <div className="absolute top-[63%] left-1/2 -translate-x-1/2 text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#1b0f06]/90 border border-[#ff9c42]/75 text-[#ffe19c] text-xs font-semibold tracking-wider">
                <FlameIcon />
                <span>{ch3Str.hud.ignitePrompt}</span>
              </div>
            </div>
          )}

          {/* Contextual Chaparkhaneh Flying Horse Swap Prompt (Chapter IV) */}
          {isCh4 && hud.canSwapHorse && (
            <div className="absolute top-[63%] left-1/2 -translate-x-1/2 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#161006]/90 border border-[#f5c75d]/80 text-[#ffe899] text-sm font-bold tracking-wider">
                <span>{ch4Str.hud.swapPrompt}</span>
              </div>
            </div>
          )}

          {/* Contextual Route Fork Sign Banner (Chapter IV) */}
          {isCh4 && hud.forkAhead && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 text-center w-[min(640px,90vw)]">
              <div className="px-4 py-1.5 bg-[#0a1026]/86 border border-[#e3b84c]/60 text-[#f8de8b] text-xs sm:text-sm font-semibold">
                {ch4Str.hud.forkPrompt}
              </div>
            </div>
          )}

          {/* Center Tactical Callout */}
          {hud.calloutVisible && (
            <div className="absolute top-[56%] left-1/2 -translate-x-1/2 text-center">
              <div
                className={`${isFa ? 'text-sm font-bold' : 'font-display text-xs tracking-[0.22em] font-bold'} text-[#ffe184] px-3 py-1 bg-[#080d22]/75 border border-[#e3b84c]/40`}
                style={{ textShadow: '0 2px 8px #000' }}
              >
                {hud.callout}
              </div>
            </div>
          )}

          {/* Chapter III Tactical Immortals Formation Bar (Desktop bottom-center) */}
          {isCh3 && !isTouch && (
            <div
              className={`absolute left-1/2 -translate-x-1/2 pointer-events-auto flex items-center gap-1.5 bg-[#090e22]/85 border border-[#d9b252]/40 p-1 ${
                !hud.pointerLocked ? 'bottom-12' : 'bottom-4'
              }`}
              dir={isFa ? 'rtl' : 'ltr'}
            >
              {(['shield', 'split', 'charge'] as IndusFormation[]).map((fm) => {
                const active = (hud.formation ?? 'shield') === fm;
                return (
                  <button
                    key={fm}
                    type="button"
                    onClick={() => handleSetFormation(fm)}
                    className={`px-3 py-1 text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                      isFa ? 'font-persian font-semibold' : 'font-display tracking-wider font-semibold'
                    } ${
                      active
                        ? 'bg-[#e3b84c] text-[#140e04]'
                        : 'text-[#e5d29c] hover:bg-[#172347] hover:text-[#fff3cc]'
                    }`}
                  >
                    {ch3Str.hud.formations[fm]}
                  </button>
                );
              })}
            </div>
          )}

          {/* Pointer-lock subtle reminder (desktop only, vanishes once locked) */}
          {!isTouch && !hud.pointerLocked && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-[#d6c596]/85 tracking-wide bg-[#080d22]/70 px-3 py-1 border border-[#d9b252]/25">
              {str.clickToLook}
            </div>
          )}

          {/* Touch Controls for Mobile / Tablet */}
          {isTouch && (
            <div className="pointer-events-auto">
              <div
                ref={joyRef}
                data-joy="true"
                className="fixed left-5 bottom-6 w-28 h-28 rounded-full border-2 border-[#e8c76a]/60 bg-[#080d22]/55"
              >
                <div ref={joyKnobRef} className="absolute left-9 top-9 w-10 h-10 rounded-full bg-[#e8c76a]/80" />
              </div>
              <div className="fixed right-5 bottom-6 flex flex-col items-end gap-2.5">
                <div className="flex gap-2">
                  {isCh2 && hud.canExtinguishTorch && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        (engineRef.current as SikayauvatisGameEngine | null)?.triggerExtinguishNearestTorch();
                      }}
                      className="w-14 h-14 rounded-full border border-[#f5c75d] bg-[#2a1a0d]/90 text-[#ffe088] flex items-center justify-center"
                    >
                      <FlameIcon />
                    </button>
                  )}
                  {isCh3 && hud.canIgniteBrazier && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        (engineRef.current as IndusGameEngine | null)?.triggerIgniteBrazier();
                      }}
                      className="w-14 h-14 rounded-full border border-[#ff9c42] bg-[#2c1507]/92 text-[#ffe088] flex items-center justify-center"
                    >
                      <FlameIcon />
                    </button>
                  )}
                  {(isCh2 || isCh3) && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        (engineRef.current as SikayauvatisGameEngine | IndusGameEngine | null)?.toggleTargetLock();
                      }}
                      className={`w-14 h-14 rounded-full border border-[#e8c76a]/80 text-xs ${
                        isFa ? 'font-persian' : 'font-display'
                      } ${
                        hud.lockedTarget ? 'bg-[#e8c76a] text-[#140e04] font-bold' : 'bg-[#080d22]/80 text-[#f2d98d]'
                      }`}
                    >
                      {ch2Str.hud.lockBtn}
                    </button>
                  )}
                  {isCh3 && (
                    <>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          const order: IndusFormation[] = ['shield', 'split', 'charge'];
                          const cur = hud.formation ?? 'shield';
                          const next = order[(order.indexOf(cur) + 1) % order.length];
                          handleSetFormation(next);
                        }}
                        className={`w-14 h-14 rounded-full border border-[#e8c76a]/85 bg-[#121a3a]/88 text-[#ffe28a] text-[10px] font-bold ${
                          isFa ? 'font-persian' : 'font-display'
                        }`}
                      >
                        {ch3Str.hud.formationShort[hud.formation ?? 'shield']}
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          (engineRef.current as IndusGameEngine | null)?.triggerKarnaHorn();
                        }}
                        className={`w-14 h-14 rounded-full border border-[#e8c76a]/80 text-xs ${
                          isFa ? 'font-persian' : 'font-display'
                        } ${hud.hornReady ? 'bg-[#a61d1c] text-[#ffe89a]' : 'bg-[#080d22]/80 text-[#7d735e]'}`}
                      >
                        {ch3Str.hud.hornBtn}
                      </button>
                    </>
                  )}
                  {isCh4 && hud.canSwapHorse && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        (engineRef.current as RoyalRoadGameEngine | null)?.triggerHorseSwap();
                      }}
                      className="w-16 h-14 rounded-full border-2 border-[#f5c75d] bg-[#2a1a0d]/92 text-[#ffe088] font-bold text-xs"
                    >
                      {isFa ? 'تعویض' : 'SWAP'}
                    </button>
                  )}
                  {isCh4 && (
                    <>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          (engineRef.current as RoyalRoadGameEngine | null)?.triggerHorn();
                        }}
                        className={`w-14 h-14 rounded-full border border-[#e8c76a]/80 text-xs ${
                          isFa ? 'font-persian' : 'font-display'
                        } ${hud.hornReady ? 'bg-[#a61d1c] text-[#ffe89a]' : 'bg-[#080d22]/80 text-[#7d735e]'}`}
                      >
                        {ch4Str.hud.hornBtn}
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          (engineRef.current as RoyalRoadGameEngine | null)?.triggerJump();
                        }}
                        className={`w-14 h-14 rounded-full border border-[#e8c76a]/80 bg-[#080d22]/85 text-[#f2d98d] text-xs ${
                          isFa ? 'font-persian' : 'font-display'
                        }`}
                      >
                        {ch4Str.hud.jumpBtn}
                      </button>
                    </>
                  )}
                  {!isCh3 && !isCh4 && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        engineRef.current?.toggleTouchSneak();
                      }}
                      className={`w-14 h-14 rounded-full border border-[#e8c76a]/70 text-xs ${
                        isFa ? 'font-persian' : 'font-display'
                      } ${
                        hud.sneaking ? 'bg-[#e8c76a] text-[#140e04]' : 'bg-[#080d22]/80 text-[#f2d98d]'
                      }`}
                    >
                      {str.hud.stealth}
                    </button>
                  )}
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      engineRef.current?.setTouchSprint(true);
                    }}
                    onPointerUp={() => engineRef.current?.setTouchSprint(false)}
                    onPointerCancel={() => engineRef.current?.setTouchSprint(false)}
                    className={`w-14 h-14 rounded-full border border-[#e8c76a]/70 bg-[#080d22]/80 text-[#f2d98d] text-xs ${
                      isFa ? 'font-persian' : 'font-display'
                    }`}
                  >
                    {str.hud.sprint}
                  </button>
                </div>
                <div className="flex gap-2.5">
                  {(isCh2 || isCh3) && (
                    <>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          (engineRef.current as SikayauvatisGameEngine | IndusGameEngine | null)?.setTouchBlock(true);
                        }}
                        onPointerUp={() =>
                          (engineRef.current as SikayauvatisGameEngine | IndusGameEngine | null)?.setTouchBlock(false)
                        }
                        onPointerCancel={() =>
                          (engineRef.current as SikayauvatisGameEngine | IndusGameEngine | null)?.setTouchBlock(false)
                        }
                        className={`w-14 h-14 rounded-full border-2 border-[#e8c76a] flex items-center justify-center ${
                          hud.blocking ? 'bg-[#a61d1c] text-white' : 'bg-[#080d22]/85 text-[#f2d98d]'
                        }`}
                      >
                        <ShieldIcon />
                      </button>
                      <button
                        type="button"
                        onPointerDown={(e) => {
                          e.preventDefault();
                          (engineRef.current as SikayauvatisGameEngine | IndusGameEngine | null)?.triggerBowShot();
                        }}
                        className={`w-14 h-14 rounded-full border-2 text-[#f8e4a0] flex flex-col items-center justify-center text-xs ${
                          isCh3 && (hud.fireArrows ?? 0) > 0
                            ? 'bg-[#7c2d12]/92 border-[#ff9c42]'
                            : 'bg-[#3d1c5a]/90 border-[#e8c76a]'
                        }`}
                      >
                        <BowIcon />
                        <span className="tabular-nums text-[10px]">
                          {isCh3 && (hud.fireArrows ?? 0) > 0 ? `🔥${hud.fireArrows}` : hud.arrows ?? 0}
                        </span>
                      </button>
                    </>
                  )}
                  {isCh4 ? (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        (engineRef.current as RoyalRoadGameEngine | null)?.triggerBowShot();
                      }}
                      className="w-15 h-15 rounded-full bg-[#3d1c5a]/90 border-2 border-[#e8c76a] text-[#f8e4a0] flex flex-col items-center justify-center text-xs"
                    >
                      <BowIcon />
                      <span className="tabular-nums text-[10px]">{hud.arrows ?? 0}</span>
                    </button>
                  ) : !isCh3 ? (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        engineRef.current?.triggerSpearThrow();
                      }}
                      className="w-15 h-15 rounded-full bg-[#184299]/90 border-2 border-[#e8c76a] text-[#f8e4a0] flex flex-col items-center justify-center text-xs"
                    >
                      <SpearIcon />
                      <span className="tabular-nums text-[10px]">{hud.spears}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      engineRef.current?.triggerSwordAttack();
                    }}
                    className={`w-16 h-16 rounded-full bg-gradient-to-b from-[#f3d27a] to-[#c4902a] text-[#1a1104] ${
                      isFa ? 'font-persian' : 'font-display'
                    } font-bold text-sm`}
                  >
                    {isFa ? 'ضربه' : 'STRIKE'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* HISTORICAL NARRATION SUBTITLES (Intro, Play, Kill & Ending)          */}
      {/* ==================================================================== */}
      {(hud.mode === 'intro' || hud.mode === 'play' || hud.mode === 'kill' || hud.mode === 'end') &&
        hud.captionVisible &&
        !hud.mapVisible && (
          <div className="fixed left-1/2 bottom-16 sm:bottom-20 -translate-x-1/2 z-20 w-[min(780px,92vw)] text-center pointer-events-none">
            <p
              className={`${
                isFa
                  ? 'text-lg sm:text-xl leading-relaxed font-semibold'
                  : 'font-narrative text-xl sm:text-2xl leading-snug font-semibold'
              } text-[#fff4d8] px-5 py-2.5 bg-[#070b1d]/78 border-y border-[#e3b84c]/35`}
              style={{ textShadow: '0 2px 10px rgba(0,0,0,0.95)' }}
            >
              {hud.caption}
            </p>
          </div>
        )}

      {/* Showcase Title Ribbon for Cyrus Cylinder (Ch1), Behistun Relief (Ch2), Apadana Gold Tablet (Ch3), or Gold Daric (Ch4) */}
      {hud.mode === 'end' && hud.cylinderShowcase && isCh1 && (
        <div className="fixed top-7 left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none">
          <div
            className={`${isFa ? 'text-base font-bold' : 'font-display text-sm tracking-[0.28em]'} text-[#f8de8b] bg-[#080d22]/75 border border-[#e3b84c]/45 px-5 py-1.5`}
          >
            {str.victoryTitle} · 539 BC
          </div>
        </div>
      )}

      {hud.mode === 'end' && hud.behistunShowcase && isCh2 && (
        <div className="fixed top-7 left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none">
          <div
            className={`${isFa ? 'text-base font-bold' : 'font-display text-sm tracking-[0.28em]'} text-[#f8de8b] bg-[#080d22]/75 border border-[#e3b84c]/45 px-5 py-1.5`}
          >
            {ch2Str.victoryTitle} · 522 BC
          </div>
        </div>
      )}

      {hud.mode === 'end' && hud.apadanaShowcase && isCh3 && (
        <div className="fixed top-7 left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none">
          <div
            className={`${isFa ? 'text-base font-bold' : 'font-display text-sm tracking-[0.28em]'} text-[#f8de8b] bg-[#140e07]/80 border border-[#e3b84c]/55 px-5 py-1.5`}
          >
            {ch3Str.victoryTitle} · 518 BC
          </div>
        </div>
      )}

      {hud.mode === 'end' && hud.daricShowcase && isCh4 && (
        <div className="fixed top-7 left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none">
          <div
            className={`${isFa ? 'text-base font-bold' : 'font-display text-sm tracking-[0.28em]'} text-[#f8de8b] bg-[#080d22]/75 border border-[#e3b84c]/45 px-5 py-1.5`}
          >
            {ch4Str.victoryTitle} · 515 BC
          </div>
        </div>
      )}

      {/* Top-Right Controls during Prologue Intro, Boss Slow-Mo Kill & Ending Cutscenes */}
      {(hud.mode === 'intro' || hud.mode === 'kill' || hud.mode === 'end') && (
        <div className="fixed top-4 right-4 z-30 flex items-center gap-2 pointer-events-auto">
          {hud.mode === 'intro' && (
            <button
              type="button"
              onClick={handleSkipIntro}
              className={`h-9 px-3.5 flex items-center justify-center bg-gradient-to-b from-[#f7db86] to-[#c79129] text-[#1a1104] font-bold text-xs ${
                isFa ? 'font-persian' : 'font-display tracking-wider'
              } cursor-pointer whitespace-nowrap`}
            >
              {menuStr.skipIntro}
            </button>
          )}
          <button
            type="button"
            onClick={handleToggleMute}
            title={hud.muted ? 'Unmute (M)' : 'Mute (M)'}
            className="w-9 h-9 flex items-center justify-center bg-[#080d22]/85 border border-[#d9b252]/45 text-[#f2d98d] hover:bg-[#16234d] transition-colors cursor-pointer"
          >
            <SoundIcon muted={hud.muted} />
          </button>
          <button
            type="button"
            onClick={handleReturnToTitle}
            className={`h-9 px-3.5 flex items-center justify-center bg-[#080d22]/85 border border-[#d9b252]/45 text-[#f2d98d] hover:bg-[#16234d] transition-colors text-xs ${
              isFa ? 'font-persian' : 'font-display tracking-wider'
            } cursor-pointer whitespace-nowrap`}
          >
            {str.mainMenuBtn}
          </button>
        </div>
      )}

      {/* ==================================================================== */}
      {/* ACHAEMENID EMPIRE HUB — MAIN MENU (Chapter I & Chapter II Selection) */}
      {/* ==================================================================== */}
      {hud.mode === 'title' && (
        <div
          className="fixed inset-0 z-30 flex flex-col justify-between p-5 sm:p-9 overflow-y-auto"
          style={{
            background:
              'radial-gradient(circle at 50% 40%, rgba(8, 14, 38, 0.36) 0%, rgba(5, 8, 22, 0.90) 84%)',
          }}
        >
          {/* Top Bar: Era Label + Language Switch & Audio Mute */}
          <div className="flex items-center justify-between w-full shrink-0">
            <div className={`text-xs ${isFa ? 'font-persian' : 'font-display tracking-[0.2em]'} text-[#d9c48c]`}>
              {menuStr.empireEraTag}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex border border-[#d9b252]/45 bg-[#080d22]/85">
                <button
                  type="button"
                  onClick={() => handleLanguageSwitch('en')}
                  className={`px-3 py-1 text-xs font-display cursor-pointer transition-colors ${
                    language === 'en'
                      ? 'bg-[#e3b84c] text-[#140e04] font-bold'
                      : 'text-[#e8d5a0] hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => handleLanguageSwitch('fa')}
                  className={`px-3 py-1 text-xs font-persian cursor-pointer transition-colors ${
                    language === 'fa'
                      ? 'bg-[#e3b84c] text-[#140e04] font-bold'
                      : 'text-[#e8d5a0] hover:text-white'
                  }`}
                >
                  فارسی
                </button>
              </div>
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label="Toggle sound"
                className="w-8 h-8 flex items-center justify-center bg-[#080d22]/85 border border-[#d9b252]/45 text-[#f2d98d] hover:bg-[#16234d] cursor-pointer"
              >
                <SoundIcon muted={hud.muted} />
              </button>
            </div>
          </div>

          {/* Center Empire Title & Chapter Selection */}
          <div className="flex flex-col items-center text-center max-w-5xl w-full mx-auto gap-3 my-auto py-4">
            <AchaemenidEmblem className="h-16 sm:h-20 w-auto object-contain drop-shadow-[0_0_16px_rgba(232,184,74,0.38)]" />
            <h1
              className={`${
                isFa
                  ? 'text-3xl sm:text-5xl font-bold'
                  : 'font-display text-3xl sm:text-5xl font-bold tracking-[0.14em]'
              } text-[#f8de8b]`}
              style={{ textShadow: '0 4px 28px rgba(232, 168, 58, 0.45), 0 2px 6px #000' }}
            >
              {menuStr.empireTitle}
            </h1>
            <h2
              className={`${
                isFa
                  ? 'text-base sm:text-xl font-semibold'
                  : 'font-display text-sm sm:text-lg tracking-[0.26em] font-medium'
              } text-[#e9d399]`}
            >
              {menuStr.empireSub}
            </h2>

            {cuneiformUrl && (
              <div
                className="w-[min(360px,78vw)] h-5 opacity-85 my-0.5"
                style={{ backgroundImage: `url(${cuneiformUrl})`, backgroundRepeat: 'repeat-x' }}
              />
            )}

            {/* Horizontal Scrollable Chronological Chapter Carousel (Scalable for Future Chapters) */}
            <div dir="ltr" className="relative w-full max-w-4xl mt-2 flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => handleScrollChapters(-320)}
                aria-label="Scroll chapters left"
                className="hidden sm:flex w-10 h-10 shrink-0 items-center justify-center bg-[#080d22]/90 border border-[#e3b84c]/55 hover:border-[#f8de8b] hover:bg-[#14204a] text-[#f5da8b] transition-colors cursor-pointer"
              >
                <ChevronIcon dir="left" />
              </button>

              <div
                ref={chapterRailRef}
                onWheel={(e) => {
                  if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && chapterRailRef.current) {
                    chapterRailRef.current.scrollLeft += isFa ? -e.deltaY : e.deltaY;
                  }
                }}
                dir={isFa ? 'rtl' : 'ltr'}
                className={`flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3 pt-0.5 px-1 w-full [scrollbar-width:thin] [scrollbar-color:rgba(227,184,76,0.45)_rgba(8,13,34,0.5)] ${
                  isFa ? 'text-right' : 'text-left'
                }`}
              >
                {/* Chapter I: Cyrus the Great — Gates of Babylon (539 BC) */}
                <div className="w-[272px] sm:w-[306px] shrink-0 snap-start bg-[#09102a]/88 border border-[#e3b84c]/60 p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-[#f8de8b] transition-colors">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px] tracking-widest text-[#d4bc7c]">
                      <span className={isFa ? '' : 'font-display'}>{menuStr.chapter1Tag}</span>
                      {ch1Done && (
                        <span className="text-[#8be0a4] font-semibold">{menuStr.chapter1Done}</span>
                      )}
                    </div>
                    <h3
                      className={`${
                        isFa ? 'text-xl font-bold' : 'font-display text-xl font-bold tracking-wider'
                      } text-[#f8de8b]`}
                    >
                      {menuStr.chapter1Title}
                    </h3>
                    <div className="text-sm text-[#e8d6a6]">{menuStr.chapter1Sub}</div>
                  </div>
                  <button
                    type="button"
                    onClick={handleEnterChapter1}
                    className={`w-full py-2.5 text-center bg-gradient-to-b from-[#f7db86] to-[#c79129] hover:from-[#ffe79c] hover:to-[#d8a035] text-[#1a1104] font-bold text-sm ${
                      isFa ? 'font-persian' : 'font-display tracking-[0.12em]'
                    } border border-[#fff0bd]/50 cursor-pointer transition-all`}
                  >
                    {menuStr.chapter1Cta}
                  </button>
                </div>

                {/* Chapter II: Darius the Great — Fortress of Sikayauvatis (522 BC) */}
                <div
                  className={`w-[272px] sm:w-[306px] shrink-0 snap-start p-4 sm:p-5 flex flex-col justify-between gap-4 border transition-colors ${
                    ch2Unlocked
                      ? 'bg-[#120d26]/90 border-[#d9a84c]/60 hover:border-[#f8de8b]'
                      : 'bg-[#0b0c19]/84 border-[#6e6456]/40 opacity-85'
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[11px] tracking-widest text-[#c6b084]">
                      <span className={isFa ? '' : 'font-display'}>{menuStr.chapter2Tag}</span>
                      {!ch2Unlocked ? (
                        <span className="inline-flex items-center gap-1 text-[#d4a373]">
                          <LockIcon />
                          <span>{menuStr.chapter2Locked}</span>
                        </span>
                      ) : ch2Done ? (
                        <span className="text-[#8be0a4] font-semibold">{menuStr.chapter2Done}</span>
                      ) : null}
                    </div>
                    <h3
                      className={`${
                        isFa ? 'text-xl font-bold' : 'font-display text-xl font-bold tracking-wider'
                      } ${ch2Unlocked ? 'text-[#f8de8b]' : 'text-[#b5a786]'}`}
                    >
                      {menuStr.chapter2Title}
                    </h3>
                    <div className={`text-sm ${ch2Unlocked ? 'text-[#e8d6a6]' : 'text-[#a3977b]'}`}>
                      {menuStr.chapter2Sub}
                    </div>
                    {!ch2Unlocked && (
                      <div className="text-xs text-[#c2a472] pt-0.5">{menuStr.chapter2LockedHint}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!ch2Unlocked}
                    onClick={handleEnterChapter2}
                    className={`w-full py-2.5 text-center font-bold text-sm ${
                      isFa ? 'font-persian' : 'font-display tracking-[0.12em]'
                    } transition-all ${
                      ch2Unlocked
                        ? 'bg-gradient-to-b from-[#f7db86] to-[#c79129] hover:from-[#ffe79c] hover:to-[#d8a035] text-[#1a1104] border border-[#fff0bd]/50 cursor-pointer'
                        : 'bg-[#1a1b2b] border border-[#6e6456]/45 text-[#8c816c] cursor-not-allowed'
                    }`}
                  >
                    {ch2Unlocked ? menuStr.chapter2Cta : menuStr.chapter2Locked}
                  </button>
                </div>

                {/* Chapter III: The Indus Valley / Battle of Hindush (518 BC) */}
                <div
                  className={`w-[272px] sm:w-[306px] shrink-0 snap-start p-4 sm:p-5 flex flex-col justify-between gap-4 border transition-colors ${
                    ch3Unlocked
                      ? 'bg-[#0e1b18]/90 border-[#3aa687]/65 hover:border-[#f8de8b]'
                      : 'bg-[#0b0e14]/84 border-[#6e6456]/40 opacity-85'
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div
                      className={`flex items-center justify-between text-[11px] tracking-widest ${
                        ch3Unlocked ? 'text-[#9ee0c9]' : 'text-[#9c9484]'
                      }`}
                    >
                      <span className={isFa ? '' : 'font-display'}>{menuStr.chapter3Tag}</span>
                      {!ch3Unlocked ? (
                        <span className="inline-flex items-center gap-1 text-[#d4a373]">
                          <LockIcon />
                          <span>{menuStr.chapter2Locked}</span>
                        </span>
                      ) : ch3Done ? (
                        <span className="text-[#8be0a4] font-semibold">{menuStr.chapter3Done}</span>
                      ) : null}
                    </div>
                    <h3
                      className={`${
                        isFa ? 'text-xl font-bold' : 'font-display text-xl font-bold tracking-wider'
                      } ${ch3Unlocked ? 'text-[#f8de8b]' : 'text-[#b5a786]'}`}
                    >
                      {menuStr.chapter3Title}
                    </h3>
                    <div className={`text-sm ${ch3Unlocked ? 'text-[#e8d6a6]' : 'text-[#a3977b]'}`}>
                      {menuStr.chapter3Sub}
                    </div>
                    {!ch3Unlocked && (
                      <div className="text-xs text-[#c2a472] pt-0.5">{menuStr.chapter3LockedHint}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!ch3Unlocked}
                    onClick={handleEnterChapter3}
                    className={`w-full py-2.5 text-center font-bold text-sm ${
                      isFa ? 'font-persian' : 'font-display tracking-[0.12em]'
                    } transition-all ${
                      ch3Unlocked
                        ? 'bg-gradient-to-b from-[#f7db86] to-[#c79129] hover:from-[#ffe79c] hover:to-[#d8a035] text-[#1a1104] border border-[#fff0bd]/50 cursor-pointer'
                        : 'bg-[#1a1b2b] border border-[#6e6456]/45 text-[#8c816c] cursor-not-allowed'
                    }`}
                  >
                    {ch3Unlocked ? menuStr.chapter3Cta : menuStr.chapter2Locked}
                  </button>
                </div>

                {/* Chapter IV: The Royal Road & Chaparkhaneh (515 BC) */}
                <div
                  className={`w-[272px] sm:w-[306px] shrink-0 snap-start p-4 sm:p-5 flex flex-col justify-between gap-4 border transition-colors ${
                    ch4Unlocked
                      ? 'bg-[#18110c]/90 border-[#d49642]/65 hover:border-[#f8de8b]'
                      : 'bg-[#100d10]/84 border-[#6e6456]/40 opacity-85'
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div
                      className={`flex items-center justify-between text-[11px] tracking-widest ${
                        ch4Unlocked ? 'text-[#dfb97a]' : 'text-[#9c9484]'
                      }`}
                    >
                      <span className={isFa ? '' : 'font-display'}>{menuStr.chapter4Tag}</span>
                      {!ch4Unlocked ? (
                        <span className="inline-flex items-center gap-1 text-[#d4a373]">
                          <LockIcon />
                          <span>{menuStr.chapter2Locked}</span>
                        </span>
                      ) : ch4Done ? (
                        <span className="text-[#8be0a4] font-semibold">{menuStr.chapter4Done}</span>
                      ) : null}
                    </div>
                    <h3
                      className={`${
                        isFa ? 'text-xl font-bold' : 'font-display text-xl font-bold tracking-wider'
                      } ${ch4Unlocked ? 'text-[#f8de8b]' : 'text-[#b5a786]'}`}
                    >
                      {menuStr.chapter4Title}
                    </h3>
                    <div className={`text-sm ${ch4Unlocked ? 'text-[#e8d6a6]' : 'text-[#a3977b]'}`}>
                      {menuStr.chapter4Sub}
                    </div>
                    {!ch4Unlocked && (
                      <div className="text-xs text-[#c2a472] pt-0.5">{menuStr.chapter4LockedHint}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!ch4Unlocked}
                    onClick={handleEnterChapter4}
                    className={`w-full py-2.5 text-center font-bold text-sm ${
                      isFa ? 'font-persian' : 'font-display tracking-[0.12em]'
                    } transition-all ${
                      ch4Unlocked
                        ? 'bg-gradient-to-b from-[#f7db86] to-[#c79129] hover:from-[#ffe79c] hover:to-[#d8a035] text-[#1a1104] border border-[#fff0bd]/50 cursor-pointer'
                        : 'bg-[#1a1b2b] border border-[#6e6456]/45 text-[#8c816c] cursor-not-allowed'
                    }`}
                  >
                    {ch4Unlocked ? menuStr.chapter4Cta : menuStr.chapter2Locked}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleScrollChapters(320)}
                aria-label="Scroll chapters right"
                className="hidden sm:flex w-10 h-10 shrink-0 items-center justify-center bg-[#080d22]/90 border border-[#e3b84c]/55 hover:border-[#f8de8b] hover:bg-[#14204a] text-[#f5da8b] transition-colors cursor-pointer"
              >
                <ChevronIcon dir="right" />
              </button>
            </div>
            <div className="text-[11px] text-[#c7b380]/85 tracking-wide">{menuStr.scrollChaptersHint}</div>
            {/* Dedicated Game Guide Button (cleanly replaces raw bottom controls hint) */}
            <div className="mt-2 flex justify-center">
              <button
                type="button"
                onClick={() => setShowGuide(true)}
                className={`inline-flex items-center gap-2.5 px-6 py-2.5 bg-[#080e24]/88 border border-[#e3b84c]/55 hover:border-[#f8de8b] hover:bg-[#121c42] text-[#f5da8b] text-sm transition-colors cursor-pointer whitespace-nowrap ${
                  isFa ? 'font-persian font-semibold' : 'font-display tracking-[0.14em] font-semibold'
                }`}
              >
                <GuideBookIcon />
                <span>{menuStr.gameGuideBtn}</span>
              </button>
            </div>
          </div>

          <div className="h-2 shrink-0" />
        </div>
      )}

      {/* ==================================================================== */}
      {/* PAUSE MODAL                                                          */}
      {/* ==================================================================== */}
      {hud.mode === 'paused' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#06091a]/82 p-6">
          <div className="w-full max-w-md bg-[#0c1330] border border-[#e3b84c]/55 p-8 flex flex-col items-center text-center gap-4">
            <AchaemenidEmblem className="h-11 w-auto object-contain drop-shadow-[0_0_12px_rgba(232,184,74,0.32)]" />
            <h2
              className={`${
                isFa ? 'text-2xl font-bold' : 'font-display text-2xl tracking-[0.16em]'
              } text-[#f8de8b]`}
            >
              {str.pausedTitle}
            </h2>
            <p className="text-xs text-[#cfc094] leading-relaxed">{activeControlsHint}</p>

            <div className="flex border border-[#d9b252]/40 my-1">
              <button
                type="button"
                onClick={() => handleLanguageSwitch('en')}
                className={`px-4 py-1.5 text-xs font-display cursor-pointer ${
                  language === 'en' ? 'bg-[#e3b84c] text-[#140e04] font-bold' : 'text-[#e8d5a0]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => handleLanguageSwitch('fa')}
                className={`px-4 py-1.5 text-xs font-persian cursor-pointer ${
                  language === 'fa' ? 'bg-[#e3b84c] text-[#140e04] font-bold' : 'text-[#e8d5a0]'
                }`}
              >
                فارسی
              </button>
            </div>

            <div className="flex flex-col gap-2.5 w-full mt-2">
              <button
                type="button"
                onClick={handleResume}
                className={`w-full py-3 bg-gradient-to-b from-[#f7db86] to-[#c79129] text-[#1a1104] font-bold text-sm ${
                  isFa ? 'font-persian' : 'font-display tracking-widest'
                } cursor-pointer`}
              >
                {str.resumeBtn}
              </button>
              <button
                type="button"
                onClick={handleRestartCheckpoint}
                className={`w-full py-2.5 bg-[#14204a] border border-[#d9b252]/45 text-[#f2d98d] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:bg-[#1c2d64] cursor-pointer`}
              >
                {str.restartCheckpointBtn}
              </button>
              <button
                type="button"
                onClick={handleStartFull}
                className={`w-full py-2.5 bg-transparent border border-[#d9b252]/30 text-[#cfc094] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:text-[#f8de8b] cursor-pointer`}
              >
                {isCh4
                  ? ch4Str.restartFullBtn
                  : isCh3
                    ? ch3Str.restartFullBtn
                    : isCh2
                      ? ch2Str.restartFullBtn
                      : str.restartFullBtn}
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(true)}
                className={`w-full py-2.5 bg-[#0f183b] border border-[#d9b252]/40 text-[#f2d98d] text-sm inline-flex items-center justify-center gap-2 ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:bg-[#192859] cursor-pointer`}
              >
                <GuideBookIcon />
                <span>{menuStr.gameGuideBtn}</span>
              </button>
              <button
                type="button"
                onClick={handleReturnToTitle}
                className={`w-full py-2.5 bg-transparent border border-[#d9b252]/30 text-[#cfc094] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:text-[#f8de8b] hover:border-[#d9b252]/60 cursor-pointer`}
              >
                {str.mainMenuBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {showGuide && (
        <GameGuideModal
          language={language}
          onClose={() => setShowGuide(false)}
          onLanguageSwitch={handleLanguageSwitch}
          cuneiformUrl={cuneiformUrl}
        />
      )}

      {/* ==================================================================== */}
      {/* FALLEN / GAME OVER MODAL                                             */}
      {/* ==================================================================== */}
      {hud.mode === 'dead' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#140608]/88 p-6">
          <div className="w-full max-w-md bg-[#120b16] border border-[#b94032]/65 p-8 flex flex-col items-center text-center gap-4">
            <h1
              className={`${
                isFa ? 'text-3xl font-bold' : 'font-display text-4xl tracking-[0.16em]'
              } text-[#f3c57c]`}
            >
              {isCh4 ? ch4Str.deadTitle : isCh3 ? ch3Str.deadTitle : isCh2 ? ch2Str.deadTitle : str.deadTitle}
            </h1>
            <p className="text-lg text-[#e2d2b4]">
              {isCh4 ? ch4Str.deadSub : isCh3 ? ch3Str.deadSub : isCh2 ? ch2Str.deadSub : str.deadSub}
            </p>
            <div className="flex flex-col gap-2.5 w-full mt-2">
              <button
                type="button"
                onClick={handleRestartCheckpoint}
                className={`w-full px-8 py-3 bg-gradient-to-b from-[#f7db86] to-[#c79129] text-[#1a1104] font-bold text-sm ${
                  isFa ? 'font-persian' : 'font-display tracking-widest'
                } cursor-pointer`}
              >
                {str.retryBtn}
              </button>
              {(isCh2 || isCh3 || isCh4) && (
                <button
                  type="button"
                  onClick={handleStartFull}
                  className={`w-full py-2.5 bg-[#1a1326] border border-[#d9b252]/45 text-[#f2d98d] text-sm ${
                    isFa ? 'font-persian' : 'tracking-wider'
                  } hover:bg-[#261c38] cursor-pointer`}
                >
                  {isCh4 ? ch4Str.restartFullBtn : isCh3 ? ch3Str.restartFullBtn : ch2Str.restartFullBtn}
                </button>
              )}
              <button
                type="button"
                onClick={handleReturnToTitle}
                className={`w-full py-2.5 bg-transparent border border-[#d9b252]/40 text-[#e2d2b4] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:text-[#f8de8b] hover:border-[#d9b252]/70 cursor-pointer`}
              >
                {str.mainMenuBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* VICTORY MODAL: CH I (CYRUS) · CH II (BEHISTUN) · CH III (ROYAL ROAD) */}
      {/* ==================================================================== */}
      {hud.mode === 'fin' && isCh1 && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#060918]/86 p-5 overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#0b1129]/95 border border-[#e3b84c]/60 p-7 sm:p-10 flex flex-col items-center text-center gap-4">
            <CyrusCylinderSvg className="w-56 h-20" />
            <h1
              className={`${
                isFa ? 'text-3xl sm:text-4xl font-bold' : 'font-display text-3xl sm:text-5xl tracking-[0.14em]'
              } text-[#f8de8b]`}
            >
              {str.victoryTitle}
            </h1>
            <div
              className={`${
                isFa ? 'font-persian text-sm font-medium' : 'font-display text-xs tracking-[0.22em]'
              } text-[#d4bc7c]`}
            >
              {str.victorySub}
            </div>

            {cuneiformUrl && (
              <div
                className="w-[min(360px,80vw)] h-5 opacity-80"
                style={{ backgroundImage: `url(${cuneiformUrl})`, backgroundRepeat: 'repeat-x' }}
              />
            )}

            <blockquote
              className={`${
                isFa ? 'text-base leading-loose' : 'font-narrative italic text-xl leading-relaxed'
              } text-[#fff3d2] max-w-xl`}
            >
              {str.cylinderQuote}
            </blockquote>

            <p className="text-sm sm:text-base text-[#dfd2b0] leading-relaxed max-w-xl">{str.victoryBody1}</p>
            <p className="text-sm sm:text-base text-[#dfd2b0] leading-relaxed max-w-xl">{str.victoryBody2}</p>

            {/* Clean unboxed campaign summary stats */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-[#d9b252]/25 text-xs text-[#d6c28c] tabular-nums">
              <span>
                {str.hud.immortals}: {hud.alliesAlive}/{hud.alliesTotal}
              </span>
              <span>·</span>
              <span>
                {isFa ? 'دشمنان شکست‌خورده' : 'Babylonians Defeated'}: {hud.kills}
              </span>
              <span>·</span>
              <span>
                {isFa ? 'ضربات مخفیانه' : 'Silent Takedowns'}: {hud.stealthKills}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              <button
                type="button"
                onClick={handleEnterChapter2}
                className={`px-8 py-3 bg-gradient-to-b from-[#f7db86] to-[#c79129] text-[#1a1104] font-bold text-sm ${
                  isFa ? 'font-persian' : 'font-display tracking-widest'
                } cursor-pointer`}
              >
                {menuStr.chapter2Cta}
              </button>
              <button
                type="button"
                onClick={handleStartFull}
                className={`px-6 py-3 bg-[#14204a] border border-[#d9b252]/50 text-[#f2d98d] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:bg-[#1c2d64] cursor-pointer`}
              >
                {str.playAgainBtn}
              </button>
              <button
                type="button"
                onClick={handleReturnToTitle}
                className={`px-6 py-3 bg-transparent border border-[#d9b252]/40 text-[#e2d2b4] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:text-[#f8de8b] cursor-pointer`}
              >
                {str.mainMenuBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {hud.mode === 'fin' && isCh2 && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#090814]/88 p-5 overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#100d1c]/96 border border-[#e3b84c]/60 p-6 sm:p-9 flex flex-col items-center text-center gap-4 my-auto">
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/image_6dc5ddaa.png`}
              alt={ch2Str.victoryTitle}
              className="w-full max-w-lg max-h-44 object-cover border border-[#e3b84c]/55"
              style={{ filter: 'contrast(1.08) saturate(1.06)' }}
            />
            <h1
              className={`${
                isFa ? 'text-3xl sm:text-4xl font-bold' : 'font-display text-3xl sm:text-5xl tracking-[0.14em]'
              } text-[#f8de8b]`}
            >
              {ch2Str.victoryTitle}
            </h1>
            <div
              className={`${
                isFa ? 'font-persian text-sm font-medium' : 'font-display text-xs tracking-[0.22em]'
              } text-[#d4bc7c]`}
            >
              {ch2Str.victorySub}
            </div>

            {cuneiformUrl && (
              <div
                className="w-[min(360px,80vw)] h-5 opacity-80"
                style={{ backgroundImage: `url(${cuneiformUrl})`, backgroundRepeat: 'repeat-x' }}
              />
            )}

            <blockquote
              className={`${
                isFa ? 'text-base leading-loose' : 'font-narrative italic text-xl leading-relaxed'
              } text-[#fff3d2] max-w-xl`}
            >
              {ch2Str.behistunQuote}
            </blockquote>

            <p className="text-sm sm:text-base text-[#dfd2b0] leading-relaxed max-w-xl">{ch2Str.victoryBody1}</p>
            <p className="text-sm sm:text-base text-[#dfd2b0] leading-relaxed max-w-xl">{ch2Str.victoryBody2}</p>

            {/* Clean unboxed campaign summary stats */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-[#d9b252]/25 text-xs text-[#d6c28c] tabular-nums">
              <span>
                {ch2Str.hud.nobles}: {hud.alliesAlive}/{hud.alliesTotal}
              </span>
              <span>·</span>
              <span>
                {isFa ? 'دشمنان شکست‌خورده' : 'Usurper Guards Defeated'}: {hud.kills}
              </span>
              <span>·</span>
              <span>
                {isFa ? 'ضربات مخفیانه' : 'Silent Takedowns'}: {hud.stealthKills}
              </span>
              <span>·</span>
              <span>
                {ch2Str.hud.torchesOut}: {hud.torchesExtinguished ?? 0}/{hud.torchesTotal ?? 0}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              <button
                type="button"
                onClick={handleEnterChapter3}
                className={`px-8 py-3 bg-gradient-to-b from-[#f7db86] to-[#c79129] text-[#1a1104] font-bold text-sm ${
                  isFa ? 'font-persian' : 'font-display tracking-widest'
                } cursor-pointer`}
              >
                {menuStr.chapter3Cta}
              </button>
              <button
                type="button"
                onClick={handleReplayChapter2}
                className={`px-6 py-3 bg-[#14204a] border border-[#d9b252]/50 text-[#f2d98d] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:bg-[#1c2d64] cursor-pointer`}
              >
                {ch2Str.playAgainBtn}
              </button>
              <button
                type="button"
                onClick={handleReturnToTitle}
                className={`px-6 py-3 bg-transparent border border-[#d9b252]/40 text-[#e2d2b4] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:text-[#f8de8b] cursor-pointer`}
              >
                {str.mainMenuBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {hud.mode === 'fin' && isCh3 && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#090d0b]/88 p-5 overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#111510]/96 border border-[#e3b84c]/65 p-6 sm:p-9 flex flex-col items-center text-center gap-4 my-auto">
            <ApadanaGoldTabletSvg className="w-60 h-28 drop-shadow-[0_0_22px_rgba(240,192,72,0.35)]" />
            <h1
              className={`${
                isFa ? 'text-3xl sm:text-4xl font-bold' : 'font-display text-2xl sm:text-4xl tracking-[0.12em]'
              } text-[#f8de8b]`}
            >
              {ch3Str.victoryTitle}
            </h1>
            <div
              className={`${
                isFa ? 'font-persian text-sm font-medium' : 'font-display text-xs tracking-[0.2em]'
              } text-[#d4bc7c]`}
            >
              {ch3Str.victorySub}
            </div>

            {cuneiformUrl && (
              <div
                className="w-[min(360px,80vw)] h-5 opacity-80"
                style={{ backgroundImage: `url(${cuneiformUrl})`, backgroundRepeat: 'repeat-x' }}
              />
            )}

            <blockquote
              className={`${
                isFa ? 'text-base leading-loose' : 'font-narrative italic text-xl leading-relaxed'
              } text-[#fff3d2] max-w-xl`}
            >
              {ch3Str.apadanaQuote}
            </blockquote>

            <p className="text-sm sm:text-base text-[#dfd2b0] leading-relaxed max-w-xl">{ch3Str.victoryBody1}</p>
            <p className="text-sm sm:text-base text-[#dfd2b0] leading-relaxed max-w-xl">{ch3Str.victoryBody2}</p>

            {/* Clean unboxed Indus battle summary stats */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-[#d9b252]/25 text-xs text-[#d6c28c] tabular-nums">
              <span>
                {ch3Str.hud.immortals}: {hud.alliesAlive}/{hud.alliesTotal}
              </span>
              <span>·</span>
              <span>
                {ch3Str.hud.elephants}: {hud.elephantsRouted ?? 0}/{hud.elephantsTotal ?? 6}
              </span>
              <span>·</span>
              <span>
                {isFa ? 'برجک‌های سرنگون‌شده' : 'Towers Burned'}: {hud.towersBurned ?? 0}
              </span>
              <span>·</span>
              <span>
                {isFa ? 'دشمنان شکست‌خورده' : 'Enemies Defeated'}: {hud.kills}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              <button
                type="button"
                onClick={handleEnterChapter4}
                className={`px-8 py-3 bg-gradient-to-b from-[#f7db86] to-[#c79129] text-[#1a1104] font-bold text-sm ${
                  isFa ? 'font-persian' : 'font-display tracking-widest'
                } cursor-pointer`}
              >
                {menuStr.chapter4Cta}
              </button>
              <button
                type="button"
                onClick={handleReplayChapter3}
                className={`px-6 py-3 bg-[#14204a] border border-[#d9b252]/50 text-[#f2d98d] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:bg-[#1c2d64] cursor-pointer`}
              >
                {ch3Str.playAgainBtn}
              </button>
              <button
                type="button"
                onClick={handleReturnToTitle}
                className={`px-6 py-3 bg-transparent border border-[#d9b252]/40 text-[#e2d2b4] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:text-[#f8de8b] cursor-pointer`}
              >
                {str.mainMenuBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {hud.mode === 'fin' && isCh4 && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#0a0806]/88 p-5 overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#140e09]/96 border border-[#e3b84c]/65 p-6 sm:p-9 flex flex-col items-center text-center gap-4 my-auto">
            {/* Real historical Gold Daric coin & Darius Cylinder Seal photographs */}
            <div className="flex flex-wrap items-center justify-center gap-4 w-full">
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-[#e3b84c]/80 shadow-[0_0_24px_rgba(232,184,74,0.35)] bg-[#1a1308]">
                  <img
                    src={`${import.meta.env.BASE_URL}assets/aistudio/image_a16d7b1b.png`}
                    alt={isFa ? 'سکۀ زرین دریک هخامنشی' : 'Achaemenid Gold Daric Coin'}
                    className="w-full h-full object-cover scale-110"
                  />
                </div>
                <span className="text-[11px] text-[#e3c778] tracking-wide">
                  {isFa ? 'سکۀ زرین دریک' : 'Gold Daric Coin'}
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-52 sm:w-64 h-28 sm:h-32 overflow-hidden border border-[#e3b84c]/70 shadow-[0_0_24px_rgba(232,184,74,0.28)] bg-[#1a1308]">
                  <img
                    src={`${import.meta.env.BASE_URL}assets/aistudio/image_3acdaf29.png`}
                    alt={isFa ? 'مُهر استوانه‌ای داریوش بزرگ' : 'Cylinder Seal of Darius the Great'}
                    className="w-full h-full object-cover object-top scale-[1.14]"
                  />
                </div>
                <span className="text-[11px] text-[#e3c778] tracking-wide">
                  {isFa ? 'مُهر استوانه‌ای داریوش بزرگ' : 'Cylinder Seal of Darius'}
                </span>
              </div>
            </div>
            <h1
              className={`${
                isFa ? 'text-3xl sm:text-4xl font-bold' : 'font-display text-3xl sm:text-5xl tracking-[0.14em]'
              } text-[#f8de8b]`}
            >
              {ch4Str.victoryTitle}
            </h1>
            <div
              className={`${
                isFa ? 'font-persian text-sm font-medium' : 'font-display text-xs tracking-[0.22em]'
              } text-[#d4bc7c]`}
            >
              {ch4Str.victorySub}
            </div>

            {cuneiformUrl && (
              <div
                className="w-[min(360px,80vw)] h-5 opacity-80"
                style={{ backgroundImage: `url(${cuneiformUrl})`, backgroundRepeat: 'repeat-x' }}
              />
            )}

            <blockquote
              className={`${
                isFa ? 'text-base leading-loose' : 'font-narrative italic text-xl leading-relaxed'
              } text-[#fff3d2] max-w-xl`}
            >
              {ch4Str.herodotusQuote}
            </blockquote>

            <p className="text-sm sm:text-base text-[#dfd2b0] leading-relaxed max-w-xl">{ch4Str.victoryBody1}</p>
            <p className="text-sm sm:text-base text-[#dfd2b0] leading-relaxed max-w-xl">{ch4Str.victoryBody2}</p>

            {/* Clean unboxed relay summary stats */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2 border-t border-[#d9b252]/25 text-xs text-[#d6c28c] tabular-nums">
              <span>
                {ch4Str.hud.relays}: {hud.relayIndex ?? 0}/{hud.relaysTotal ?? 3}
              </span>
              <span>·</span>
              <span>
                {ch4Str.hud.darics}: {hud.daricCount ?? 0}
              </span>
              <span>·</span>
              <span>
                {isFa ? 'راهزنان شکست‌خورده' : 'Raiders Defeated'}: {hud.kills}
              </span>
              <span>·</span>
              <span>
                {isFa ? 'زمان تاخت' : 'Ride Time'}: {Math.floor((hud.elapsedTime ?? 0) / 60)}:
                {String((hud.elapsedTime ?? 0) % 60).padStart(2, '0')}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              <button
                type="button"
                onClick={handleReplayChapter4}
                className={`px-8 py-3 bg-gradient-to-b from-[#f7db86] to-[#c79129] text-[#1a1104] font-bold text-sm ${
                  isFa ? 'font-persian' : 'font-display tracking-widest'
                } cursor-pointer`}
              >
                {ch4Str.playAgainBtn}
              </button>
              <button
                type="button"
                onClick={handleReturnToTitle}
                className={`px-7 py-3 bg-[#14204a] border border-[#d9b252]/50 text-[#f2d98d] text-sm ${
                  isFa ? 'font-persian' : 'tracking-wider'
                } hover:bg-[#1c2d64] cursor-pointer`}
              >
                {str.mainMenuBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
