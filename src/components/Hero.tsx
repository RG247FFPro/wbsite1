import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, Check, Play } from "lucide-react";
import { lazy, Suspense, useRef } from "react";
import type { PointerEvent } from "react";
import { EASE_OUT, fadeUp, staggerParent } from "../lib/motion";
import { HeroFallback } from "./HeroFallback";
import { Magnetic } from "./Magnetic";
import { SceneBoundary } from "./SceneBoundary";

const HeroScene = lazy(() => import("./HeroScene"));

const PILOT_POINTS = ["14-day guided pilot", "No credit card", "Live in under a day"];

function SparkGlyph() {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="hero-spark-gradient" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C8FCFF" />
          <stop offset="0.5" stopColor="#6FF3FF" />
          <stop offset="1" stopColor="#8A73FF" />
        </linearGradient>
      </defs>
      <path
        d="M32 1.5c2.8 17.3 11.2 27.5 30.5 30.5C43.2 34.8 34.8 45 32 62.5 29.2 45 20.8 34.8 1.5 32 20.8 29 29.2 18.8 32 1.5Z"
        fill="url(#hero-spark-gradient)"
      />
    </svg>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const sceneInView = useInView(sectionRef, { amount: 0.08 });

  // The canvas drifts down and softens as the hero exits the viewport.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const rawY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const rawScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const rawOpacity = useTransform(scrollYProgress, [0, 0.88], [1, 0.22]);
  const visualY = useSpring(rawY, { stiffness: 120, damping: 26, mass: 0.4 });
  const visualScale = useSpring(rawScale, { stiffness: 120, damping: 26, mass: 0.4 });

  // Subtle opposite-direction type drift for desktop pointers.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const textX = useSpring(pointerX, { stiffness: 90, damping: 20, mass: 0.6 });
  const textY = useSpring(pointerY, { stiffness: 90, damping: 20, mass: 0.6 });

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reduceMotion || event.pointerType !== "mouse" || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx * -7);
    pointerY.set(ny * -5);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="hero"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      {/* Atmosphere */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="bg-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_72%_62%_at_52%_40%,#000_8%,transparent_78%)]" />
        <div className="absolute -left-[16%] top-[4%] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(closest-side,rgba(111,243,255,0.14),transparent)] blur-3xl" />
        <div className="absolute -right-[12%] -top-[14%] h-[48rem] w-[48rem] rounded-full bg-[radial-gradient(closest-side,rgba(123,97,255,0.22),transparent)] blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-b from-transparent to-ink" />
        <div className="absolute inset-y-0 left-[5.5%] hidden w-px bg-gradient-to-b from-transparent via-white/[0.06] to-transparent xl:block" />
        <div className="absolute inset-y-0 right-[5.5%] hidden w-px bg-gradient-to-b from-transparent via-white/[0.06] to-transparent xl:block" />
      </div>

      {/* Editorial margin notes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-6 top-1/2 hidden -translate-y-1/2 2xl:block"
      >
        <span className="block font-mono text-[9px] uppercase tracking-[0.34em] text-white/25 [writing-mode:vertical-rl]">
          Est. 2026 — San Francisco · London · Tokyo
        </span>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 2xl:block"
      >
        <span className="block font-mono text-[9px] uppercase tracking-[0.34em] text-white/25 [writing-mode:vertical-rl]">
          37.7749° N / 122.4194° W — Signal, clarified
        </span>
      </div>

      <div className="section-shell">
        <div className="grid grid-cols-1 items-center lg:grid-cols-12">
          <motion.div
            variants={staggerParent}
            initial="hidden"
            animate="show"
            style={{ x: textX, y: textY }}
            className="relative z-10 lg:col-span-7 lg:col-start-1 lg:row-start-1"
          >
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/62 backdrop-blur-md"
            >
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping-slow rounded-full bg-aqua/70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-aqua shadow-[0_0_10px_#6ff3ff]" />
              </span>
              Spatial intelligence · Private beta
            </motion.div>

            <h1 className="hero-title" aria-label="Turn noise into knowing.">
              <span className="hero-line">
                <motion.span
                  className="hero-line-inner"
                  initial={{ y: "118%", rotate: 3 }}
                  animate={{ y: "0%", rotate: 0 }}
                  transition={{ duration: 1.05, ease: EASE_OUT, delay: 0.12 }}
                >
                  Turn noise
                </motion.span>
              </span>
              <span className="hero-line">
                <motion.span
                  className="hero-line-inner"
                  initial={{ y: "118%", rotate: 3 }}
                  animate={{ y: "0%", rotate: 0 }}
                  transition={{ duration: 1.05, ease: EASE_OUT, delay: 0.24 }}
                >
                  into
                  <span className="hero-spark animate-spin-slow" aria-hidden="true">
                    <SparkGlyph />
                  </span>
                </motion.span>
              </span>
              <span className="hero-line">
                <motion.span
                  className="hero-line-inner text-gradient-anim"
                  initial={{ y: "118%", rotate: 3 }}
                  animate={{ y: "0%", rotate: 0 }}
                  transition={{ duration: 1.05, ease: EASE_OUT, delay: 0.36 }}
                >
                  knowing.
                </motion.span>
              </span>
            </h1>

            <motion.p variants={fadeUp} className="hero-sub">
              Aurelis is the spatial intelligence layer for modern teams. We unify every scattered
              signal, surface what matters next, and turn it into a decision you can act on — in
              seconds.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Magnetic className="inline-flex">
                <a href="#access" className="btn btn-primary h-[3.4rem] px-7 text-[0.95rem]">
                  Start your free pilot
                  <ArrowUpRight size={18} strokeWidth={2.2} aria-hidden="true" />
                </a>
              </Magnetic>
              <a href="#experience" className="btn btn-glass h-[3.4rem] px-5">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/10 text-aqua"
                  aria-hidden="true"
                >
                  <Play size={11} fill="currentColor" strokeWidth={0} />
                </span>
                See it in motion
              </a>
            </motion.div>

            <motion.ul
              variants={fadeUp}
              className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[0.8rem] text-white/48"
            >
              {PILOT_POINTS.map((point) => (
                <li key={point} className="inline-flex items-center gap-2">
                  <Check size={14} className="text-aqua" strokeWidth={2.4} aria-hidden="true" />
                  {point}
                </li>
              ))}
            </motion.ul>
          </motion.div>

          <motion.div
            style={
              reduceMotion
                ? undefined
                : { y: visualY, scale: visualScale, opacity: rawOpacity }
            }
            className="hero-visual relative z-0 mx-auto mt-2 h-[21rem] w-full max-w-[34rem] sm:h-[27rem] lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:-ml-10 lg:mt-0 lg:h-[37rem] lg:max-w-none xl:h-[42rem]"
          >
            <Suspense fallback={<HeroFallback />}>
              <SceneBoundary fallback={<HeroFallback />}>
                <HeroScene active={sceneInView} scroll={scrollYProgress} />
              </SceneBoundary>
            </Suspense>

            {/* Floating glass readout layered over the sculpture */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[15%] left-0 z-10 hidden lg:block xl:left-2"
              animate={reduceMotion ? undefined : { y: [0, -9, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="float-chip border-aqua/20 bg-[#090b11]/70">
                <span className="eq" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  <span className="float-chip-label">Live signal</span>
                  <span className="float-chip-value">Clarity 98.4%</span>
                </span>
              </div>
            </motion.div>

            <div className="orbit-hint" aria-hidden="true">
              <span className="hero-scroll-dot" />
              Move to orbit
            </div>
          </motion.div>
        </div>
      </div>

      <a href="#platform" className="hero-scroll-cue" aria-label="Scroll to explore the platform">
        <span className="hero-scroll-dot" aria-hidden="true" />
        Scroll to explore
      </a>
    </section>
  );
}
