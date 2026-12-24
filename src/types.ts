export type ScreenId =
  | 'library'
  | 'script'
  | 'character'
  | 'scenes'
  | 'voice'
  | 'captions'
  | 'export'
  | 'workflow'
  | 'settings';

export type AspectRatio = '9:16' | '16:9' | '1:1';

export type Tone =
  | 'Inspiring'
  | 'Teaching'
  | 'Story'
  | 'Funny'
  | 'Faith-based'
  | 'Sales';

export type DurationTarget = 15 | 20 | 25 | 30 | 45 | 60;

export type Language =
  | 'English'
  | 'Nigerian Pidgin'
  | 'Yoruba'
  | 'Igbo'
  | 'Hausa';

export type CameraMove =
  | 'Static'
  | 'Slow push-in'
  | 'Pull-out'
  | 'Pan left'
  | 'Pan right'
  | 'Tilt'
  | 'Tracking'
  | 'Handheld'
  | 'Close-up';

export type VoiceStyle =
  | 'Warm teacher'
  | 'Energetic presenter'
  | 'Calm narrator'
  | 'Pastoral'
  | 'Conversational';

export type VoicePace = 2.0 | 2.5 | 3.0;

export type CaptionPreset =
  | 'Clean'
  | 'Bold Impact'
  | 'Teacher'
  | 'Karaoke-look'
  | 'Minimal';

export type CaptionPosition = 'top' | 'middle' | 'lower third';

export type ExportPresetId =
  | 'tiktok'
  | 'reels'
  | 'shorts'
  | 'landscape'
  | 'square';

export interface Brief {
  idea: string;
  niche: string;
  tone: Tone;
  durationSec: DurationTarget;
  language: Language;
  aspectRatio: AspectRatio;
}

export interface ScriptData {
  hook: string;
  fullScript: string;
  sceneBreakdown: string;
  shotList: string[];
  onScreenText: string[];
  isTemplateDraft?: boolean;
}

export interface CharacterSheet {
  name: string;
  age: string;
  appearance: string;
  outfit: string;
  voiceTraits: string;
  keyProp: string;
  setting: string;
  referenceNotes: string;
  referenceImageDataUrl: string | null;
  seed: number;
  locked: boolean;
}

export interface Scene {
  id: string;
  order: number;
  title: string;
  visualPrompt: string;
  voiceover: string;
  onScreenText: string;
  camera: CameraMove;
  durationSec: number;
  aspectRatio: AspectRatio;
}

export interface VoiceSettings {
  style: VoiceStyle;
  paceWps: VoicePace;
  language: Language;
  accentNotes: string;
}

export interface CaptionLine {
  id: string;
  sceneId: string;
  startMs: number;
  endMs: number;
  text: string;
}

export interface CaptionSettings {
  preset: CaptionPreset;
  font: 'Sora' | 'Inter' | 'JetBrains Mono';
  sizePx: number;
  textColor: string;
  position: CaptionPosition;
  maxWordsPerLine: number;
  lines: CaptionLine[];
  manuallyEdited: boolean;
  sceneSignature: string;
}

export interface ExportChecklist {
  resolution: boolean;
  safeMargins: boolean;
  captionsProofread: boolean;
  sameCharacter: boolean;
  audioClear: boolean;
  callToAction: boolean;
  watchedStartToFinish: boolean;
  rightsConfirmed: boolean;
}

export interface ExportSettings {
  presetId: ExportPresetId;
  checklist: ExportChecklist;
}

export interface Project {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  brief: Brief;
  script: ScriptData;
  character: CharacterSheet;
  scenes: Scene[];
  voice: VoiceSettings;
  captions: CaptionSettings;
  exportSettings: ExportSettings;
}

export interface WorkspacePayload {
  schemaVersion: number;
  activeProjectId: string | null;
  projects: Project[];
}

export interface ExportPreset {
  id: ExportPresetId;
  label: string;
  ratio: AspectRatio;
  width: number;
  height: number;
}

export const STORAGE_KEY = '7pvs.v1';
export const SCHEMA_VERSION = 1;

export const TONES: Tone[] = [
  'Inspiring',
  'Teaching',
  'Story',
  'Funny',
  'Faith-based',
  'Sales',
];

export const DURATIONS: DurationTarget[] = [15, 20, 25, 30, 45, 60];

export const LANGUAGES: Language[] = [
  'English',
  'Nigerian Pidgin',
  'Yoruba',
  'Igbo',
  'Hausa',
];

export const CAMERA_MOVES: CameraMove[] = [
  'Static',
  'Slow push-in',
  'Pull-out',
  'Pan left',
  'Pan right',
  'Tilt',
  'Tracking',
  'Handheld',
  'Close-up',
];

export const VOICE_STYLES: VoiceStyle[] = [
  'Warm teacher',
  'Energetic presenter',
  'Calm narrator',
  'Pastoral',
  'Conversational',
];

export const VOICE_PACES: { value: VoicePace; label: string }[] = [
  { value: 2.0, label: 'Slow (2.0 words/s)' },
  { value: 2.5, label: 'Normal (2.5 words/s)' },
  { value: 3.0, label: 'Fast (3.0 words/s)' },
];

export const CAPTION_PRESETS: CaptionPreset[] = [
  'Clean',
  'Bold Impact',
  'Teacher',
  'Karaoke-look',
  'Minimal',
];

export const EXPORT_PRESETS: ExportPreset[] = [
  { id: 'tiktok', label: 'TikTok', ratio: '9:16', width: 1080, height: 1920 },
  { id: 'reels', label: 'Reels', ratio: '9:16', width: 1080, height: 1920 },
  { id: 'shorts', label: 'Shorts', ratio: '9:16', width: 1080, height: 1920 },
  { id: 'landscape', label: 'Landscape', ratio: '16:9', width: 1920, height: 1080 },
  { id: 'square', label: 'Square', ratio: '1:1', width: 1080, height: 1080 },
];

export const CHECKLIST_ITEMS: { key: keyof ExportChecklist; label: string }[] = [
  { key: 'resolution', label: 'Resolution matches target platform' },
  { key: 'safeMargins', label: 'Safe margins checked (nothing hidden by UI)' },
  { key: 'captionsProofread', label: 'Captions proofread for spelling and timing' },
  { key: 'sameCharacter', label: 'Same character, prop, and room across scenes' },
  { key: 'audioClear', label: 'Audio is clear with steady volume' },
  { key: 'callToAction', label: 'Call to action is clear and honest' },
  { key: 'watchedStartToFinish', label: 'Watched from start to finish before posting' },
  { key: 'rightsConfirmed', label: 'Rights confirmed for all images and music' },
];
