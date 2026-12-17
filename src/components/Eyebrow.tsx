import type { ReactNode } from "react";

type EyebrowProps = {
  index: string;
  children: ReactNode;
  className?: string;
};

export function Eyebrow({ index, children, className = "" }: EyebrowProps) {
  return (
    <p className={`eyebrow ${className}`}>
      <span className="eyebrow-index">{index}</span>
      <span className="eyebrow-rule" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
