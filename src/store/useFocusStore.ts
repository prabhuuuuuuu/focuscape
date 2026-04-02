import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_SCENES } from "../data/defaultScenes";
import { CompletionEvent, FocusScene, FocusSession, SessionType, TimerStatus } from "../types";
import { BREAK_INTERVAL_OPTIONS, cloneScene, WORK_INTERVAL_OPTIONS } from "../utils/scene";

interface FocusState {
  savedScenes: FocusScene[];
  activeScene: FocusScene;
  timerStatus: TimerStatus;
  sessionType: SessionType;
  durationSeconds: number;
  remainingSeconds: number;
  targetEndTime: number | null;
  sessionStartedAt: string | null;
  audioEnabled: boolean;
  audioIssue: string | null;
  taskInput: string;
  aiStatus: "idle" | "loading" | "ready" | "error";
  aiSuggestion: FocusScene | null;
  aiNotice: string | null;
  sessionHistory: FocusSession[];
  completionEvent: CompletionEvent | null;
}

interface FocusActions {
  updateActiveScene: (patch: Partial<FocusScene>) => void;
  setGradientColor: (index: number, color: string) => void;
  setGradientAngle: (angle: number) => void;
  setOverlayType: (overlayType: FocusScene["overlayType"]) => void;
  setIntervalMinutes: (minutes: number) => void;
  setBreakMinutes: (minutes: number) => void;
  setTrackVolume: (soundId: keyof FocusScene["sounds"], volume: number) => void;
  saveActiveScene: () => void;
  loadScene: (sceneId: string) => void;
  deleteScene: (sceneId: string) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  resetTimer: () => void;
  syncTimer: (now: number) => void;
  toggleAudio: () => void;
  setAudioIssue: (message: string | null) => void;
  setTaskInput: (task: string) => void;
  setAiLoading: () => void;
  setAiSuggestion: (scene: FocusScene, notice?: string) => void;
  setAiError: (message: string) => void;
  applyAiSuggestion: () => void;
  dismissAiSuggestion: () => void;
}

type FocusStore = FocusState & FocusActions;

const focusDurationSeconds = (scene: FocusScene, sessionType: SessionType) =>
  (sessionType === "focus" ? scene.intervalMinutes : scene.breakMinutes) * 60;

const baseScene = cloneScene(DEFAULT_SCENES[0]);

