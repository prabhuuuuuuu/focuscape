import { useEffect, useRef } from "react";
import { Howl } from "howler";
import { SOUND_CATALOG } from "../data/sounds";
import { useFocusStore } from "../store/useFocusStore";
import { SoundId } from "../types";

export const useAudioEngine = () => {
  const activeSounds = useFocusStore((state) => state.activeScene.sounds);
  const audioEnabled = useFocusStore((state) => state.audioEnabled);
  const setAudioIssue = useFocusStore((state) => state.setAudioIssue);
  const howlsRef = useRef<Partial<Record<SoundId, Howl>>>({});

  useEffect(() => {
    return () => {
      Object.values(howlsRef.current).forEach((howl) => {
        howl?.stop();
        howl?.unload();
      });
    };
  }, []);

  useEffect(() => {
    if (!audioEnabled) {
      Object.values(howlsRef.current).forEach((howl) => howl?.stop());
      return;
    }

    SOUND_CATALOG.forEach((sound) => {
      const targetVolume = activeSounds[sound.id];
      if (targetVolume <= 0.01) {
        howlsRef.current[sound.id]?.stop();
        return;
      }

      if (!howlsRef.current[sound.id]) {
        howlsRef.current[sound.id] = new Howl({
          src: [sound.src],
          loop: true,
          volume: targetVolume,
          html5: true,
          onloaderror: () => {
            setAudioIssue(
              "Some sound files are missing. Add the recommended ambient tracks under /public/audio to enable playback.",
            );
          },
          onplayerror: () => {
            setAudioIssue(
              "The browser blocked or could not load one of the ambient tracks. Check the /public/audio files and try again.",
            );
          },
        });
      }

      const howl = howlsRef.current[sound.id];
      howl?.volume(targetVolume);
      if (howl && !howl.playing()) {
        howl.play();
      }
    });
  }, [activeSounds, audioEnabled, setAudioIssue]);
};
