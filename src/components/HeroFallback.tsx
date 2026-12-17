/** Static, GPU-free stand-in for the WebGL sculpture. */
export function HeroFallback() {
  return (
    <div className="hero-canvas-fallback" aria-hidden="true">
      <div className="fallback-orb">
        <span className="fallback-ring" />
        <span className="fallback-ring" />
      </div>
    </div>
  );
}
