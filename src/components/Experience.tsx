import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { Gauge, TrendingDown, TrendingUp } from "lucide-react";
import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import { DESKTOP_QUERY, useMediaQuery } from "../hooks/useMediaQuery";
import { VIEWPORT_ONCE, fadeUp, staggerParent } from "../lib/motion";
import { DashboardMockup } from "./DashboardMockup";
import { Eyebrow } from "./Eyebrow";

const STEPS = [
  {
    title: "Connect everything.",
    body: "Plug in your warehouse, CRM, billing, support desk and product analytics in minutes. Aurelis maps the relationships between them automatically — no modeling project required.",
    tags: ["40+ native connectors", "Automatic data mapping"],
  },
  {
    title: "Ask anything.",
    body: "Skip the dashboards. Ask why a metric moved, what happens next, or what to do about it — and get an answer grounded in live data, with every source cited.",
    tags: ["Cited answers", "Plain-language queries"],
  },
  {
    title: "Act with confidence.",
    body: "Turn every answer into a shared decision. Route alerts to the right owner, track the impact in real time, and keep a complete trail of what changed and why.",
    tags: ["Live forecasts", "Decision trails"],
  },
];

export function Experience() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const reduceMotion = useReducedMotion();
  const isDesktop = useMediaQuery(DESKTOP_QUERY);

  const { scrollYProgress } = useScroll({
    target: scrollerRef,
    offset: ["start center", "end center"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.max(0, Math.min(STEPS.length - 1, Math.floor(value * STEPS.length)));
    setActiveStep((current) => (current === next ? current : next));
  });

  // Scroll gently rolls the mockup while the left-hand story advances.
  const rawScrollRotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-8, 0, 8]);
  const rawScrollRotateZ = useTransform(scrollYProgress, [0, 0.5, 1], [2.2, 0, -2.2]);
  const rawScrollLift = useTransform(scrollYProgress, [0, 1], [22, -22]);
  const springOptions = { stiffness: 110, damping: 26, mass: 0.5 };
  const scrollRotateY = useSpring(rawScrollRotateY, springOptions);
  const scrollRotateZ = useSpring(rawScrollRotateZ, springOptions);
  const scrollLift = useSpring(rawScrollLift, springOptions);

  // Mouse-only 3D tilt. Touch and small screens keep the mockup stable.
  const pointerTiltX = useMotionValue(0);
  const pointerTiltY = useMotionValue(0);
  const rotateX = useSpring(pointerTiltX, { stiffness: 130, damping: 19, mass: 0.5 });
  const rotateY = useSpring(pointerTiltY, { stiffness: 130, damping: 19, mass: 0.5 });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || !isDesktop || event.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    pointerTiltY.set(nx * 15);
    pointerTiltX.set(ny * -10);
  };

  const resetTilt = () => {
    pointerTiltX.set(0);
    pointerTiltY.set(0);
  };

  return (
    <section id="experience" className="relative py-24 sm:py-32 lg:pb-28 lg:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="bg-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_65%_55%_at_68%_45%,#000_5%,transparent_76%)]" />
        <div className="absolute right-[-10%] top-[18%] h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(closest-side,rgba(123,97,255,0.13),transparent)] blur-3xl" />
        <div className="absolute bottom-[8%] left-[-16%] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(111,243,255,0.08),transparent)] blur-3xl" />
      </div>

      <div className="section-shell">
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT_ONCE}
          className="max-w-4xl"
        >
          <motion.div variants={fadeUp}>
            <Eyebrow index="02">The experience</Eyebrow>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="mt-5 text-[clamp(2.4rem,5.2vw,4.6rem)] font-bold leading-[0.96] tracking-[-0.06em]"
          >
            From raw data to your next move,
            <br />
            <span className="text-white/36">in one fluid motion.</span>
          </motion.h2>
        </motion.div>

        <div
          ref={scrollerRef}
          className="relative mt-10 grid grid-cols-1 lg:mt-10 lg:grid-cols-12 lg:gap-8"
        >
          {/* Tilted, layered product UI */}
          <div className="order-1 lg:sticky lg:top-[12vh] lg:order-none lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:self-start">
            <div
              ref={stageRef}
              aria-hidden="true"
              className="showcase-stage min-h-[21rem] sm:min-h-[27rem] lg:min-h-[72vh]"
              onPointerMove={handlePointerMove}
              onPointerLeave={resetTilt}
              onPointerCancel={resetTilt}
            >
              <div className="showcase-aura" />
              <div className="showcase-rings">
                <span className="showcase-ring ring-a" />
                <span className="showcase-ring ring-b" />
              </div>

              <motion.div
                className="showcase-3d"
                style={reduceMotion ? undefined : { rotateX, rotateY }}
              >
                <motion.div
                  className="showcase-scene-inner"
                  style={
                    reduceMotion
                      ? undefined
                      : { rotateY: scrollRotateY, rotateZ: scrollRotateZ, y: scrollLift }
                  }
                >
                  <DashboardMockup />

                  {/* Layered forecast badge */}
                  <div className="showcase-float -right-2 top-[-1.4rem] sm:-right-6 sm:top-[-2rem]">
                    <div style={{ transform: "translateZ(96px)", transformStyle: "preserve-3d" }}>
                      <motion.div
                        animate={{ y: [0, -7, 0] }}
                        transition={{ duration: 5.6, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <div className="float-chip">
                          <span
                            className="relative grid h-9 w-9 flex-none place-items-center rounded-full"
                            style={{
                              background:
                                "conic-gradient(#6ff3ff 0deg 305deg, rgba(255,255,255,0.1) 305deg 360deg)",
                            }}
                          >
                            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0b0d12] text-aqua">
                              <TrendingUp size={13} strokeWidth={2.2} />
                            </span>
                          </span>
                          <span>
                            <span className="float-chip-label">Forecast confidence</span>
                            <span className="float-chip-value">94.8% · Strong</span>
                          </span>
                        </div>
                      </motion.div>
                    </div>
                  </div>

                  {/* Layered churn badge */}
                  <div className="showcase-float -left-2 bottom-[7%] sm:-left-6">
                    <div style={{ transform: "translateZ(82px)", transformStyle: "preserve-3d" }}>
                      <motion.div
                        animate={{ y: [0, 7, 0] }}
                        transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
                      >
                        <div className="float-chip">
                          <span className="grid h-9 w-9 flex-none place-items-center rounded-full border border-[#8cf5d4]/25 bg-[#8cf5d4]/10 text-[#8cf5d4]">
                            <TrendingDown size={16} strokeWidth={2.1} />
                          </span>
                          <span>
                            <span className="float-chip-label">Churn risk</span>
                            <span className="float-chip-value">−18% this quarter</span>
                          </span>
                        </div>
                      </motion.div>
                    </div>
                  </div>

                  {/* Layered speed badge */}
                  <div className="showcase-float bottom-[-1.5rem] right-1 hidden md:block lg:right-2">
                    <div style={{ transform: "translateZ(64px)", transformStyle: "preserve-3d" }}>
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ duration: 6.8, repeat: Infinity, ease: "easeInOut", delay: 0.9 }}
                      >
                        <div className="float-chip">
                          <span className="grid h-9 w-9 flex-none place-items-center rounded-full border border-aqua/25 bg-aqua/10 text-aqua">
                            <Gauge size={16} strokeWidth={2} />
                          </span>
                          <span>
                            <span className="float-chip-label">Time to insight</span>
                            <span className="float-chip-value">4.2 min avg</span>
                          </span>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Scroll-paced story */}
          <div className="relative order-2 mt-12 lg:order-none lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:mt-0">
            <div className="step-rail hidden lg:block" aria-hidden="true" />

            <ol className="relative">
              {STEPS.map((step, index) => {
                const isActive = activeStep === index;
                return (
                  <li
                    key={step.title}
                    className="relative flex gap-5 py-8 first:pt-0 last:pb-0 lg:min-h-[82vh] lg:items-center lg:py-0"
                  >
                    <span
                      className="step-dot hidden lg:grid"
                      data-active={isActive}
                      aria-hidden="true"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div
                      className={`transition-opacity duration-500 ${
                        isActive ? "lg:opacity-100" : "lg:opacity-35"
                      }`}
                    >
                      <span className="eyebrow lg:hidden">
                        <span className="eyebrow-index">0{index + 1}</span>
                        <span className="eyebrow-rule" aria-hidden="true" />
                        <span>Step {index + 1} of 3</span>
                      </span>
                      <h3 className="mt-4 text-[clamp(2rem,3.4vw,3.15rem)] font-bold leading-[1.02] tracking-[-0.055em] lg:mt-0">
                        {step.title}
                      </h3>
                      <p className="mt-4 max-w-md text-[0.97rem] leading-relaxed text-white/52">
                        {step.body}
                      </p>
                      <div className="mt-6 flex flex-wrap gap-2">
                        {step.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/48"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