export const useFocusStore = create<FocusStore>()(
  persist(
    (set, get) => ({
      savedScenes: DEFAULT_SCENES.map(cloneScene),
      activeScene: baseScene,
      timerStatus: "idle",
      sessionType: "focus",
      durationSeconds: baseScene.intervalMinutes * 60,
      remainingSeconds: baseScene.intervalMinutes * 60,
      targetEndTime: null,
      sessionStartedAt: null,
      audioEnabled: false,
      audioIssue: null,
      taskInput: "",
      aiStatus: "idle",
      aiSuggestion: null,
      aiNotice: null,
      sessionHistory: [],
      completionEvent: null,

      updateActiveScene: (patch) =>
        set((state) => {
          const activeScene = {
            ...state.activeScene,
            ...patch,
            sounds: patch.sounds
              ? { ...state.activeScene.sounds, ...patch.sounds }
              : state.activeScene.sounds,
          };

          if (state.timerStatus === "running") {
            return { activeScene };
          }

          const durationSeconds = focusDurationSeconds(activeScene, state.sessionType);
          return { activeScene, durationSeconds, remainingSeconds: durationSeconds };
        }),

      setGradientColor: (index, color) =>
        set((state) => {
          const gradientColors = [...state.activeScene.gradientColors] as FocusScene["gradientColors"];
          gradientColors[index] = color;
          const activeScene = { ...state.activeScene, gradientColors };

          if (state.timerStatus === "running") {
            return { activeScene };
          }

          const durationSeconds = focusDurationSeconds(activeScene, state.sessionType);
          return { activeScene, durationSeconds, remainingSeconds: durationSeconds };
        }),

      setGradientAngle: (angle) =>
        get().updateActiveScene({ gradientAngle: angle }),

      setOverlayType: (overlayType) =>
        get().updateActiveScene({ overlayType }),

      setIntervalMinutes: (minutes) =>
        get().updateActiveScene({
          intervalMinutes: WORK_INTERVAL_OPTIONS.includes(minutes)
            ? minutes
            : baseScene.intervalMinutes,
        }),

      setBreakMinutes: (minutes) =>
        get().updateActiveScene({
          breakMinutes: BREAK_INTERVAL_OPTIONS.includes(minutes)
            ? minutes
            : 5,
        }),

      setTrackVolume: (soundId, volume) =>
        set((state) => ({
          activeScene: {
            ...state.activeScene,
            sounds: {
              ...state.activeScene.sounds,
              [soundId]: Math.min(1, Math.max(0, volume)),
            },
          },
        })),

      saveActiveScene: () =>
        set((state) => {
          const current = cloneScene(state.activeScene);
          const isExistingCustom =
            current.origin === "custom" &&
            state.savedScenes.some((scene) => scene.id === current.id);
          const id = isExistingCustom ? current.id : `scene-${Date.now()}`;
          const savedScene: FocusScene = {
            ...current,
            id,
            origin: "custom",
            createdAt: current.createdAt ?? new Date().toISOString(),
          };
          const savedScenes = isExistingCustom
            ? state.savedScenes.map((scene) => (scene.id === id ? savedScene : scene))
            : [savedScene, ...state.savedScenes];

          return {
            savedScenes,
            activeScene: savedScene,
          };
        }),

      loadScene: (sceneId) =>
        set((state) => {
          const nextScene = state.savedScenes.find((scene) => scene.id === sceneId);
          if (!nextScene) {
            return {};
          }

          const activeScene = cloneScene(nextScene);
          if (state.timerStatus === "running") {
            return { activeScene };
          }

          const durationSeconds = focusDurationSeconds(activeScene, state.sessionType);
          return { activeScene, durationSeconds, remainingSeconds: durationSeconds };
        }),

      deleteScene: (sceneId) =>
        set((state) => {
          const scene = state.savedScenes.find((entry) => entry.id === sceneId);
          if (!scene || scene.origin !== "custom") {
            return {};
          }

          const savedScenes = state.savedScenes.filter((entry) => entry.id !== sceneId);
          const activeScene =
            state.activeScene.id === sceneId
              ? cloneScene(savedScenes[0] ?? DEFAULT_SCENES[0])
              : state.activeScene;
          const durationSeconds = focusDurationSeconds(activeScene, state.sessionType);

          return { savedScenes, activeScene, durationSeconds, remainingSeconds: durationSeconds };
        }),

      startTimer: () =>
        set((state) => {
          const durationSeconds = focusDurationSeconds(state.activeScene, state.sessionType);
          return {
            timerStatus: "running",
            durationSeconds,
            remainingSeconds: durationSeconds,
            targetEndTime: Date.now() + durationSeconds * 1000,
            sessionStartedAt: new Date().toISOString(),
          };
        }),

      pauseTimer: () =>
        set((state) => {
          if (state.timerStatus !== "running" || !state.targetEndTime) {
            return {};
          }

          const remainingSeconds = Math.max(
            0,
            Math.ceil((state.targetEndTime - Date.now()) / 1000),
          );

          return {
            timerStatus: "paused",
            remainingSeconds,
            targetEndTime: null,
          };
        }),

      resumeTimer: () =>
        set((state) => {
          if (state.timerStatus !== "paused") {
            return {};
          }

          return {
            timerStatus: "running",
            targetEndTime: Date.now() + state.remainingSeconds * 1000,
          };
        }),

      resetTimer: () =>
        set((state) => {
          const durationSeconds = focusDurationSeconds(state.activeScene, state.sessionType);
          return {
            timerStatus: "idle",
            durationSeconds,
            remainingSeconds: durationSeconds,
            targetEndTime: null,
            sessionStartedAt: null,
          };
        }),

      syncTimer: (now) => {
        const state = get();
        if (state.timerStatus !== "running" || !state.targetEndTime) {
          return;
        }

        const remainingSeconds = Math.max(0, Math.ceil((state.targetEndTime - now) / 1000));

        if (remainingSeconds > 0) {
          set({ remainingSeconds });
          return;
        }

        const completedAt = new Date().toISOString();
        const completedFocusSession =
          state.sessionType === "focus"
            ? {
                id: `session-${Date.now()}`,
                sceneId: state.activeScene.id,
                sceneName: state.activeScene.name,
                startedAt: state.sessionStartedAt ?? completedAt,
                completedAt,
                durationMinutes: state.activeScene.intervalMinutes,
              }
            : null;
        const nextSessionType: SessionType =
          state.sessionType === "focus" ? "break" : "focus";
        const durationSeconds = focusDurationSeconds(state.activeScene, nextSessionType);

        set({
          timerStatus: "idle",
          sessionType: nextSessionType,
          durationSeconds,
          remainingSeconds: durationSeconds,
          targetEndTime: null,
          sessionStartedAt: null,
          sessionHistory: completedFocusSession
            ? [completedFocusSession, ...state.sessionHistory].slice(0, 100)
            : state.sessionHistory,
          completionEvent: {
            id: (state.completionEvent?.id ?? 0) + 1,
            sessionType: state.sessionType,
            completedAt,
          },
        });
      },

      toggleAudio: () =>
        set((state) => ({
          audioEnabled: !state.audioEnabled,
        })),

      setAudioIssue: (message) => set({ audioIssue: message }),

      setTaskInput: (taskInput) => set({ taskInput }),

      setAiLoading: () =>
        set({
          aiStatus: "loading",
          aiSuggestion: null,
          aiNotice: null,
        }),

      setAiSuggestion: (scene, notice) =>
        set({
          aiStatus: "ready",
          aiSuggestion: scene,
          aiNotice: notice ?? null,
        }),

      setAiError: (message) =>
        set({
          aiStatus: "error",
          aiNotice: message,
        }),

      applyAiSuggestion: () =>
        set((state) => {
          if (!state.aiSuggestion) {
            return {};
          }

          const activeScene = cloneScene(state.aiSuggestion);
          const durationSeconds = focusDurationSeconds(activeScene, state.sessionType);
          return {
            activeScene,
            aiStatus: "idle",
            aiSuggestion: null,
            durationSeconds,
            remainingSeconds: durationSeconds,
          };
        }),

      dismissAiSuggestion: () =>
        set({
          aiStatus: "idle",
          aiSuggestion: null,
          aiNotice: null,
        }),
    }),
    {
      name: "focuscape-store",
      partialize: (state) => ({
        savedScenes: state.savedScenes,
        activeScene: state.activeScene,
        sessionHistory: state.sessionHistory,
        audioEnabled: state.audioEnabled,
      }),
    },
  ),
);
