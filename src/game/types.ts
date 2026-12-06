export type Language = 'en' | 'fa';

export type ChapterId = 1 | 2 | 3 | 4;

export type GameMode = 'title' | 'intro' | 'play' | 'paused' | 'dead' | 'kill' | 'end' | 'fin';

export type HitMarkerType = 'none' | 'hit' | 'crit' | 'stealth' | 'blocked' | 'guardBreak';

export type RoyalWeather = 'clear' | 'sandstorm' | 'rainstorm' | 'fog';

export type RoyalBranch = 'main' | 'weather' | 'ambush';

export type IndusFormation = 'shield' | 'split' | 'charge';

export interface HudState {
  chapter?: ChapterId;
  mode: GameMode;
  hp: number;
  maxHp: number;
  stamina: number;
  maxStamina: number;
  detection: number; // 0..1
  alerted: boolean;
  sneaking: boolean;
  sprinting: boolean;
  mounted: boolean;
  spears: number;
  maxSpears: number;
  arrows?: number;
  maxArrows?: number;
  blocking?: boolean;
  canExtinguishTorch?: boolean;
  torchesExtinguished?: number;
  torchesTotal?: number;
  inShadow?: boolean;
  lockedTarget?: boolean;
  // Chapter III — Indus Valley (Hindush · 518 BC) HUD fields
  formation?: IndusFormation;
  fireArrows?: number;
  maxFireArrows?: number;
  canIgniteBrazier?: boolean;
  elephantPanic?: number; // 0..100
  elephantStampeding?: boolean;
  elephantHp?: number;
  elephantMaxHp?: number;
  elephantLabel?: string;
  elephantsRouted?: number;
  elephantsTotal?: number;
  towersBurned?: number;
  indusMapVisible?: boolean;
  indusMapTime?: number;
  apadanaShowcase?: boolean;
  // Chapter IV — Royal Road & Chaparkhaneh (515 BC) HUD fields
  horseStamina?: number;
  horseMaxStamina?: number;
  speedKmh?: number;
  distanceDone?: number;
  totalDistance?: number;
  relayIndex?: number;
  relaysTotal?: number;
  canSwapHorse?: boolean;
  weather?: RoyalWeather;
  routeBranch?: RoyalBranch;
  forkAhead?: boolean;
  daricCount?: number;
  hornReady?: boolean;
  royalMapVisible?: boolean;
  royalMapTime?: number;
  daricShowcase?: boolean;
  elapsedTime?: number;
  alliesAlive: number;
  alliesTotal: number;
  kills: number;
  stealthKills: number;
  objectiveIndex: number;
  checkpointIndex: number;
  bossVisible: boolean;
  bossHp: number;
  bossMaxHp: number;
  bossPhase: 1 | 2 | 3;
  bossGuarding: boolean;
  bossBroken: boolean;
  bossTelegraph: string;
  caption: string;
  captionVisible: boolean;
  callout: string;
  calloutVisible: boolean;
  hitFlash: number; // 0..1 red/gold screen pulse
  hitFlashGold: boolean;
  hitMarker: HitMarkerType;
  pointerLocked: boolean;
  mapVisible: boolean;
  mapTime: number;
  cylinderShowcase: boolean;
  behistunShowcase?: boolean;
  muted: boolean;
}
