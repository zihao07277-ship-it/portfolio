import HeroSection from './sections/HeroSection';
import WorksSection from './sections/WorksSection';
import CapabilityBand from './sections/CapabilityBand';
import AboutSection from './sections/AboutSection';
import ContactSection from './sections/ContactSection';

export default function HomePage() {
  return (
    <main className="bg-background">
      <HeroSection />
      <WorksSection />
      <CapabilityBand />
      <AboutSection />
      <ContactSection />
    </main>
  );
}