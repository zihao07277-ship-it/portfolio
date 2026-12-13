import HeroSection from './sections/HeroSection';
import WorkSection from './sections/WorkSection';
import CapabilityBand from './sections/CapabilityBand';
import AdvantagesSection from './sections/AdvantagesSection';
import ContactSection from './sections/ContactSection';

export default function HomePage() {
  return (
    <main className="bg-background">
      <HeroSection />
      <WorkSection />
      <CapabilityBand />
      <AdvantagesSection />
      <ContactSection />
    </main>
  );
}
