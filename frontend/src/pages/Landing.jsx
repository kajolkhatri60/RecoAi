import { Navbar } from '../components/landing/Navbar';
import { Hero } from '../components/landing/Hero';
import { Features } from '../components/landing/Features';
import { HowItWorks } from '../components/landing/HowItWorks';
import { USP } from '../components/landing/USP';
import { VibeMatching } from '../components/landing/VibeMatching';
import { About } from '../components/landing/About';
import { CTA } from '../components/landing/CTA';
import { Footer } from '../components/landing/Footer';

const Landing = () => {
  return (
    <>
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <USP />
      <VibeMatching />
      <About />
      <CTA />
      <Footer />
    </>
  );
};

export default Landing;
