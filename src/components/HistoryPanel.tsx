import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarDays, Clock3, Trophy } from "lucide-react";
import { FocusSession } from "../types";
import { formatMinutes, isSameDate } from "../utils/format";

interface HistoryPanelProps {
  history: FocusSession[];
}

const buildChartData = (history: FocusSession[]) => {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));

    const totalMinutes = history
      .filter((session) => isSameDate(new Date(session.completedAt), date))
      .reduce((sum, session) => sum + session.durationMinutes, 0);

    return {
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      minutes: totalMinutes,
    };
  });

  return days;
};

const totalToday = (history: FocusSession[]) =>
  history
    .filter((session) => isSameDate(new Date(session.completedAt), new Date()))
    .reduce((sum, session) => sum + session.durationMinutes, 0);

const totalThisWeek = (history: FocusSession[]) => {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(now.getDate() - 6);

  return history
    .filter((session) => new Date(session.completedAt) >= start)
    .reduce((sum, session) => sum + session.durationMinutes, 0);
};

export const HistoryPanel = ({ history }: HistoryPanelProps) => {
  const todayMinutes = totalToday(history);
  const weekMinutes = totalThisWeek(history);
  const chartData = buildChartData(history);

  return (
    <section className="glass-card rounded-[28px] p-5">
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.28em] text-textmuted">History</p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-textmain">
          Focus momentum
        </h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-textmuted">
            <Clock3 className="h-4 w-4" />
            <span className="text-xs uppercase tracking-[0.2em]">Today</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-textmain">
            {formatMinutes(todayMinutes)}
          </p>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-textmuted">
            <CalendarDays className="h-4 w-4" />
            <span className="text-xs uppercase tracking-[0.2em]">7 days</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-textmain">
            {formatMinutes(weekMinutes)}
          </p>
        </div>
        <div className="rounded-[22px] border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-2 text-textmuted">
            <Trophy className="h-4 w-4" />
            <span className="text-xs uppercase tracking-[0.2em]">Sessions</span>
          </div>
          <p className="mt-3 text-2xl font-semibold text-textmain">{history.length}</p>
        </div>
      </div>

      <div className="mt-5 h-64 rounded-[24px] border border-white/10 bg-slate-950/20 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid vertical={false} stroke="rgba(148,163,184,0.12)" />
            <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: "rgba(99,102,241,0.08)" }}
              contentStyle={{
                background: "rgba(15,23,42,0.92)",
                border: "1px solid rgba(148,163,184,0.18)",
                borderRadius: "16px",
              }}
            />
            <Bar dataKey="minutes" fill="url(#historyGradient)" radius={[12, 12, 0, 0]} />
            <defs>
              <linearGradient id="historyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#14b8a6" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 space-y-3">
        {history.length === 0 && (
          <div className="rounded-[22px] border border-dashed border-white/10 bg-white/[0.03] px-4 py-6 text-sm text-textmuted">
            Complete a focus sprint to start building history.
          </div>
        )}
        {history.slice(0, 5).map((session) => (
          <div
            key={session.id}
            className="flex items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-3"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-textmain">{session.sceneName}</p>
              <p className="text-xs text-textmuted">
                {new Date(session.completedAt).toLocaleString()}
              </p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-textmain">
              {session.durationMinutes}m
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
