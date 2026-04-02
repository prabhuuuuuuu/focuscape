import { useEffect, useRef } from "react";
import { useFocusStore } from "../store/useFocusStore";

const playCompletionTone = () => {
  const AudioContextCtor =
    window.AudioContext ||
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) {
    return;
  }

  const context = new AudioContextCtor();
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(660, context.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(440, context.currentTime + 0.25);
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.55);

  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.55);
  oscillator.onended = () => {
    void context.close();
  };
};

export const ensureNotificationPermission = async () => {
  if (!("Notification" in window) || Notification.permission !== "default") {
    return;
  }

  try {
    await Notification.requestPermission();
  } catch {
    // Ignore notification prompt errors.
  }
};

export const useCompletionNotifications = () => {
  const completionEvent = useFocusStore((state) => state.completionEvent);
  const lastSeenId = useRef<number>(0);

  useEffect(() => {
    if (!completionEvent || completionEvent.id === lastSeenId.current) {
      return;
    }

    lastSeenId.current = completionEvent.id;
    playCompletionTone();

    if ("Notification" in window && Notification.permission === "granted") {
      const sessionName =
        completionEvent.sessionType === "focus" ? "Focus session" : "Break";
      new Notification(`${sessionName} complete`, {
        body:
          completionEvent.sessionType === "focus"
            ? "Nice work. Your break is ready."
            : "Break finished. Time to drop back into focus.",
      });
    }
  }, [completionEvent]);
};
