import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

type SceneBoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
};

type SceneBoundaryState = {
  hasError: boolean;
};

/**
 * Keeps the hero intact if WebGL is unavailable or a GPU context is lost.
 * The static CSS orb is designed to sit in the exact same spot.
 */
export class SceneBoundary extends Component<SceneBoundaryProps, SceneBoundaryState> {
  state: SceneBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("Aurelis hero scene fell back to its static orb.", error.message, info.componentStack);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
