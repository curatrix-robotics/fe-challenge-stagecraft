export interface Point {
  x: number;
  y: number;
}

export type FixtureKind = 'beam' | 'spot' | 'wash';

export interface Fixture {
  id: string;
  name: string;
  kind: FixtureKind;
  color: string;
  intensity: number; // 0..100
  points: Point[]; // polygon vertices in stage world coordinates (0..1000 x 0..600)
  locked: boolean;
  hidden: boolean;
}

export interface Lane {
  id: string;
  name: string;
  exclusive: boolean;
  color: string;
}

export interface Cue {
  id: string;
  fixtureId: string;
  laneId: string;
  label: string;
  startTime: number; // seconds
  endTime: number; // seconds
  targetIntensity: number; // 0..100
}

export type LinkKind = 'triggers' | 'syncs';

export interface CueLink {
  id: string;
  fromCueId: string;
  toCueId: string;
  kind: LinkKind;
}

export interface StageDocument {
  id: string;
  title: string;
  duration: number; // seconds
  bpm: number;
  fixtures: Fixture[];
  lanes: Lane[];
  cues: Cue[];
  links: CueLink[];
}

export type ToolMode = 'select' | 'draw-polygon' | 'link';

export interface Viewport {
  x: number;
  y: number;
  zoom: number;
}

export interface MarqueeRect {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export interface EditorSnapshot {
  fixtures: Fixture[];
  cues: Cue[];
  links: CueLink[];
}

export const MIN_CUE_DURATION = 0.25;
export const STAGE_WIDTH = 1000;
export const STAGE_HEIGHT = 600;
