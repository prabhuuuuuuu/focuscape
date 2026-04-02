import { motion } from "framer-motion";
import { formatSeconds } from "../utils/format";

interface TimerRingProps {
  remainingSeconds: number;
  durationSeconds: number;
  sessionType: "focus" | "break";
}

export const TimerRing = ({
  remainingSeconds,
  durationSeconds,
  sessionType,
}: TimerRingProps) => {
  const radius = 116;
  const circumference = 2 * Math.PI * radius;
  const progress =
    durationSeconds > 0 ? (durationSeconds - remainingSeconds) / durationSeconds : 0;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="relative flex h-[280px] w-[280px] items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 260 260">
        <circle
          cx="130"
          cy="130"
          r={radius}
          stroke="rgba(148, 163, 184, 0.18)"
          strokeWidth="12"
          fill="none"
        />
        <motion.circle
          cx="130"
          cy="130"
          r={radius}
          stroke="url(#timerGradient)"
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
          animate={{ strokeDashoffset: dashOffset }}
          initial={false}
          transition={{ duration: 0.25, ease: "easeOut" }}
          strokeDasharray={circumference}
        />
        <defs>
          <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="glass-card relative flex h-[220px] w-[220px] flex-col items-center justify-center rounded-full border border-white/10 bg-slate-950/30 text-center shadow-glow">
        <div className="mb-3 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs uppercase tracking-[0.32em] text-textmuted">
          {sessionType === "focus" ? "Focus Sprint" : "Recovery Break"}
        </div>
        <div className="font-mono text-5xl font-bold tracking-tight text-textmain sm:text-6xl">
          {formatSeconds(remainingSeconds)}
        </div>
        <div className="mt-3 text-sm text-textmuted">
          {Math.round(progress * 100)}% complete
        </div>
      </div>
    </div>
  );
};
