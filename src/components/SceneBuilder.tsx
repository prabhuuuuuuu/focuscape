import { Check, Layers3, Palette, Save } from "lucide-react";
import { OverlayType } from "../types";
import { BREAK_INTERVAL_OPTIONS, WORK_INTERVAL_OPTIONS } from "../utils/scene";
import { SoundMixer } from "./SoundMixer";

interface SceneBuilderProps {
  sceneName: string;
  intervalMinutes: number;
  breakMinutes: number;
  gradientColors: [string, string, string];
  gradientAngle: number;
  overlayType: OverlayType;
  sounds: Record<string, number>;
  audioEnabled: boolean;
  audioIssue: string | null;
  onSceneNameChange: (value: string) => void;
  onIntervalChange: (minutes: number) => void;
  onBreakChange: (minutes: number) => void;
  onGradientColorChange: (index: number, value: string) => void;
  onGradientAngleChange: (angle: number) => void;
  onOverlayChange: (overlay: OverlayType) => void;
  onTrackVolumeChange: (soundId: string, value: number) => void;
  onToggleAudio: () => void;
  onSaveScene: () => void;
}

const overlays: OverlayType[] = ["none", "particles", "clouds", "grain"];

export const SceneBuilder = ({
  sceneName,
  intervalMinutes,
  breakMinutes,
  gradientColors,
  gradientAngle,
  overlayType,
  sounds,
  audioEnabled,
  audioIssue,
  onSceneNameChange,
  onIntervalChange,
  onBreakChange,
  onGradientColorChange,
  onGradientAngleChange,
  onOverlayChange,
  onTrackVolumeChange,
  onToggleAudio,
  onSaveScene,
}: SceneBuilderProps) => (
  <section className="glass-card rounded-[32px] p-5 sm:p-6">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs uppercase tracking-[0.28em] text-textmuted">Builder</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-textmain">
          Shape your focus scene
        </h2>
      </div>
      <button
        type="button"
        onClick={onSaveScene}
        className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-gradient-to-r from-primary to-secondary px-4 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5"
      >
        <Save className="h-4 w-4" />
        Save scene
      </button>
    </div>

    <div className="grid gap-4 lg:grid-cols-[1fr,1.05fr]">
      <div className="space-y-4">
        <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
          <label className="text-sm font-semibold text-textmain" htmlFor="scene-name">
            Scene name
          </label>
          <input
            id="scene-name"
            value={sceneName}
            onChange={(event) => onSceneNameChange(event.target.value)}
            className="mt-3 w-full rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 text-sm text-textmain outline-none ring-0 transition focus:border-primary/40"
            placeholder="Nebula Sprint"
          />
        </div>

        <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-accent" />
            <p className="text-sm font-semibold text-textmain">Interval presets</p>
          </div>
          <div className="mt-4">
            <p className="mb-2 text-xs uppercase tracking-[0.24em] text-textmuted">Work</p>
            <div className="flex flex-wrap gap-2">
              {WORK_INTERVAL_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => onIntervalChange(option)}
                  className={`rounded-2xl border px-4 py-2 text-sm transition ${
                    intervalMinutes === option
                      ? "border-primary/50 bg-primary/15 text-textmain"
                      : "border-white/10 bg-white/5 text-textmuted hover:text-textmain"
                  }`}
                >
                  {option} min
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <p className="mb-2 text-xs uppercase tracking-[0.24em] text-textmuted">Break</p>
            <div className="flex flex-wrap gap-2">
              {BREAK_INTERVAL_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => onBreakChange(option)}
                  className={`rounded-2xl border px-4 py-2 text-sm transition ${
                    breakMinutes === option
                      ? "border-accent/50 bg-accent/10 text-textmain"
                      : "border-white/10 bg-white/5 text-textmuted hover:text-textmain"
                  }`}
                >
                  {option} min
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-secondary" />
            <p className="text-sm font-semibold text-textmain">Gradient builder</p>
          </div>
          <div
            className="mt-4 h-28 rounded-[22px] border border-white/10"
            style={{
              background: `linear-gradient(${gradientAngle}deg, ${gradientColors[0]}, ${gradientColors[1]}, ${gradientColors[2]})`,
            }}
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {gradientColors.map((color, index) => (
              <label key={`${color}-${index}`} className="text-xs text-textmuted">
                Color {index + 1}
                <div className="mt-2 flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/25 px-3 py-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(event) => onGradientColorChange(index, event.target.value)}
                    className="h-9 w-9 rounded-full border-none bg-transparent p-0"
                  />
                  <span className="font-mono text-sm text-textmain">{color}</span>
                </div>
              </label>
            ))}
          </div>
          <label className="mt-4 block text-xs text-textmuted">
            Angle: {gradientAngle}°
            <div className="mt-2 flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="360"
                value={gradientAngle}
                onChange={(event) => onGradientAngleChange(Number(event.target.value))}
              />
            </div>
          </label>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2">
            <Layers3 className="h-4 w-4 text-primary" />
            <p className="text-sm font-semibold text-textmain">Visual overlay</p>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {overlays.map((overlay) => (
              <button
                key={overlay}
                type="button"
                onClick={() => onOverlayChange(overlay)}
                className={`rounded-2xl border px-4 py-3 text-left text-sm capitalize transition ${
                  overlayType === overlay
                    ? "border-secondary/50 bg-secondary/15 text-textmain"
                    : "border-white/10 bg-white/5 text-textmuted hover:text-textmain"
                }`}
              >
                {overlay}
              </button>
            ))}
          </div>
        </div>
      </div>

      <SoundMixer
        sounds={sounds}
        audioEnabled={audioEnabled}
        audioIssue={audioIssue}
        onToggleAudio={onToggleAudio}
        onChange={onTrackVolumeChange}
      />
    </div>
  </section>
);
