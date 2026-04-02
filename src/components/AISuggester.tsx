import { LoaderCircle, Sparkles, Wand2, X } from "lucide-react";
import { FocusScene } from "../types";

interface AISuggesterProps {
  taskInput: string;
  status: "idle" | "loading" | "ready" | "error";
  suggestion: FocusScene | null;
  notice: string | null;
  onTaskInputChange: (value: string) => void;
  onSuggest: () => void;
  onApply: () => void;
  onDismiss: () => void;
}

export const AISuggester = ({
  taskInput,
  status,
  suggestion,
  notice,
  onTaskInputChange,
  onSuggest,
  onApply,
  onDismiss,
}: AISuggesterProps) => (
  <section className="glass-card rounded-[32px] p-5 sm:p-6">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs uppercase tracking-[0.28em] text-textmuted">AI scenes</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-textmain">
          Suggest a full atmosphere
        </h2>
      </div>
      <Sparkles className="h-6 w-6 text-accent" />
    </div>

    <div className="mt-5 rounded-[24px] border border-white/10 bg-white/[0.04] p-4">
      <label className="text-sm font-semibold text-textmain" htmlFor="task-type">
        Task type
      </label>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          id="task-type"
          value={taskInput}
          onChange={(event) => onTaskInputChange(event.target.value)}
          className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 text-sm text-textmain outline-none transition focus:border-primary/40"
          placeholder="deep coding, reading, writing..."
        />
        <button
          type="button"
          onClick={onSuggest}
          disabled={!taskInput.trim() || status === "loading"}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-accent px-4 py-3 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "loading" ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="h-4 w-4" />
          )}
          Suggest
        </button>
      </div>
      <p className="mt-3 text-xs text-textmuted">
        Uses the Hugging Face Inference API when `VITE_HF_API_TOKEN` is set, with a local fallback when it isn’t.
      </p>
    </div>

    {notice && (
      <div
        className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${
          status === "error"
            ? "border-rose-400/25 bg-rose-400/10 text-rose-100"
            : "border-white/10 bg-white/[0.04] text-textmuted"
        }`}
      >
        {notice}
      </div>
    )}

    {suggestion && (
      <div className="mt-5 rounded-[26px] border border-primary/20 bg-gradient-to-br from-primary/10 via-slate-900/30 to-accent/10 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-textmuted">Suggested scene</p>
            <h3 className="mt-1 text-xl font-semibold text-textmain">{suggestion.name}</h3>
            <p className="mt-2 text-sm text-textmuted">
              {suggestion.intervalMinutes}/{suggestion.breakMinutes} min • {suggestion.overlayType}
            </p>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-full border border-white/10 p-2 text-textmuted transition hover:text-textmain"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div
          className="mt-4 h-24 rounded-[20px] border border-white/10"
          style={{
            background: `linear-gradient(${suggestion.gradientAngle}deg, ${suggestion.gradientColors[0]}, ${suggestion.gradientColors[1]}, ${suggestion.gradientColors[2]})`,
          }}
        />
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(suggestion.sounds)
            .filter(([, volume]) => volume > 0.05)
            .sort((left, right) => right[1] - left[1])
            .map(([soundId, volume]) => (
              <span
                key={soundId}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-textmain"
              >
                {soundId.replace("_", " ")} {Math.round(volume * 100)}%
              </span>
            ))}
        </div>
        <button
          type="button"
          onClick={onApply}
          className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-secondary px-4 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5"
        >
          <Sparkles className="h-4 w-4" />
          Apply scene
        </button>
      </div>
    )}
  </section>
);
