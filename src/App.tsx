import { MotionConfig } from "framer-motion";
import { AmbientBackdrop } from "./components/AmbientBackdrop";
import { BentoFeatures } from "./components/BentoFeatures";
import { CtaFooter } from "./components/CtaFooter";
import { CursorGlow } from "./components/CursorGlow";
import { Experience } from "./components/Experience";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { SocialProof } from "./components/SocialProof";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <AmbientBackdrop />
      <CursorGlow />

      <div className="relative min-h-screen overflow-x-clip text-white antialiased">
        <Navbar />
        <main id="main">
          <Hero />
          <BentoFeatures />
          <Experience />
          <SocialProof />
          <CtaFooter />
        </main>
      </div>
    </MotionConfig>
  );
}
