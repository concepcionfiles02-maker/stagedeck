export type SlideGroup =
  | 'Intro'
  | 'Verse'
  | 'Pre-Chorus'
  | 'Chorus'
  | 'Bridge'
  | 'Tag'
  | 'Outro'
  | 'Scripture'
  | 'Point'
  | 'Blank';

export type TransitionType =
  | 'cut'
  | 'fade'
  | 'zoom'
  | 'zoom-out'
  | 'push'
  | 'push-down'
  | 'slide-left'
  | 'slide-right'
  | 'wipe-right'
  | 'wipe-left'
  | 'iris'
  | 'flip'
  | 'blur';

export type TransitionEasing = 'smooth' | 'ease-out' | 'spring' | 'linear';

export type MaskShapeType =
  | 'rect'
  | 'ellipse'
  | 'arch'
  | 'diamond'
  | 'hexagon'
  | 'pillars'
  | 'polygon';

export interface MaskPoint {
  x: number; // 0..100 percentage of canvas width
  y: number; // 0..100 percentage of canvas height
}

export interface OutputMask {
  id: string;
  name: string;
  shape: MaskShapeType;
  // Used for rect, ellipse, arch, diamond, hexagon, pillars
  x: number; // center x % (0..100)
  y: number; // center y % (0..100)
  width: number; // width % (5..120)
  height: number; // height % (5..120)
  borderRadius: number; // px relative to 1920x1080 (for rect)
  pillarCount?: number; // 2..5 for pillars shape
  pillarGap?: number; // % gap between pillars
  // Used for custom polygon mapping
  points: MaskPoint[];
  // Blending & appearance
  feather: number; // 0..80 px blur softness
  invert: boolean; // false = keep inside visible, true = cutout inside
  opacity: number; // 0..1 opacity of the mask overlay
  color: string; // e.g. "#000000"
  target: 'all' | 'media'; // mask everything or background media only
}

export type ShowCategory = 'song' | 'scripture' | 'presentation' | 'announcement';

export type StrobeMode = 'off' | 'strobe' | 'pulse' | 'double' | 'beams' | 'quad' | 'burst' | 'rim';

export interface StrobeConfig {
  mode: StrobeMode;
  speedHz: number; // 1..12 Hz
  intensity: number; // 0.1..1
  blend: 'screen' | 'normal';
  target: 'media' | 'all';
}

export type FontFamilyChoice = 'display' | 'sans' | 'serif' | 'mono';

export type BackgroundKind = 'image' | 'motion' | 'video' | 'solid';

export interface MediaAsset {
  id: string;
  name: string;
  kind: 'image' | 'motion' | 'video';
  src: string; // URL path, motion preset id, or `idb://<id>` for uploaded files
  mimeType?: string;
  category: string;
  isUserUpload?: boolean;
}

export interface SlideStyle {
  fontFamily: FontFamilyChoice;
  fontSize: number; // px relative to 1920x1080 virtual canvas (e.g. 64 - 110)
  fontWeight: 400 | 600 | 700;
  color: string;
  textAlign: 'left' | 'center' | 'right';
  verticalAlign: 'top' | 'center' | 'bottom';
  lineHeight: number;
  letterSpacing: number; // em
  textShadow: boolean;
  textOutline: boolean;
  scrimOpacity: number; // 0 to 0.85
  paddingX: number; // %
  paddingY: number; // %
  isLowerThird?: boolean;
}

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  style: SlideStyle;
  defaultBackground?: {
    kind: BackgroundKind;
    value: string;
  };
}

export interface SlideItem {
  id: string;
  group: SlideGroup;
  label: string; // e.g. "Verse 1", "Chorus", "John 3:16"
  text: string;
  translation?: string; // optional second-language lyric line shown in italic below primary text
  chords?: string; // optional ChordPro line e.g. "[G]When the [D/F#]quiet breaks the [Em]night" (stage monitor only)
  subtext?: string; // e.g. scripture reference or speaker subtitle
  notes?: string; // visible on Stage Confidence Monitor only
  background?: {
    kind: BackgroundKind;
    value: string;
  };
  styleOverride?: Partial<SlideStyle>;
  transitionOverride?: TransitionType;
}

export interface ShowItem {
  id: string;
  title: string;
  subtitle?: string; // artist, speaker, or reference
  category: ShowCategory;
  key?: string; // musical key e.g. "G"
  transpose?: number; // semitones -11..+11 for stage chords
  tempo?: number; // BPM
  themeId: string;
  defaultBackground?: {
    kind: BackgroundKind;
    value: string;
  };
  autoAdvanceSec?: number; // 0 / undefined = manual
  loop?: boolean;
  slides: SlideItem[];
  updatedAt: number;
}

export interface ServiceItemRef {
  id: string;
  showId: string;
  note?: string;
}

export interface ServiceProject {
  id: string;
  name: string;
  dateLabel: string;
  items: ServiceItemRef[];
}

export interface OverlayPreset {
  id: string;
  name: string;
  kind: 'lower-third' | 'banner' | 'alert';
  title: string;
  subtitle?: string;
  accentColor: string;
}

export interface StudioTimer {
  id: string;
  name: string;
  mode: 'countdown' | 'countup';
  durationSec: number;
  running: boolean;
  startedAt: number | null; // epoch ms when started/resumed
  elapsedBeforePauseSec: number;
  showOnOutput: boolean;
}

export interface StageConfig {
  showClock: boolean;
  showNextSlide: boolean;
  showNotes: boolean;
  showTimer: boolean;
  stageMessage: string;
  messageVisible: boolean;
  fontSizeScale: number; // 0.8 - 1.3
}

export interface LiveOutputState {
  activeShowId: string | null;
  activeSlideId: string | null;
  activeSlide: SlideItem | null;
  nextSlide: SlideItem | null;
  activeShowTitle: string;
  activeShowSubtitle: string;
  activeTranspose: number;
  showTranslation: boolean;
  strobe: StrobeConfig;
  blinderPulseId: number; // incremented on each one-shot blinder hit
  activeBackground: {
    kind: BackgroundKind;
    value: string;
  };
  activeStyle: SlideStyle;
  transition: TransitionType;
  transitionDurationMs: number;
  transitionEasing: TransitionEasing;
  activeMask: OutputMask | null;
  maskEnabled: boolean;
  blackout: boolean;
  clearText: boolean;
  clearMedia: boolean;
  logoVisible: boolean;
  logoText: string;
  logoSubtext: string;
  frozen: boolean;
  activeOverlay: OverlayPreset | null;
  activeTimer: StudioTimer | null;
  stageConfig: StageConfig;
  slideIndex: number;
  slideCount: number;
  revision: number;
  publishedAt: number;
}

export type ConsoleTab = 'show' | 'edit' | 'scripture' | 'masks' | 'stage';
export type DrawerTab = 'shows' | 'scripture' | 'media' | 'overlays' | 'timers' | 'themes' | 'fx';

export interface StudioSnapshot {
  projects: ServiceProject[];
  activeProjectId: string;
  shows: ShowItem[];
  themes: ThemePreset[];
  media: MediaAsset[];
  overlays: OverlayPreset[];
  timers: StudioTimer[];
  masks: OutputMask[];
  activeMaskId: string | null;
  maskEnabled: boolean;
  showTranslation: boolean;
  strobe: StrobeConfig;
  stageConfig: StageConfig;
  transition: TransitionType;
  transitionDurationMs: number;
  transitionEasing: TransitionEasing;
  logoText: string;
  logoSubtext: string;
  safeAreaVisible: boolean;
}
