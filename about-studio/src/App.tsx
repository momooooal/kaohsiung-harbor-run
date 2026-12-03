import { MotionConfig } from 'motion/react';
import { IntroHeaderSection } from './components/IntroHeaderSection';
import { RunnerNeedsSection } from './components/RunnerNeedsSection';
import { EvolutionTimelineSection } from './components/EvolutionTimelineSection';
import { WhatWeDoAndFooter } from './components/WhatWeDoAndFooter';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#f6f9f8] text-[#0b3451]">
          <IntroHeaderSection />
          <RunnerNeedsSection />
          <EvolutionTimelineSection />
          <WhatWeDoAndFooter />

      </div>
    </MotionConfig>
  );
}
