import { useCallback, useEffect, useRef, useState } from "react";
import { AmbientEngine } from "../audio/ambient";

type WindowWithWebkitAudio = Window & { webkitAudioContext?: typeof AudioContext };

function resolveAudioContext(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  return window.AudioContext ?? (window as WindowWithWebkitAudio).webkitAudioContext ?? null;
}

/**
 * Opt-in ambient audio. Nothing is created until the visitor presses the
 * sound button, so there is no autoplay and no cost on first load.
 */
export function useAmbientSound() {
  const engineRef = useRef<AmbientEngine | null>(null);
  const [playing, setPlaying] = useState(false);
  const [supported] = useState(() => resolveAudioContext() !== null);

  useEffect(
    () => () => {
      engineRef.current?.stop();
      engineRef.current = null;
    },
    [],
  );

  const toggle = useCallback(async () => {
    const AudioCtor = resolveAudioContext();
    if (!AudioCtor) return;

    if (playing) {
      engineRef.current?.stop();
      setPlaying(false);
      return;
    }

    const engine = engineRef.current ?? new AmbientEngine(AudioCtor);
    engineRef.current = engine;
    const started = await engine.start();
    setPlaying(started);
  }, [playing]);

  return { playing, toggle, supported };
}
