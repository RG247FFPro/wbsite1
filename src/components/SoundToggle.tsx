import { VolumeX } from "lucide-react";
import { useAmbientSound } from "../hooks/useAmbientSound";

/** Glass pill that starts and stops the generative ambient soundscape. */
export function SoundToggle() {
  const { playing, toggle, supported } = useAmbientSound();
  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      aria-pressed={playing}
      aria-label={playing ? "Turn ambient sound off" : "Turn ambient sound on"}
      title={playing ? "Ambient sound is on" : "Play a calm ambient soundscape"}
      className="sound-toggle"
      data-playing={playing}
    >
      {playing ? (
        <span className="eq" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : (
        <>
          <span className="sound-hint" aria-hidden="true" />
          <VolumeX size={15} strokeWidth={2} aria-hidden="true" />
        </>
      )}
      <span className="hidden md:inline">{playing ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
