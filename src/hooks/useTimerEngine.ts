import { useEffect } from "react";
import { useFocusStore } from "../store/useFocusStore";

export const useTimerEngine = () => {
  const timerStatus = useFocusStore((state) => state.timerStatus);
  const syncTimer = useFocusStore((state) => state.syncTimer);

  useEffect(() => {
    if (timerStatus !== "running") {
      return undefined;
    }

    syncTimer(Date.now());
    const intervalId = window.setInterval(() => {
      syncTimer(Date.now());
    }, 250);

    return () => window.clearInterval(intervalId);
  }, [syncTimer, timerStatus]);
};
