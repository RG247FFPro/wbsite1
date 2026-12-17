import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import {
  ArrowUpRight,
  CircleCheck,
  CreditCard,
  Database,
  Layers,
  LockKeyhole,
  MessageSquare,
  Radar,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useRef } from "react";
import type { PointerEvent, ReactNode } from "react";
import { EASE_OUT, VIEWPORT_ONCE, fadeUp, staggerParent } from "../lib/motion";
import { Eyebrow } from "./Eyebrow";
import { LogoMark } from "./Logo";

type SpotlightCardProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Glass card with a border highlight that tracks the cursor and a gentle
 * 3D tilt on mouse-driven devices. The tilt eases back on pointer leave.
 */
function SpotlightCard({ children, className = "" }: SpotlightCardProps) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 150, damping: 18, mass: 0.5 });
  const rotateY = useSpring(tiltY, { stiffness: 150, damping: 18, mass: 0.5 });

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    ref.current.style.setProperty("--my", `${event.clientY - rect.top}px`);

    if (reduceMotion || !window.matchMedia("(min-width: 768px)").matches) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    tiltY.set(nx * 7);
    tiltX.set(ny * -6);
  };

  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <motion.article
      ref={ref}
      variants={fadeUp}
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 260, damping: 26 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      className={`spotlight-card group h-full ${className}`}
    >
      <motion.div
        className="relative z-10 flex h-full flex-col p-6 sm:p-8"
        style={{ rotateX, rotateY, transformPerspective: 1100 }}
      >
        {children}
      </motion.div>
    </motion.article>
  );
}

function CardMeta({ index }: { index: string }) {
  return (
    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-white/28">
      {index} / 04
    </span>
  );
}

