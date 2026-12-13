import HeroSection from './sections/HeroSection';
import WorksSection from './sections/WorksSection';
import CapabilityBand from './sections/CapabilityBand';
import AdvantagesSection from './sections/AdvantagesSection';
import ContactSection from './sections/ContactSection';

export default function HomePage() {
  return (
    <main className="bg-background">
      <HeroSection />
      <WorksSection />
      <CapabilityBand />
      <AdvantagesSection />
      <ContactSection />
    </main>
  );
}