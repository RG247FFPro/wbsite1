import { useId } from "react";

type LogoMarkProps = {
  className?: string;
};

/** Aurelis monogram: a cut "A" with a light-well at its base. */
export function LogoMark({ className }: LogoMarkProps) {
  const rawId = useId();
  const gradientId = `aurelis-mark-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="7" y1="4" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C5FCFF" />
          <stop offset="0.46" stopColor="#6FF3FF" />
          <stop offset="1" stopColor="#8B72FF" />
        </linearGradient>
      </defs>
      <path d="M20 3.5 35.5 35.5H28L20 18.4 12 35.5H4.5L20 3.5Z" fill={`url(#${gradientId})`} />
      <circle cx="20" cy="30.6" r="2.5" fill="#07080A" />
    </svg>
  );
}

type LogoProps = {
  className?: string;
  markClassName?: string;
  compact?: boolean;
};

/** Wordmark link that always returns to the top of the page. */
export function Logo({ className = "", markClassName = "h-7 w-7", compact = false }: LogoProps) {
  return (
    <a href="#top" className={`wordmark ${className}`} aria-label="Aurelis — back to top">
      <LogoMark className={markClassName} />
      {!compact && (
        <>
          <span>AURELIS</span>
          <sup aria-hidden="true">AI</sup>
        </>
      )}
    </a>
  );
}
