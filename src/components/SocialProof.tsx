import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { EASE_OUT, VIEWPORT_ONCE, fadeUp, staggerParent } from "../lib/motion";
import { Eyebrow } from "./Eyebrow";

type CounterProps = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
};

/** Counts up once when scrolled into view; writes directly to the DOM node. */
function Counter({ value, decimals = 0, prefix = "", suffix = "", duration = 1.9 }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !inView) return;

    const format = (latest: number) => `${prefix}${latest.toFixed(decimals)}${suffix}`;

    if (reduceMotion) {
      node.textContent = format(value);
      return;
    }

    const controls = animate(0, value, {
      duration,
      ease: EASE_OUT,
      onUpdate: (latest) => {
        node.textContent = format(latest);
      },
    });

    return () => controls.stop();
  }, [inView, reduceMotion, value, decimals, prefix, suffix, duration]);

  return <span ref={ref}>{`${prefix}${(0).toFixed(decimals)}${suffix}`}</span>;
}

const STATS = [
  {
    value: 12.4,
    decimals: 1,
    suffix: "×",
    label: "faster decisions",
    detail: "From question to confident action.",
  },
  {
    value: 94.8,
    decimals: 1,
    suffix: "%",
    label: "forecast accuracy",
    detail: "Across revenue and retention models.",
  },
  {
    value: 8.6,
    decimals: 1,
    suffix: "M",
    label: "signals analyzed daily",
    detail: "Across every connected source.",
  },
  {
    value: 38,
    prefix: "−",
    suffix: "%",
    label: "less time reporting",
    detail: "More time acting on what matters.",
  },
];

type PartnerKind = "orbit" | "diamond" | "prism" | "wave" | "bars" | "target" | "vertex" | "pulse";

type Partner = {
  name: string;
  kind: PartnerKind;
  className: string;
};

const PARTNERS: Partner[] = [
  { name: "NORTHSTAR", kind: "orbit", className: "font-display text-[0.98rem] font-extrabold tracking-[0.16em]" },
  { name: "vektor", kind: "vertex", className: "font-display text-[1.2rem] font-bold tracking-[-0.045em]" },
  { name: "HALCYON", kind: "prism", className: "text-[0.92rem] font-medium tracking-[0.26em]" },
  { name: "Lumina", kind: "wave", className: "font-display text-[1.16rem] font-bold tracking-[-0.04em]" },
  { name: "MONOLITH", kind: "bars", className: "font-display text-[0.94rem] font-extrabold tracking-[0.13em]" },
  { name: "Orbital", kind: "diamond", className: "text-[1.08rem] font-semibold tracking-[-0.025em]" },
  { name: "Kinetic", kind: "pulse", className: "font-display text-[1.12rem] font-bold tracking-[-0.035em]" },
  { name: "APERTURE", kind: "target", className: "text-[0.9rem] font-medium tracking-[0.22em]" },
];

function PartnerGlyph({ kind }: { kind: PartnerKind }) {
  const shared = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (kind) {
    case "orbit":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="3.6" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(-28 12 12)" />
        </svg>
      );
    case "diamond":
      return (
        <svg {...shared}>
          <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="2" transform="rotate(45 12 12)" />
          <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "prism":
      return (
        <svg {...shared}>
          <path d="M12 3.5 20.5 19.5H3.5L12 3.5Z" />
          <path d="M12 3.5v16" />
        </svg>
      );
    case "wave":
      return (
        <svg {...shared}>
          <path d="M2.5 15.5c3-7 6.5-7 9.5 0s6.5 7 9.5 0" />
          <path d="M2.5 9c3-7 6.5-7 9.5 0s6.5 7 9.5 0" opacity="0.45" />
        </svg>
      );
    case "bars":
      return (
        <svg {...shared}>
          <path d="M4 20V9M10 20V4M16 20V12M22 20V7" />
        </svg>
      );
    case "target":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3v18M3 12h18" opacity="0.55" />
        </svg>
      );
    case "vertex":
      return (
        <svg {...shared}>
          <path d="m4 5 8 14L20 5" />
          <path d="M8.5 5 12 11l3.5-6" opacity="0.55" />
        </svg>
      );
    case "pulse":
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="18" height="18" rx="5.5" />
          <path d="M6 12h3l2-4 2 8 2-4h3" />
        </svg>
      );
  }
}

function PartnerGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="marquee-group" aria-hidden={hidden || undefined}>
      {PARTNERS.map((partner) => (
        <span key={partner.name} className={`partner-logo ${partner.className}`}>
          <PartnerGlyph kind={partner.kind} />
          {partner.name}
        </span>
      ))}
    </div>
  );
}

