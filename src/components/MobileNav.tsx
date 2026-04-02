import { Clock3, Palette, Waves } from "lucide-react";

type MobileTab = "timer" | "scenes" | "history";

interface MobileNavProps {
  activeTab: MobileTab;
  onChange: (tab: MobileTab) => void;
}

const tabs: { id: MobileTab; label: string; icon: typeof Clock3 }[] = [
  { id: "timer", label: "Timer", icon: Clock3 },
  { id: "scenes", label: "Scenes", icon: Palette },
  { id: "history", label: "History", icon: Waves },
];

export const MobileNav = ({ activeTab, onChange }: MobileNavProps) => (
  <div className="fixed inset-x-4 bottom-4 z-40 rounded-[28px] border border-white/10 bg-slate-950/80 p-2 backdrop-blur xl:hidden">
    <div className="grid grid-cols-3 gap-2">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`rounded-[20px] px-3 py-3 text-sm transition ${
              active
                ? "bg-gradient-to-r from-primary to-secondary text-white"
                : "text-textmuted"
            }`}
          >
            <div className="flex flex-col items-center gap-1">
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </div>
          </button>
        );
      })}
    </div>
  </div>
);
