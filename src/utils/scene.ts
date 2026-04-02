import { SOUND_CATALOG } from "../data/sounds";
import {
  FocusScene,
  OverlayType,
  RawAiSceneResponse,
  SceneSoundSetting,
  SoundId,
} from "../types";

export const WORK_INTERVAL_OPTIONS = [25, 50, 90];
export const BREAK_INTERVAL_OPTIONS = [5, 10, 15];
const VALID_OVERLAYS: OverlayType[] = ["none", "particles", "clouds", "grain"];

export const cloneScene = (scene: FocusScene): FocusScene => ({
  ...scene,
  gradientColors: [...scene.gradientColors] as FocusScene["gradientColors"],
  sounds: { ...scene.sounds },
});

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export const emptySoundMix = (): Record<SoundId, number> => {
  const mix = {} as Record<SoundId, number>;

  SOUND_CATALOG.forEach((sound) => {
    mix[sound.id] = 0;
  });

  return mix;
};

export const soundArrayToRecord = (sounds: SceneSoundSetting[]) => {
  const base = emptySoundMix();

  sounds.forEach((sound) => {
    if (sound.id in base) {
      base[sound.id] = clamp(sound.volume);
    }
  });

  return base;
};

export const soundRecordToArray = (sounds: Record<SoundId, number>) =>
  Object.entries(sounds)
    .map(([id, volume]) => ({
      id: id as SoundId,
      volume: clamp(volume),
    }))
    .filter((sound) => sound.volume > 0.01)
    .sort((left, right) => right.volume - left.volume);

export const buildSceneFromAiResponse = (
  response: RawAiSceneResponse,
  taskType: string,
): FocusScene => ({
  id: `ai-${taskType.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
  name: taskType.trim() ? `${toTitleCase(taskType)} Flow` : "AI Focus Scene",
  intervalMinutes: normalizeInterval(response.interval_minutes),
  breakMinutes:
    response.interval_minutes >= 90
      ? 15
      : response.interval_minutes >= 50
        ? 10
        : 5,
  gradientColors: normalizeColors(response.gradient_colors),
  gradientAngle: 140,
  overlayType: VALID_OVERLAYS.includes(response.overlay_type)
    ? response.overlay_type
    : "particles",
  sounds: soundArrayToRecord(response.sounds ?? []),
  origin: "ai",
  taskType,
  createdAt: new Date().toISOString(),
});

export const normalizeInterval = (minutes: number) => {
  if (minutes >= 90) {
    return 90;
  }

  if (minutes >= 50) {
    return 50;
  }

  return 25;
};

export const normalizeColors = (colors: string[] | undefined) => {
  const fallback: [string, string, string] = ["#0f172a", "#1e293b", "#334155"];
  if (!colors || colors.length < 3) {
    return fallback;
  }

  return colors.slice(0, 3).map((color, index) => {
    if (/^#[0-9a-f]{6}$/i.test(color)) {
      return color;
    }

    return fallback[index];
  }) as [string, string, string];
};

export const toTitleCase = (value: string) =>
  value
    .split(/\s+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
