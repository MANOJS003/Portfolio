import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import React, { useState, useEffect } from 'react';
import "./index.css";
import Home from "./Pages/Home";
import About from "./Pages/About";
import AnimatedBackground from "./components/Background";
import Navbar from "./components/Navbar";
import Portfolio from "./Pages/Portfolio";
import Achievement from "./Pages/Achievement";
import ContactPage from "./Pages/Contact";
import WelcomeScreen from "./Pages/WelcomeScreen";
import ProjectDetails from "./Pages/ProjectDetails";
import AdminApp from "./admin/AdminApp";
import { AnimatePresence } from 'framer-motion';
import { usePersonalInfo } from "./hooks/usePortfolioData";

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, [pathname]);

  return null;
};

// Portfolio section (welcome screen + all pages)
function PortfolioRoutes() {
  const [showWelcome, setShowWelcome] = useState(true);
  const { data: personalInfo } = usePersonalInfo();
  const ownerName = personalInfo?.name || 'Manoj';

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const navbarHeight = 80;
      window.scrollTo({ top: element.offsetTop - navbarHeight, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'portfolio', 'achievement', 'contact'];
      const scrollPosition = window.scrollY + 100;
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            window.history.pushState({}, '', `#${section}`);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <AnimatePresence mode="wait">
        {showWelcome && <WelcomeScreen onLoadingComplete={() => setShowWelcome(false)} />}
      </AnimatePresence>

      {!showWelcome && (
        <>
          <Navbar scrollToSection={scrollToSection} />
          <AnimatedBackground />
          <Routes>
            <Route path="/project/:id" element={<div className="min-h-screen"><ProjectDetails /></div>} />
            <Route path="*" element={
              <>
                <div id="home"><Home /></div>
                <div id="about"><About /></div>
                <div id="portfolio"><Portfolio /></div>
                <div id="achievement"><Achievement /></div>
                <div id="contact"><ContactPage /></div>
              </>
            } />
          </Routes>
          <footer>
            <center>
              <hr className="my-3 border-gray-400 opacity-15 sm:mx-auto lg:my-6 text-center" />
              <span className="block text-sm pb-4 text-gray-500 text-center dark:text-gray-400">
                2025 <span className="font-medium text-gray-400">{ownerName}™</span>. All Rights Reserved.
              </span>
            </center>
          </footer>
        </>
      )}
    </>
  );
}

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen w-full bg-[#030014] overflow-auto">
        <ScrollToTop />
        <Routes>
          {/* Admin panel — fully isolated */}
          <Route path="/admin/*" element={<AdminApp />} />
          {/* Portfolio — all other routes */}
          <Route path="/*" element={<PortfolioRoutes />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;