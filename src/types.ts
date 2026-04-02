export type SoundId =
  | "rain"
  | "cafe"
  | "white_noise"
  | "lofi"
  | "fire"
  | "wind"
  | "forest";

export type OverlayType = "none" | "particles" | "clouds" | "grain";
export type SessionType = "focus" | "break";
export type TimerStatus = "idle" | "running" | "paused";
export type SceneOrigin = "preset" | "custom" | "ai";

export interface SoundDefinition {
  id: SoundId;
  label: string;
  description: string;
  src: string;
}

export interface SceneSoundSetting {
  id: SoundId;
  volume: number;
}

export interface FocusScene {
  id: string;
  name: string;
  intervalMinutes: number;
  breakMinutes: number;
  gradientColors: [string, string, string];
  gradientAngle: number;
  overlayType: OverlayType;
  sounds: Record<SoundId, number>;
  origin: SceneOrigin;
  taskType?: string;
  createdAt?: string;
}

export interface FocusSession {
  id: string;
  sceneId: string;
  sceneName: string;
  startedAt: string;
  completedAt: string;
  durationMinutes: number;
}

export interface CompletionEvent {
  id: number;
  sessionType: SessionType;
  completedAt: string;
}

export interface RawAiSceneResponse {
  interval_minutes: number;
  sounds: SceneSoundSetting[];
  gradient_colors: [string, string, string];
  overlay_type: OverlayType;
}

export interface AiSuggestionResult {
  scene: FocusScene;
  notice?: string;
}
