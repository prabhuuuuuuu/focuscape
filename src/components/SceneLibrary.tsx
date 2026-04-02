import { Bookmark, Sparkles, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { KeyboardEvent } from "react";
import { FocusScene } from "../types";
import { soundRecordToArray } from "../utils/scene";

interface SceneLibraryProps {
  savedScenes: FocusScene[];
  activeSceneId: string;
  onLoad: (sceneId: string) => void;
  onDelete: (sceneId: string) => void;
}

export const SceneLibrary = ({
  savedScenes,
  activeSceneId,
  onLoad,
  onDelete,
}: SceneLibraryProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, sceneId: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onLoad(sceneId);
    }
  };

  return (
    <section className="glass-card rounded-[28px] p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-textmuted">Scenes</p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-textmain">
            Saved atmospheres
          </h2>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-textmuted">
          {savedScenes.length} total
        </div>
      </div>
      <div className="app-scrollbar max-h-[360px] space-y-3 overflow-y-auto pr-1">
        {savedScenes.map((scene) => {
          const active = scene.id === activeSceneId;
          const soundSummary = soundRecordToArray(scene.sounds)
            .slice(0, 2)
            .map((sound) => sound.id.replace("_", " "))
            .join(" + ");

          return (
            <motion.div
              key={scene.id}
              whileHover={{ y: -2 }}
              className={`rounded-3xl border px-4 py-4 transition duration-200 ${
                active
                  ? "border-primary/50 bg-primary/15 shadow-[0_16px_36px_rgba(99,102,241,0.18)]"
                  : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  role="button"
                  tabIndex={0}
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() => onLoad(scene.id)}
                  onKeyDown={(event) => handleKeyDown(event, scene.id)}
                >
                  <div className="flex items-center gap-2">
                    {scene.origin === "ai" ? (
                      <Sparkles className="h-4 w-4 text-accent" />
                    ) : (
                      <Bookmark className="h-4 w-4 text-primary" />
                    )}
                    <span className="truncate text-sm font-semibold text-textmain">
                      {scene.name}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-textmuted">
                    {scene.intervalMinutes}/{scene.breakMinutes} min • {scene.overlayType}
                  </p>
                  <p className="mt-1 truncate text-xs text-textmuted/90">
                    {soundSummary || "silent blend"}
                  </p>
                </div>
                {scene.origin === "custom" && (
                  <button
                    type="button"
                    className="rounded-full border border-white/10 p-2 text-textmuted transition hover:border-rose-400/40 hover:text-rose-300"
                    onClick={() => onDelete(scene.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
