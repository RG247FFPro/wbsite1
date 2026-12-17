/**
 * Full-viewport, fixed backdrop: drifting aurora glows and two layers of
 * softly twinkling stars. Purely decorative and GPU-cheap (transform + opacity).
 */
export function AmbientBackdrop() {
  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <div className="ambient-orb ambient-orb-a" />
      <div className="ambient-orb ambient-orb-b" />
      <div className="ambient-orb ambient-orb-c" />
      <div className="ambient-stars ambient-stars-a" />
      <div className="ambient-stars ambient-stars-b" />
      <div className="ambient-vignette" />
    </div>
  );
}
