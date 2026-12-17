import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { DESKTOP_QUERY } from "../hooks/useMediaQuery";
import { EASE_OUT, fadeUp, staggerParent } from "../lib/motion";
import { Logo } from "./Logo";
import { Magnetic } from "./Magnetic";
import { SoundToggle } from "./SoundToggle";

const NAV_LINKS = [
  { label: "Platform", href: "#platform", index: "01" },
  { label: "Experience", href: "#experience", index: "02" },
  { label: "Insights", href: "#insights", index: "03" },
  { label: "Customers", href: "#customers", index: "04" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 150, damping: 28, restDelta: 0.001 });

  // Add a denser glass surface once the hero starts moving beneath the bar.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile sheet if the viewport grows into the desktop layout.
  useEffect(() => {
    const mediaQueryList = window.matchMedia(DESKTOP_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };
    mediaQueryList.addEventListener("change", onChange);
    return () => mediaQueryList.removeEventListener("change", onChange);
  }, []);

  // Lock page scroll and support Escape while the full-screen menu is open.
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className="site-header">
        <nav
          className="nav-shell"
          data-scrolled={scrolled || menuOpen}
          aria-label="Primary navigation"
        >
          <Logo />

          <div className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="nav-link">
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <SoundToggle />
            <Magnetic className="hidden sm:inline-flex">
              <a href="#access" className="btn btn-primary nav-cta">
                Get early access
                <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </a>
            </Magnetic>

            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/85 transition-colors hover:border-aqua/40 hover:text-white lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>

          <div className="nav-progress" aria-hidden="true">
            <motion.span style={{ scaleX: progress }} />
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: "easeIn" } }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            <motion.nav
              aria-label="Mobile"
              variants={staggerParent}
              initial="hidden"
              animate="show"
              className="mx-auto my-auto w-full max-w-lg"
            >
              {NAV_LINKS.map((link) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  className="mobile-menu-link"
                  variants={fadeUp}
                  onClick={closeMenu}
                >
                  {link.label}
                  <span aria-hidden="true">{link.index}</span>
                </motion.a>
              ))}

              <motion.div variants={fadeUp} className="mt-9">
                <Magnetic className="inline-flex w-full" strength={0.12}>
                  <a href="#access" className="btn btn-primary w-full" onClick={closeMenu}>
                    Get early access
                    <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden="true" />
                  </a>
                </Magnetic>
                <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
                  Private beta · Q1 2027
                </p>
                <p className="mt-3 text-center text-[0.78rem] leading-relaxed text-white/40">
                  Tip: tap <span className="text-aqua/80">Sound off</span> in the top bar for a calm
                  ambient soundtrack.
                </p>
              </motion.div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
