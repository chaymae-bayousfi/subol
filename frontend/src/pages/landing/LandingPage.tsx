
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import WhyChooseSubol from "./components/WhyChooseSubol";
import HowItWorks from "./components/HowItWorks";
import AdventureCompanion from "./components/AdventureCompanion"
import LandingFinalCTA from "./components/LandingFinalCTA";
import Footer from "./components/Footer";


export default function LandingPage() {
  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <WhyChooseSubol />
        <HowItWorks />
        <AdventureCompanion />
        <LandingFinalCTA />
      </main>

      <Footer />
    </>
  );
}
