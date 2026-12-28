import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import Features from "../components/landing/Features";
import About from "../components/landing/About";
import Courses from "../components/landing/Courses";
import Feedback from "../components/landing/Feedback";
import Contact from "../components/landing/Contact";
import Footer from "../components/landing/Footer";
import LandingAdsBanner from "../components/landing/LandingAdsBanner";

import background from "../assets/Hero-images/background.jpg";

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white font-sans">
      <LandingAdsBanner />

      {/* Navbar and Hero Background */}
      <div className="relative">
        {/* Background Image */}
        <div
          className="absolute inset-0 bg-cover bg-center "
          style={{
            backgroundImage: `url(${background})`,
          }}
        />

        {/* Dark Blue Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#5f839b]/40 via-[#263F52]/55 to-[#fff]/40" />

        {/* Navbar and Hero Content */}
        <div className="relative z-10">
          <Navbar />
          <Hero />
        </div>
      </div>

      <Features />

      <About />
      <Courses />
      <Feedback />

      <Contact />

      <Footer />
    </main>
  );
}