function SignalMesh() {
  const sources = [
    { label: "CRM", icon: Database },
    { label: "Support", icon: MessageSquare },
    { label: "Product", icon: Layers },
    { label: "Billing", icon: CreditCard },
  ];

  return (
    <div className="feature-visual mt-auto h-[12.5rem] pt-0 sm:h-[13.5rem]">
      <div className="bg-dots absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_78%)]" />
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 600 200"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="signal-line-gradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#6ff3ff" stopOpacity="0.08" />
            <stop offset="0.5" stopColor="#6ff3ff" stopOpacity="0.75" />
            <stop offset="1" stopColor="#9784ff" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <path className="signal-line" d="M118 62 C 196 62, 226 100, 300 100" />
        <path className="signal-line" d="M118 142 C 196 142, 226 100, 300 100" />
        <path className="signal-line" d="M482 60 C 404 60, 374 100, 300 100" />
        <path className="signal-line" d="M482 146 C 404 146, 374 100, 300 100" />
      </svg>

      <span className="absolute left-4 top-3.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
        Live signal mesh
      </span>
      <span className="absolute bottom-3.5 right-4 hidden items-center gap-2 font-mono text-[9px] uppercase tracking-[0.14em] text-white/35 sm:inline-flex">
        <span className="pulse-dot" aria-hidden="true" />
        4.2k events / sec
      </span>

      <div className="relative grid h-full grid-cols-[1fr_auto_1fr] items-center gap-2 px-3.5 pt-5 sm:gap-4 sm:px-6">
        <div className="flex flex-col gap-7 sm:gap-9">
          {sources.slice(0, 2).map(({ label, icon: Icon }) => (
            <span key={label} className="source-chip self-start">
              <Icon size={12} className="text-aqua" aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>

        <div className="relative grid h-[6.25rem] w-[6.25rem] place-items-center sm:h-[7.25rem] sm:w-[7.25rem]">
          <span className="absolute inset-0 rounded-full border border-aqua/25 animate-ping-slow" aria-hidden="true" />
          <span className="absolute -inset-3 rounded-full border border-white/[0.06]" aria-hidden="true" />
          <span
            className="absolute -inset-6 rounded-full border border-dashed border-white/[0.08] animate-spin-slower"
            aria-hidden="true"
          />
          <div className="relative grid h-16 w-16 place-items-center rounded-[1.35rem] border border-white/15 bg-[linear-gradient(145deg,rgba(111,243,255,0.22),rgba(123,97,255,0.18))] shadow-[0_0_54px_-8px_rgba(111,243,255,0.65)] backdrop-blur-md transition-transform duration-500 group-hover:scale-105 sm:h-[4.5rem] sm:w-[4.5rem]">
            <LogoMark className="h-8 w-8 sm:h-9 sm:w-9" />
          </div>
        </div>

        <div className="flex flex-col gap-7 sm:gap-9">
          {sources.slice(2).map(({ label, icon: Icon }) => (
            <span key={label} className="source-chip self-end">
              <Icon size={12} className="text-[#b2a3ff]" aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ForecastVisual() {
  return (
    <div className="feature-visual mt-7 flex flex-1 flex-col p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">
            Q3 revenue outlook
          </span>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-display text-[1.7rem] font-bold leading-none tracking-[-0.05em] text-white">
              $3.12M
            </span>
            <span className="rounded-full bg-[#74f1cf]/10 px-2 py-0.5 text-[10px] font-semibold text-[#8cf5d4]">
              +18.2%
            </span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-medium leading-none text-white/58">
          <span className="pulse-dot" aria-hidden="true" />
          94.8% confident
        </span>
      </div>

      <div className="relative mt-4 h-[6.5rem]">
        <svg viewBox="0 0 320 100" preserveAspectRatio="none" className="h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="forecast-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6ff3ff" stopOpacity="0.28" />
              <stop offset="0.55" stopColor="#7b61ff" stopOpacity="0.1" />
              <stop offset="1" stopColor="#7b61ff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="forecast-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#6ff3ff" />
              <stop offset="1" stopColor="#a48cff" />
            </linearGradient>
          </defs>

          {[10, 38, 66, 94].map((y) => (
            <line key={y} x1="0" x2="320" y1={y} y2={y} stroke="rgba(255,255,255,0.07)" strokeDasharray="2 5" />
          ))}

          <motion.path
            d="M0 76 C 22 74 34 66 52 68 C 70 70 82 54 100 58 C 118 62 130 52 148 48 C 166 44 178 50 196 38 C 204 33 212 34 220 31 C 240 26 256 22 274 24 C 292 25 306 16 320 14 L 320 100 L 0 100 Z"
            fill="url(#forecast-area)"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.3 }}
          />
          <motion.path
            className="chart-path"
            d="M0 76 C 22 74 34 66 52 68 C 70 70 82 54 100 58 C 118 62 130 52 148 48 C 166 44 178 50 196 38 C 204 33 212 34 220 31"
            stroke="url(#forecast-line)"
            strokeWidth="2.2"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.6, ease: EASE_OUT, delay: 0.15 }}
          />
          <line x1="220" x2="220" y1="8" y2="96" stroke="rgba(255,255,255,0.2)" strokeDasharray="2 4" />
          <path
            className="chart-path"
            d="M220 31 C 240 26 256 22 274 24 C 292 25 306 16 320 14"
            stroke="#a48cff"
            strokeWidth="2.2"
            strokeDasharray="4 5"
          />
          <circle cx="220" cy="31" r="8" fill="rgba(111,243,255,0.16)" />
          <circle cx="220" cy="31" r="3.4" fill="#d7fcff" stroke="#6ff3ff" strokeWidth="1.5" />
          <circle cx="320" cy="14" r="3" fill="#b7a6ff" />
        </svg>
      </div>

      <div className="mt-3 flex justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-white/30">
        <span>Apr</span>
        <span>Jun</span>
        <span>Aug</span>
        <span>Oct</span>
        <span className="text-aqua/70">Dec</span>
      </div>
    </div>
  );
}

function AskVisual() {
  return (
    <div className="feature-visual mt-7 flex flex-1 flex-col gap-2.5 p-3.5 sm:p-4">
      <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-3.5">
        <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
          <span className="grid h-5 w-5 place-items-center rounded-md bg-aqua/15 text-aqua">
            <Sparkles size={11} aria-hidden="true" />
          </span>
          Ask Aurelis
        </div>
        <p className="mt-3 text-[0.95rem] font-medium leading-snug text-white/90">
          Why did retention dip in EMEA?
          <span className="prompt-caret" aria-hidden="true" />
        </p>
      </div>

      <div className="flex-1 rounded-2xl border border-violet/20 bg-[linear-gradient(145deg,rgba(123,97,255,0.13),rgba(111,243,255,0.04))] p-3.5">
        <div className="flex items-center gap-2">
          <span className="pulse-dot" aria-hidden="true" />
          <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/42">
            Answer · 3 sources cited
          </span>
        </div>
        <p className="mt-2 text-[0.86rem] leading-relaxed text-white/70">
          Churn rose <strong className="font-semibold text-white">4.2%</strong> after the June
          pricing change. Three accounts drive 61% of it.
        </p>
        <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
          <div className="flex gap-1.5">
            {["Billing", "CRM", "Support"].map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[8px] text-white/45"
              >
                {tag}
              </span>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-aqua">
            Open drivers
            <ArrowUpRight size={11} aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>
  );
}

const COMPLIANCE = ["SOC 2 Type II", "GDPR & CCPA ready", "SSO / SAML & SCIM", "Private compute, zero training"];
const CONNECTORS = ["Slack", "Snowflake", "HubSpot", "Notion", "Linear", "Salesforce"];

function SecurityVisual() {
  return (
    <div className="mt-auto pt-7">
      <div className="feature-visual grid gap-5 p-5 sm:grid-cols-[1.15fr_0.85fr] sm:items-center sm:p-6">
        <ul className="relative z-10 grid gap-0">
          {COMPLIANCE.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2.5 border-b border-white/[0.06] py-2.5 text-[0.82rem] text-white/66 last:border-b-0"
            >
              <CircleCheck size={15} className="flex-none text-aqua" strokeWidth={2} aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        <div className="relative mx-auto flex h-[10rem] w-[10rem] items-center justify-center sm:h-[11.5rem] sm:w-[11.5rem]">
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,rgba(111,243,255,0.16),transparent_72%)]" aria-hidden="true" />
          <span className="absolute inset-0 rounded-full border border-white/[0.07]" aria-hidden="true" />
          <span
            className="absolute inset-4 rounded-full border border-dashed border-aqua/25 animate-spin-slower"
            aria-hidden="true"
          />
          <span className="absolute inset-[2.4rem] rounded-full border border-violet/30" aria-hidden="true" />
          <span
            className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-aqua shadow-[0_0_14px_#6ff3ff]"
            aria-hidden="true"
          />
          <span
            className="absolute bottom-4 right-2 h-1.5 w-1.5 rounded-full bg-violet shadow-[0_0_12px_#7b61ff]"
            aria-hidden="true"
          />
          <div className="relative grid h-[3.9rem] w-[3.9rem] place-items-center rounded-[1.35rem] border border-white/15 bg-[linear-gradient(145deg,rgba(111,243,255,0.2),rgba(123,97,255,0.16))] text-aqua shadow-[0_0_48px_-10px_rgba(111,243,255,0.6)] backdrop-blur-md transition-transform duration-500 group-hover:scale-105">
            <LockKeyhole size={26} strokeWidth={1.8} aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.17em] text-white/28">
          Native connectors
        </span>
        {CONNECTORS.map((name) => (
          <span
            key={name}
            className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[10px] leading-none text-white/50"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BentoFeatures() {
  return (
    <section id="platform" className="relative py-24 sm:py-32 lg:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[-18%] top-[28%] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(111,243,255,0.08),transparent)] blur-3xl" />
        <div className="absolute bottom-[4%] right-[-14%] h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(closest-side,rgba(123,97,255,0.13),transparent)] blur-3xl" />
      </div>

      <div className="section-shell">
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT_ONCE}
          className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end"
        >
          <div className="max-w-3xl">
            <motion.div variants={fadeUp}>
              <Eyebrow index="01">The platform</Eyebrow>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="mt-5 text-[clamp(2.4rem,5.2vw,4.6rem)] font-bold leading-[0.96] tracking-[-0.06em]"
            >
              One calm surface.
              <br />
              <span className="text-white/36">Every signal in focus.</span>
            </motion.h2>
          </div>
          <motion.p
            variants={fadeUp}
            className="max-w-sm text-[0.98rem] leading-relaxed text-white/50 lg:pb-1.5"
          >
            Aurelis replaces dashboard sprawl with a living map of your business — connected,
            explainable, and always one question away.
          </motion.p>
        </motion.div>

        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.12 }}
          className="mt-12 grid grid-cols-1 gap-4 md:mt-16 md:grid-cols-12 md:gap-5"
        >
          <SpotlightCard className="md:col-span-7 md:min-h-[29rem]">
            <div className="flex items-start justify-between gap-4">
              <span className="icon-tile transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:scale-105">
                <Radar size={19} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <CardMeta index="01" />
            </div>
            <h3 className="mt-6 max-w-md text-[1.75rem] font-bold leading-[1.04] tracking-[-0.045em] sm:text-[2.05rem]">
              Every signal, synthesized.
            </h3>
            <p className="mt-3 max-w-lg text-[0.94rem] leading-relaxed text-white/50">
              CRM, support, product, billing — Aurelis weaves every source into one living model of
              your business, with the context intact.
            </p>
            <div className="mt-7 flex-1">
              <SignalMesh />
            </div>
          </SpotlightCard>

          <SpotlightCard className="md:col-span-5 md:min-h-[29rem]">
            <div className="flex items-start justify-between gap-4">
              <span className="icon-tile transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:scale-105">
                <TrendingUp size={19} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <CardMeta index="02" />
            </div>
            <h3 className="mt-6 max-w-sm text-[1.75rem] font-bold leading-[1.04] tracking-[-0.045em] sm:text-[2.05rem]">
              See around corners.
            </h3>
            <p className="mt-3 max-w-md text-[0.94rem] leading-relaxed text-white/50">
              Forecast revenue, churn and demand before they happen. Every projection shows its
              reasoning, so you can pressure-test it.
            </p>
            <div className="mt-7 flex flex-1 flex-col">
              <ForecastVisual />
            </div>
          </SpotlightCard>

          <SpotlightCard className="md:col-span-5 md:min-h-[27rem]">
            <div className="flex items-start justify-between gap-4">
              <span className="icon-tile transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:scale-105">
                <Sparkles size={19} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <CardMeta index="03" />
            </div>
            <h3 className="mt-6 max-w-md text-[1.75rem] font-bold leading-[1.04] tracking-[-0.045em] sm:text-[2.05rem]">
              Ask anything. In plain language.
            </h3>
            <p className="mt-3 max-w-md text-[0.94rem] leading-relaxed text-white/50">
              Skip the dashboards. Ask why a metric moved or what to do next, and get a cited answer
              grounded in live data.
            </p>
            <div className="mt-7 flex flex-1 flex-col">
              <AskVisual />
            </div>
          </SpotlightCard>

          <SpotlightCard className="md:col-span-7 md:min-h-[27rem]">
            <div className="flex items-start justify-between gap-4">
              <span className="icon-tile transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:scale-105">
                <ShieldCheck size={19} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <CardMeta index="04" />
            </div>
            <h3 className="mt-6 max-w-md text-[1.75rem] font-bold leading-[1.04] tracking-[-0.045em] sm:text-[2.05rem]">
              Enterprise-grade from day one.
            </h3>
            <p className="mt-3 max-w-xl text-[0.94rem] leading-relaxed text-white/50">
              SSO, granular roles, private compute and full audit trails come standard. Your data
              stays yours — always encrypted, never mined.
            </p>
            <SecurityVisual />
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}
