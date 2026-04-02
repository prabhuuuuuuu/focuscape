import { Headphones, Volume2 } from "lucide-react";
import { SOUND_CATALOG } from "../data/sounds";
import styles from "./SoundVisualizer.module.css";

interface SoundMixerProps {
  sounds: Record<string, number>;
  audioEnabled: boolean;
  audioIssue: string | null;
  onToggleAudio: () => void;
  onChange: (soundId: string, value: number) => void;
}

export const SoundMixer = ({
  sounds,
  audioEnabled,
  audioIssue,
  onToggleAudio,
  onChange,
}: SoundMixerProps) => (
  <div className="rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
    <div className="mb-4 flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-textmain">Sound mixer</p>
        <p className="text-xs text-textmuted">
          Blend up to six ambient layers. Playback uses files from `/public/audio`.
        </p>
      </div>
      <button
        type="button"
        onClick={onToggleAudio}
        className={`inline-flex items-center gap-2 rounded-2xl border px-3 py-2 text-sm transition ${
          audioEnabled
            ? "border-accent/40 bg-accent/10 text-accent"
            : "border-white/10 bg-white/5 text-textmuted hover:text-textmain"
        }`}
      >
        <Headphones className="h-4 w-4" />
        {audioEnabled ? "Pause ambience" : "Play ambience"}
      </button>
    </div>
    {audioIssue && (
      <div className="mb-4 rounded-2xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-xs text-amber-100">
        {audioIssue}
      </div>
    )}
    <div className="space-y-3">
      {SOUND_CATALOG.map((sound) => {
        const volume = sounds[sound.id] ?? 0;
        return (
          <div
            key={sound.id}
            className="rounded-2xl border border-white/10 bg-slate-950/20 px-3 py-3"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-textmain">{sound.label}</span>
                </div>
                <p className="mt-1 text-xs text-textmuted">{sound.description}</p>
              </div>
              <div className={styles.visualizer}>
                {Array.from({ length: 5 }, (_, index) => (
                  <span
                    key={index}
                    className={`${styles.bar} ${
                      !audioEnabled || volume < 0.05 ? styles.idle : ""
                    }`}
                    style={{ opacity: Math.max(0.3, volume) }}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                aria-label={`${sound.label} volume`}
                type="range"
                min="0"
                max="100"
                value={Math.round(volume * 100)}
                onChange={(event) => onChange(sound.id, Number(event.target.value) / 100)}
              />
              <span className="w-10 text-right text-xs text-textmuted">
                {Math.round(volume * 100)}%
              </span>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
