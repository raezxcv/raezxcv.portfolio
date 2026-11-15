import { useState, useEffect, useRef, useCallback } from "react";
import { useTheme } from "./hooks/useTheme.js";
import { NAV_LINKS } from "./data/index.js";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Works from "./components/Works.jsx";
import Experience from "./components/Experience.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import LoadingScreen from "./components/LoadingScreen.jsx";
import AllProjects from "./components/AllProjects.jsx";

const SECTION_IDS = [...NAV_LINKS];

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState("home");
  const containerRef = useRef(null);
  const [currentView, setCurrentView] = useState(() => {
    const hash = window.location.hash.toLowerCase();
    const path = window.location.pathname.toLowerCase();
    return hash === "#projects" || hash === "#/projects" || path === "/projects" ? "projects" : "home";
  });

  const [isLoading, setIsLoading] = useState(() => {
    const hash = window.location.hash.toLowerCase();
    const path = window.location.pathname.toLowerCase();
    if (hash === "#projects" || hash === "#/projects" || path === "/projects") {
      return false;
    }
    return true;
  });

  const handleLoadingFinished = useCallback(() => {
    setIsLoading(false);
  }, []);

  // Listen to hash and popstate for seamless navigation & browser back/forward
  useEffect(() => {
    const handleLocationChange = () => {
      const hash = window.location.hash.toLowerCase();
      const path = window.location.pathname.toLowerCase();
      if (hash === "#projects" || hash === "#/projects" || path === "/projects") {
        setCurrentView("projects");
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        setCurrentView("home");
      }
    };

    window.addEventListener("hashchange", handleLocationChange);
    window.addEventListener("popstate", handleLocationChange);
    return () => {
      window.removeEventListener("hashchange", handleLocationChange);
      window.removeEventListener("popstate", handleLocationChange);
    };
  }, []);

  const navigateToProjects = useCallback(() => {
    window.location.hash = "#/projects";
    setCurrentView("projects");
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const navigateToHome = useCallback((targetSection = "works") => {
    window.location.hash = targetSection ? `#${targetSection}` : "";
    setCurrentView("home");
    setTimeout(() => {
      if (targetSection) {
        const el = document.getElementById(targetSection);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }
    }, 120);
  }, []);

  // Active section tracking using highly optimized native IntersectionObserver
  useEffect(() => {
    if (currentView !== "home") return;

    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -55% 0px", // Triggers when the section dominates the viewport center
      threshold: 0,
    };

    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [currentView]);

  return (
    <>
      {isLoading && <LoadingScreen onFinished={handleLoadingFinished} />}

      <div className="layout" ref={containerRef}>
        {/* Grain noise texture */}
        <div className="grain" aria-hidden="true" />

        <div className="container">
          <Navbar
            activeSection={currentView === "projects" ? "works" : activeSection}
            theme={theme}
            onToggleTheme={toggleTheme}
            onViewAllProjects={navigateToProjects}
            onGoHome={navigateToHome}
            isProjectsView={currentView === "projects"}
          />

          {currentView === "projects" ? (
            <main aria-label="All projects showcase">
              <AllProjects onBack={() => navigateToHome("works")} />
              <Footer />
            </main>
          ) : (
            <main aria-label="Portfolio main content">
              <Hero isLoaded={!isLoading} />
              <About />
              <Works onViewAllProjects={navigateToProjects} />
              <Experience />
              <Contact />
              <Footer />
            </main>
          )}
        </div>
      </div>
    </>
  );
}