export function SocialProof() {
  return (
    <section id="insights" className="relative py-24 sm:py-32 lg:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="absolute left-1/2 top-[20%] h-[36rem] w-[52rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(111,243,255,0.075),transparent)] blur-3xl" />
        <div className="absolute bottom-[10%] left-[-12%] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(closest-side,rgba(123,97,255,0.12),transparent)] blur-3xl" />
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
              <Eyebrow index="03">Proof in the numbers</Eyebrow>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="mt-5 text-[clamp(2.4rem,5.2vw,4.6rem)] font-bold leading-[0.96] tracking-[-0.06em]"
            >
              Quiet on the surface.
              <br />
              <span className="text-white/36">Loud in the results.</span>
            </motion.h2>
          </div>
          <motion.p
            variants={fadeUp}
            className="max-w-sm text-[0.98rem] leading-relaxed text-white/50 lg:pb-1.5"
          >
            Teams don’t need another dashboard. They need an edge. Here’s what changes when every
            decision starts from the same clear picture.
          </motion.p>
        </motion.div>

        {/* Animated metrics */}
        <motion.div
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          className="mt-14 grid grid-cols-2 gap-x-6 gap-y-11 sm:gap-x-10 lg:mt-20 lg:grid-cols-4 lg:gap-x-8"
        >
          {STATS.map((stat, index) => (
            <motion.div key={stat.label} variants={fadeUp} className="stat-cell">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/30">
                0{index + 1}
              </span>
              <span className="stat-number mt-4">
                <Counter
                  value={stat.value}
                  decimals={stat.decimals}
                  prefix={stat.prefix ?? ""}
                  suffix={stat.suffix ?? ""}
                />
              </span>
              <span className="mt-4 block text-[0.98rem] font-medium tracking-[-0.01em] text-white/88">
                {stat.label}
              </span>
              <span className="mt-1 block text-[0.8rem] leading-relaxed text-white/38">
                {stat.detail}
              </span>
            </motion.div>
          ))}
        </motion.div>

        {/* Partner marquee */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={VIEWPORT_ONCE}
          className="mt-20 lg:mt-24"
        >
          <div className="flex items-center gap-5">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/10" aria-hidden="true" />
            <span className="text-center font-mono text-[10px] uppercase tracking-[0.22em] text-white/34">
              Trusted by teams building what’s next
            </span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/10" aria-hidden="true" />
          </div>

          <div className="marquee-mask mt-8 py-1">
            <div className="marquee-track">
              <PartnerGroup />
              <PartnerGroup hidden />
            </div>
          </div>
        </motion.div>

        {/* Featured customer story */}
        <motion.figure
          id="customers"
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="glass relative mt-20 overflow-hidden rounded-[1.75rem] p-7 sm:rounded-[2.25rem] sm:p-10 lg:mt-24 lg:p-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(closest-side,rgba(123,97,255,0.22),transparent)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 h-[22rem] w-[22rem] rounded-full bg-[radial-gradient(closest-side,rgba(111,243,255,0.13),transparent)] blur-2xl"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 right-6 select-none font-display text-[12rem] font-extrabold leading-none text-white/[0.035] sm:right-10 sm:text-[16rem]"
          >
            ”
          </span>

          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_14rem] lg:items-end lg:gap-14">
            <div>
              <div className="flex items-center gap-3">
                <span className="eyebrow">
                  <span className="eyebrow-index">04</span>
                  <span className="eyebrow-rule" aria-hidden="true" />
                  <span>Customer story</span>
                </span>
              </div>

              <blockquote className="mt-7">
                <p className="max-w-3xl font-display text-[clamp(1.45rem,2.65vw,2.35rem)] font-semibold leading-[1.2] tracking-[-0.035em] text-white/92">
                  “Aurelis gave us something we didn’t think software could — a shared sense of
                  what happens next. Our Monday leadership meeting went from ninety minutes of
                  debate to twenty minutes of decisions.”
                </p>
              </blockquote>

              <figcaption className="mt-8 flex items-center gap-4">
                <span
                  className="grid h-12 w-12 flex-none place-items-center rounded-full border border-white/15 bg-[linear-gradient(140deg,#7ceef7,#7b61ff)] font-display text-[0.82rem] font-bold tracking-[-0.02em] text-[#05070a]"
                  aria-hidden="true"
                >
                  MC
                </span>
                <span>
                  <span className="block text-[0.95rem] font-semibold tracking-[-0.01em] text-white">
                    Maya Chen
                  </span>
                  <span className="mt-0.5 block text-[0.82rem] text-white/45">
                    Chief Operating Officer, Northstar Labs
                  </span>
                </span>
              </figcaption>
            </div>

            <div className="border-t border-white/10 pt-7 lg:border-l lg:border-t-0 lg:pl-9 lg:pt-0">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
                In the first 90 days
              </span>
              <div className="mt-4 font-display text-[clamp(3.4rem,5.5vw,4.8rem)] font-bold leading-[0.86] tracking-[-0.07em] text-gradient">
                4.2×
              </div>
              <p className="mt-4 max-w-[14rem] text-[0.88rem] leading-relaxed text-white/48">
                return on insight, measured across pricing, retention and pipeline decisions.
              </p>
            </div>
          </div>
        </motion.figure>
      </div>
    </section>
  );
}
