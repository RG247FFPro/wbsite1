import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, CircleCheck, LoaderCircle, Mail } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { EASE_OUT, fadeUp, staggerParent } from "../lib/motion";
import { Logo } from "./Logo";

type FormStatus = "idle" | "submitting" | "success";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const CTA_POINTS = ["14-day guided pilot", "SOC 2-ready security", "No credit card required"];

const FOOTER_LINKS = [
  { label: "Platform", href: "#platform" },
  { label: "Experience", href: "#experience" },
  { label: "Insights", href: "#insights" },
  { label: "Customers", href: "#customers" },
  { label: "Early access", href: "#access" },
];

export function CtaFooter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_PATTERN.test(trimmed)) {
      setError("Please enter a valid work email — like you@company.com.");
      return;
    }

    setError("");
    setStatus("submitting");

    // Front-end preview only: no network request is made and nothing is stored.
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 700);
    });

    setStatus("success");
  };

  return (
    <>
      <section id="access" className="relative pb-20 pt-6 sm:pb-28 sm:pt-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute left-1/2 top-1/2 h-[36rem] w-[58rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(111,243,255,0.1),transparent)] blur-3xl" />
        </div>

        <div className="section-shell">
          <motion.div
            variants={staggerParent}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            className="cta-card px-5 py-16 text-center sm:px-10 sm:py-20 lg:px-16 lg:py-24"
          >
            {/* Decorative light + orbit details */}
            <div className="cta-beam -top-44 left-1/2 -translate-x-1/2 bg-[#6ff3ff]" aria-hidden="true" />
            <div className="cta-beam -bottom-48 -right-20 bg-[#7b61ff]" aria-hidden="true" />
            <div
              aria-hidden="true"
              className="cta-orbit pointer-events-none absolute -right-24 -top-24 h-[22rem] w-[22rem] rounded-full border border-white/[0.07] animate-spin-slower sm:-right-16 sm:-top-16 sm:h-[27rem] sm:w-[27rem]"
            >
              <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-aqua shadow-[0_0_16px_#6ff3ff]" />
            </div>
            <div
              aria-hidden="true"
              className="cta-orbit pointer-events-none absolute -bottom-28 -left-24 h-[20rem] w-[20rem] rounded-full border border-white/[0.06] animate-spin-reverse sm:-bottom-24 sm:-left-16 sm:h-[24rem] sm:w-[24rem]"
            >
              <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-violet shadow-[0_0_14px_#7b61ff]" />
            </div>

            <motion.div
              variants={fadeUp}
              className="relative inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-white/60"
            >
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping-slow rounded-full bg-aqua/70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-aqua shadow-[0_0_10px_#6ff3ff]" />
              </span>
              Private beta · Q1 2027 cohort
            </motion.div>

            <motion.h2
              variants={fadeUp}
              className="relative mx-auto mt-7 max-w-4xl text-[clamp(2.8rem,6.8vw,6rem)] font-bold leading-[0.9] tracking-[-0.065em]"
            >
              Ready to build
              <br />
              the <span className="text-gradient-anim">future?</span>
            </motion.h2>

            <motion.p
              variants={fadeUp}
              className="relative mx-auto mt-6 max-w-xl text-[0.98rem] leading-relaxed text-white/52 sm:text-[1.03rem]"
            >
              Join 120+ teams turning complexity into clarity. Early-access teams get white-glove
              onboarding, a dedicated success partner, and a direct line to the people building
              Aurelis.
            </motion.p>

            <motion.div variants={fadeUp} className="relative mx-auto mt-9 w-full max-w-xl">
              <AnimatePresence mode="wait" initial={false}>
                {status === "success" ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                    className="glass flex flex-col items-center gap-4 rounded-[1.6rem] px-6 py-6 text-center sm:flex-row sm:text-left"
                    role="status"
                    aria-live="polite"
                  >
                    <span className="grid h-11 w-11 flex-none place-items-center rounded-full border border-aqua/30 bg-aqua/10 text-aqua">
                      <CircleCheck size={22} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-display text-[1.06rem] font-bold tracking-[-0.025em] text-white">
                        You’re on the early-access list.
                      </span>
                      <span className="mt-1 block text-[0.84rem] leading-relaxed text-white/50">
                        We’ll be in touch within two business days.
                      </span>
                      <span className="mt-2 block font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
                        Preview confirmed · no email was sent
                      </span>
                    </span>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                  >
                    <div className="cta-input-wrap" data-invalid={Boolean(error)}>
                      <Mail size={18} className="flex-none text-white/35" aria-hidden="true" />
                      <label htmlFor="work-email" className="sr-only">
                        Work email
                      </label>
                      <input
                        id="work-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        className="cta-input"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          if (error) setError("");
                        }}
                        disabled={status === "submitting"}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? "email-error" : "email-note"}
                        required
                      />
                      <button
                        type="submit"
                        className="btn btn-primary h-[2.85rem] flex-none px-5 text-[0.84rem]"
                        disabled={status === "submitting"}
                      >
                        {status === "submitting" ? (
                          <>
                            <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                            Securing spot
                          </>
                        ) : (
                          <>
                            Request access
                            <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-3 min-h-[1.25rem] text-left" aria-live="polite">
                      {error ? (
                        <p
                          id="email-error"
                          role="alert"
                          className="px-4 text-[0.78rem] leading-relaxed text-[#ff9fb1] sm:px-5"
                        >
                          {error}
                        </p>
                      ) : (
                        <p
                          id="email-note"
                          className="px-4 text-[0.74rem] leading-relaxed text-white/35 sm:px-5"
                        >
                          Preview form — no email is sent or stored.
                        </p>
                      )}
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.ul
              variants={fadeUp}
              className="relative mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[0.8rem] text-white/46"
            >
              {CTA_POINTS.map((point) => (
                <li key={point} className="inline-flex items-center gap-2">
                  <CircleCheck size={14} className="text-aqua/85" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </motion.ul>
          </motion.div>
        </div>
      </section>

      <footer className="relative border-t border-white/[0.07]">
        <div className="section-shell">
          <div className="flex flex-col gap-9 py-10 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <div className="max-w-xs">
              <Logo />
              <p className="mt-4 text-[0.83rem] leading-relaxed text-white/38">
                Spatial intelligence for teams who move first. See what your data is trying to tell
                you.
              </p>
            </div>

            <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-3">
              {FOOTER_LINKS.map((link) => (
                <a key={link.href} href={link.href} className="footer-link">
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex flex-col gap-2.5 lg:items-end">
              <span className="inline-flex items-center gap-2 text-[0.78rem] text-white/50">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping-slow rounded-full bg-[#7cf5cf]/70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#7cf5cf]" />
                </span>
                All systems operational
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/28">
                © 2026 Aurelis Labs, Inc.
              </span>
            </div>
          </div>

          <div className="flex flex-col-reverse items-start justify-between gap-3 border-t border-white/[0.06] py-6 text-[0.76rem] text-white/32 sm:flex-row sm:items-center">
            <p>Designed for clarity. Built for momentum.</p>
            <div className="flex items-center gap-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em]">SF · LDN · TYO</span>
              <a href="#top" className="footer-link inline-flex items-center gap-1.5">
                Back to top
                <ArrowUp size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
