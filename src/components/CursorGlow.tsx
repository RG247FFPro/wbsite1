import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/**
 * A faint light that trails a fine pointer. Disabled for touch devices and
 * reduced-motion visitors via CSS and this effect.
 */
export function CursorGlow() {
  const reduceMotion = useReducedMotion();
  const rawX = useMotionValue(-1000);
  const rawY = useMotionValue(-1000);
  const x = useSpring(rawX, { stiffness: 70, damping: 22, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 70, damping: 22, mass: 0.6 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible(true);
    };
    const handleLeave = () => setVisible(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, [rawX, rawY, reduceMotion]);

  return (
    <motion.div
      aria-hidden="true"
      className="cursor-glow"
      style={{ x, y }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    />
  );
}
