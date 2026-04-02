import { Pause, Play, RotateCcw } from "lucide-react";
import { TimerStatus } from "../types";
import { formatMinutes } from "../utils/format";
import { TimerRing } from "./TimerRing";

interface TimerPanelProps {
  timerStatus: TimerStatus;
  sessionType: "focus" | "break";
  intervalMinutes: number;
  breakMinutes: number;
  durationSeconds: number;
  remainingSeconds: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
}

export const TimerPanel = ({
  timerStatus,
  sessionType,
  intervalMinutes,
  breakMinutes,
  durationSeconds,
  remainingSeconds,
  onStart,
  onPause,
  onResume,
  onReset,
}: TimerPanelProps) => (
  <section className="glass-card relative overflow-hidden rounded-[36px] p-6 sm:p-8">
    <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
    <div className="grid items-center gap-8 xl:grid-cols-[1fr,320px]">
      <div className="flex flex-col items-center xl:items-start">
        <div className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs uppercase tracking-[0.32em] text-textmuted">
          Ambient focus timer
        </div>
        <h1 className="mt-5 text-center text-4xl font-semibold tracking-tight text-white sm:text-5xl xl:text-left">
          Drift into work, then ease back out.
        </h1>
        <p className="mt-4 max-w-2xl text-center text-sm leading-6 text-textmuted xl:text-left">
          Pick a session length, start the countdown ring, and let your custom
          scene hold the room while you focus.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {timerStatus === "idle" && (
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-secondary px-5 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5"
            >
              <Play className="h-4 w-4" />
              Start {sessionType === "focus" ? "focus" : "break"}
            </button>
          )}
          {timerStatus === "running" && (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-textmain transition hover:-translate-y-0.5"
            >
              <Pause className="h-4 w-4" />
              Pause
            </button>
          )}
          {timerStatus === "paused" && (
            <button
              type="button"
              onClick={onResume}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-primary to-secondary px-5 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5"
            >
              <Play className="h-4 w-4" />
              Resume
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-textmuted transition hover:text-textmain"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
        <div className="mt-6 grid w-full gap-3 sm:grid-cols-2">
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-4">
            <p className="text-xs uppercase tracking-[0.24em] text-textmuted">Focus length</p>
            <p className="mt-2 text-2xl font-semibold text-textmain">
              {formatMinutes(intervalMinutes)}
            </p>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-4">
            <p className="text-xs uppercase tracking-[0.24em] text-textmuted">Break length</p>
            <p className="mt-2 text-2xl font-semibold text-textmain">
              {formatMinutes(breakMinutes)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <TimerRing
          remainingSeconds={remainingSeconds}
          durationSeconds={durationSeconds}
          sessionType={sessionType}
        />
      </div>
    </div>
  </section>
);
