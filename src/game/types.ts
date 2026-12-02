export type Language = 'en' | 'fa';

export type ChapterId = 1 | 2;

export type GameMode = 'title' | 'intro' | 'play' | 'paused' | 'dead' | 'kill' | 'end' | 'fin';

export type HitMarkerType = 'none' | 'hit' | 'crit' | 'stealth' | 'blocked' | 'guardBreak';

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
