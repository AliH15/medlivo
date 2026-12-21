import { MainLayout } from '../layouts/MainLayout';
import { HeroSection } from '../components/home/HeroSection';
import { SpecialtiesSection } from '../components/home/SpecialtiesSection';
import { FeaturedDoctorsSection } from '../components/home/FeaturedDoctorsSection';
import { WhyChooseMedlivoSection } from '../components/home/WhyChooseMedlivoSection';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { ContactSection } from '../components/home/ContactSection';

export function HomePage() {
  return (
    <MainLayout>
      <HeroSection />
      <SpecialtiesSection />
      <FeaturedDoctorsSection />
      <WhyChooseMedlivoSection />
      <TestimonialsSection />
      <ContactSection />
    </MainLayout>
  );
}
