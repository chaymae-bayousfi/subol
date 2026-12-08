import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import WhyChooseSubol from "./components/WhyChooseSubol";
import HowItWorks from "./components/HowItWorks";
import AdventureCompanion from "./components/AdventureCompanion";
import LandingFinalCTA from "./components/LandingFinalCTA";
import Footer from "@/components/Footer";
import DestinationsSection from "./components/DestinationsSection";

export default function LandingPage() {
  return (
    <>
      <Navbar />

      <main>
        <HeroSection />
        <DestinationsSection />
        <WhyChooseSubol />
        <HowItWorks />
        <AdventureCompanion />
        <LandingFinalCTA />
      </main>

      <Footer />
    </>
  );
}
