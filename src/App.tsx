import { useState } from "react";
import { AudioLines, BrainCircuit } from "lucide-react";
import { AISuggester } from "./components/AISuggester";
import { AmbientStage } from "./components/AmbientStage";
import { HistoryPanel } from "./components/HistoryPanel";
import { MobileNav } from "./components/MobileNav";
import { SceneBuilder } from "./components/SceneBuilder";
import { SceneLibrary } from "./components/SceneLibrary";
import { TimerPanel } from "./components/TimerPanel";
import {
  ensureNotificationPermission,
  useCompletionNotifications,
} from "./hooks/useCompletionNotifications";
import { useAudioEngine } from "./hooks/useAudioEngine";
import { useTimerEngine } from "./hooks/useTimerEngine";
import { useFocusStore } from "./store/useFocusStore";
import { requestAiSceneSuggestion } from "./utils/ai";

type MobileTab = "timer" | "scenes" | "history";

function App() {
  const [mobileTab, setMobileTab] = useState<MobileTab>("timer");
  useTimerEngine();
  useAudioEngine();
  useCompletionNotifications();

  const {
    savedScenes,
    activeScene,
    timerStatus,
    sessionType,
    durationSeconds,
    remainingSeconds,
    audioEnabled,
    audioIssue,
    taskInput,
    aiStatus,
    aiSuggestion,
    aiNotice,
    sessionHistory,
    loadScene,
    deleteScene,
    updateActiveScene,
    setIntervalMinutes,
    setBreakMinutes,
    setGradientColor,
    setGradientAngle,
    setOverlayType,
    setTrackVolume,
    toggleAudio,
    saveActiveScene,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    setTaskInput,
    setAiLoading,
    setAiSuggestion,
    setAiError,
    applyAiSuggestion,
    dismissAiSuggestion,
  } = useFocusStore((state) => state);

  const handleSuggest = async () => {
    if (!taskInput.trim()) {
      return;
    }

    setAiLoading();
    const result = await requestAiSceneSuggestion(taskInput.trim());
    if (result.scene) {
      setAiSuggestion(result.scene, result.notice);
      return;
    }

    setAiError("Unable to create a scene suggestion right now.");
  };

  const timerView = (
    <TimerPanel
      timerStatus={timerStatus}
      sessionType={sessionType}
      intervalMinutes={activeScene.intervalMinutes}
      breakMinutes={activeScene.breakMinutes}
      durationSeconds={durationSeconds}
      remainingSeconds={remainingSeconds}
      onStart={() => {
        void ensureNotificationPermission();
        startTimer();
      }}
      onPause={pauseTimer}
      onResume={resumeTimer}
      onReset={resetTimer}
    />
  );

  const sceneView = (
    <div className="space-y-6">
      <SceneBuilder
        sceneName={activeScene.name}
        intervalMinutes={activeScene.intervalMinutes}
        breakMinutes={activeScene.breakMinutes}
        gradientColors={activeScene.gradientColors}
        gradientAngle={activeScene.gradientAngle}
        overlayType={activeScene.overlayType}
        sounds={activeScene.sounds}
        audioEnabled={audioEnabled}
        audioIssue={audioIssue}
        onSceneNameChange={(value) => updateActiveScene({ name: value })}
        onIntervalChange={setIntervalMinutes}
        onBreakChange={setBreakMinutes}
        onGradientColorChange={setGradientColor}
        onGradientAngleChange={setGradientAngle}
        onOverlayChange={setOverlayType}
        onTrackVolumeChange={(soundId, value) =>
          setTrackVolume(soundId as keyof typeof activeScene.sounds, value)
        }
        onToggleAudio={toggleAudio}
        onSaveScene={saveActiveScene}
      />
      <AISuggester
        taskInput={taskInput}
        status={aiStatus}
        suggestion={aiSuggestion}
        notice={aiNotice}
        onTaskInputChange={setTaskInput}
        onSuggest={handleSuggest}
        onApply={applyAiSuggestion}
        onDismiss={dismissAiSuggestion}
      />
    </div>
  );

  const historyView = <HistoryPanel history={sessionHistory} />;

  return (
    <div className="relative min-h-screen overflow-hidden text-textmain">
      <AmbientStage
        gradientColors={activeScene.gradientColors}
        gradientAngle={activeScene.gradientAngle}
        overlayType={activeScene.overlayType}
      />
      <div className="relative mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-4 pb-28 pt-6 sm:px-6 lg:px-8 xl:pb-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs uppercase tracking-[0.32em] text-textmuted">
              <BrainCircuit className="h-4 w-4 text-accent" />
              Focuscape
            </div>
            <p className="mt-3 max-w-2xl text-sm text-textmuted">
              Build a room for the work in front of you, then let the timer carry the rhythm.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-[24px] border border-white/10 bg-white/[0.04] px-4 py-3">
            <AudioLines className="h-5 w-5 text-primary" />
            <div>
              <p className="text-sm font-medium text-textmain">
                {audioEnabled ? "Ambience live" : "Ambience paused"}
              </p>
              <p className="text-xs text-textmuted">
                Current scene: {activeScene.name}
              </p>
            </div>
          </div>
        </header>

        <div className="hidden xl:grid xl:grid-cols-[320px,minmax(0,1fr)] xl:gap-6">
          <aside className="space-y-6">
            <SceneLibrary
              savedScenes={savedScenes}
              activeSceneId={activeScene.id}
              onLoad={loadScene}
              onDelete={deleteScene}
            />
            {historyView}
          </aside>
          <main className="space-y-6">
            {timerView}
            {sceneView}
          </main>
        </div>

        <div className="space-y-6 xl:hidden">
          {mobileTab === "timer" && timerView}
          {mobileTab === "scenes" && (
            <>
              <SceneLibrary
                savedScenes={savedScenes}
                activeSceneId={activeScene.id}
                onLoad={loadScene}
                onDelete={deleteScene}
              />
              {sceneView}
            </>
          )}
          {mobileTab === "history" && historyView}
        </div>
      </div>
      <MobileNav activeTab={mobileTab} onChange={setMobileTab} />
    </div>
  );
}

export default App;
