import React, { useEffect, memo, useMemo } from "react";
import {
  FileText,
  Code,
  Award,
  Globe,
  ArrowUpRight,
  Sparkles,
  UserCheck,
} from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";
import { useProjects, useCertificates, useExperiences, usePersonalInfo } from "../hooks/usePortfolioData";

// Memoized Components
const Header = memo(() => (
  <div className="text-center lg:mb-8 mb-2 px-[5%]">
    <div className="inline-block relative group">
      <h2
        className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#6366f1] to-[#a855f7]"
        data-aos="zoom-in-up"
        data-aos-duration="600"
      >
        About Me
      </h2>
    </div>
    <p
      className="mt-2 text-gray-400 max-w-2xl mx-auto text-base sm:text-lg flex items-center justify-center gap-2"
      data-aos="zoom-in-up"
      data-aos-duration="800"
    >
      <Sparkles className="w-5 h-5 text-purple-400" />
      Transforming ideas into digital experiences
      <Sparkles className="w-5 h-5 text-purple-400" />
    </p>
  </div>
));

const ProfileImage = memo(({ profileImage = '/profile.png', hoverImage = '/11.jpg' }) => (
  <div className="flex justify-end items-center sm:p-12 sm:py-0 sm:pb-0 p-0 py-2 pb-2">
    <div className="relative group" data-aos="fade-up" data-aos-duration="1000">
      {/* Gradient backgrounds */}
      <div className="absolute -inset-6 opacity-[25%] z-0 hidden sm:block">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-indigo-500 to-purple-600 rounded-full blur-2xl animate-spin-slower" />
        <div className="absolute inset-0 bg-gradient-to-l from-fuchsia-500 via-rose-500 to-pink-600 rounded-full blur-2xl animate-pulse-slow opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-600 via-cyan-500 to-teal-400 rounded-full blur-2xl animate-float opacity-50" />
      </div>
      
      <div className="relative">
        <div className="w-72 h-72 sm:w-80 sm:h-80 rounded-full overflow-hidden shadow-[0_0_40px_rgba(120,119,198,0.3)] transform transition-all duration-700 group-hover:scale-105">
          <div className="absolute inset-0 border-4 border-white/20 rounded-full z-30 transition-all duration-700 group-hover:border-white/40 group-hover:scale-105" />

          {/* First Image (Visible by default) */}
          <div className="relative w-full h-full transition-all duration-1000 ease-in-out group-hover:opacity-0">
            <img
              src={profileImage}
              alt="Profile"
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                console.error('Failed to load profile image:', e.target.src);
                e.target.style.display = 'none';
              }}
            />
          </div>

          {/* Second Image (Shown on hover) */}
          <div className="absolute inset-0 opacity-0 transition-all duration-1000 ease-in-out group-hover:opacity-100">
            <img
              src={hoverImage}
              alt="Profile Hover"
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                console.error('Failed to load hover image:', e.target.src);
                e.target.style.display = 'none';
              }}
            />
          </div>

          {/* Overlay effects */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40 z-10 opacity-100 group-hover:opacity-0 transition-opacity duration-700 hidden sm:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-purple-500/20 via-transparent to-blue-500/20 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 hidden sm:block" />

          {/* Advanced hover effects - desktop only */}
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-700 z-20 hidden sm:block">
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-white/10 to-transparent transform translate-y-full group-hover:-translate-y-full transition-transform duration-1000 delay-100" />
            <div className="absolute inset-0 rounded-full border-8 border-white/10 scale-0 group-hover:scale-100 transition-transform duration-700 animate-pulse-slow" />
          </div>
        </div>
      </div>
    </div>
  </div>
));

const StatCard = memo(
  ({ icon: Icon, color, value, label, description, animation }) => (
    <div
      data-aos={animation}
      data-aos-duration={1300}
      className="relative group"
    >
      <div className="relative z-10 bg-gray-900/50 backdrop-blur-lg rounded-2xl p-6 border border-white/10 overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl h-full flex flex-col justify-between">
        <div
          className={`absolute -z-10 inset-0 bg-gradient-to-br ${color} opacity-10 group-hover:opacity-20 transition-opacity duration-300`}
        ></div>

        <div className="flex items-center justify-between mb-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center bg-white/10 transition-transform group-hover:rotate-6">
            <Icon className="w-8 h-8 text-white" />
          </div>
          <span
            className="text-4xl font-bold text-white"
            data-aos="fade-up-left"
            data-aos-duration="1500"
            data-aos-anchor-placement="top-bottom"
          >
            {value}
          </span>
        </div>

        <div>
          <p
            className="text-sm uppercase tracking-wider text-gray-300 mb-2"
            data-aos="fade-up"
            data-aos-duration="800"
            data-aos-anchor-placement="top-bottom"
          >
            {label}
          </p>
          <div className="flex items-center justify-between">
            <p
              className="text-xs text-gray-400"
              data-aos="fade-up"
              data-aos-duration="1000"
              data-aos-anchor-placement="top-bottom"
            >
              {description}
            </p>
            <ArrowUpRight className="w-4 h-4 text-white/50 group-hover:text-white transition-colors" />
          </div>
        </div>
      </div>
    </div>
  )
);

const AboutPage = () => {
  // Firestore data hooks
  const { data: personalInfo }    = usePersonalInfo();
  const { data: projectsList }   = useProjects();
  const { data: certsList }      = useCertificates();
  const { data: experiencesList } = useExperiences();

  // Memoized calculations
  const { totalProjects, totalCertificates, totalExperienceCompact, totalExperienceLabel } = useMemo(() => {
    const storedProjects = projectsList || [];
    const certificatesCount = (certsList || []).length;

    // Sum all experience durations (handle Present/empty exitDate)
    const now = new Date();
    const totalMs = (experiencesList || []).reduce((acc, exp) => {
      if (!exp.joiningDate) return acc;
      const start = new Date(exp.joiningDate);
      const end = (!exp.exitDate || (typeof exp.exitDate === 'string' && exp.exitDate.toLowerCase() === 'present'))
        ? now
        : new Date(exp.exitDate);
      if (isNaN(start) || isNaN(end) || end < start) return acc;
      return acc + (end - start);
    }, 0);

    // Convert totalMs to years, months, days (approximate but consistent)
    const totalDays = Math.floor(totalMs / (1000 * 60 * 60 * 24));
    const years = Math.floor(totalDays / 365);
    const daysAfterYears = totalDays % 365;
    const months = Math.floor(daysAfterYears / 30);
    const days = daysAfterYears % 30;

    const yLabel = years === 1 ? 'year' : 'years';
    const mLabel = months === 1 ? 'month' : 'months';
    const dLabel = days === 1 ? 'day' : 'days';

    const compact = `${years}y ${months}m ${days}d`;
    const label = `${years} ${yLabel} ${months} ${mLabel} ${days} ${dLabel}`;

    return {
      totalProjects: storedProjects.length,
      totalCertificates: certificatesCount,
      totalExperienceCompact: compact,
      totalExperienceLabel: label,
    };
  }, [projectsList, certsList, experiencesList]);

  // Optimized AOS initialization
  useEffect(() => {
    const initAOS = () => {
      AOS.init({
        once: false,
      });
    };

    initAOS();

    // Debounced resize handler
    let resizeTimer;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initAOS, 250);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimer);
    };
  }, []);

  // Memoized stats data
  const statsData = useMemo(
    () => [
      {
        icon: Code,
        color: "from-[#6366f1] to-[#a855f7]",
        value: totalProjects,
        label: "Total Projects",
        description: "Innovative web solutions crafted",
        animation: "fade-right",
        tab: "projects",
      },
      {
        icon: Award,
        color: "from-[#a855f7] to-[#6366f1]",
        value: totalCertificates,
        label: "Certificates",
        description: "Professional skills validated",
        animation: "fade-up",
        tab: "certificates",
      },
      {
        icon: Globe,
        color: "from-[#6366f1] to-[#a855f7]",
        value: totalExperienceCompact,
        label: "Total Experience",
        description: totalExperienceLabel,
        animation: "fade-left",
        tab: "experience",
      },
    ],
    [totalProjects, totalCertificates, totalExperienceCompact, totalExperienceLabel]
  );

  const handleStatClick = (e, tab) => {
    e.preventDefault();
    try {
      // Update URL without reloading
      const url = new URL(window.location.href);
      url.searchParams.set('tab', tab);
      window.history.replaceState({}, '', url.toString());
      // Notify Portfolio to switch tab (no reload)
      window.dispatchEvent(new CustomEvent('portfolio-tab-change', { detail: { tab } }));
      // Smooth scroll to Portfolio section
      const el = document.getElementById('Portfolio');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (_) {}
  };

  return (
    <div
      className="h-auto pb-[10%] text-white overflow-hidden px-[5%] sm:px-[5%] lg:px-[10%] mt-10 sm-mt-0"
      id="About"
    >
      <Header />

      <div className="w-full mx-auto pt-8 sm:pt-12 relative">
        <div className="flex flex-col-reverse lg:grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div className="space-y-6 text-center lg:text-left">
            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold"
              data-aos="fade-right"
              data-aos-duration="1000"
            >
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6366f1] to-[#a855f7]">
                Hello, I'm
              </span>
              <span
                className="block mt-2 text-gray-200"
                data-aos="fade-right"
                data-aos-duration="1300"
              >
                {personalInfo?.name || 'Manoj'}
              </span>
            </h2>

            <p
              className="text-base sm:text-lg lg:text-xl text-gray-400 leading-relaxed text-justify pb-4 sm:pb-0"
              data-aos="fade-right"
              data-aos-duration="1500"
            >
              {personalInfo?.aboutBio || "I'm an enthusiastic ECE student passionate about technology, coding, and problem-solving."}
            </p>

            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-4 lg:gap-4 lg:px-0 w-full">
            <a
                href={personalInfo?.resumeUrl || 'manoj_shenbagaraj_resume.pdf'}
                download
                className="w-full lg:w-auto"
              >
                <button
                  data-aos="fade-up"
                  data-aos-duration="800"
                  className="w-full lg:w-auto sm:px-6 py-2 sm:py-3 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white font-medium transition-all duration-300 hover:scale-105 flex items-center justify-center lg:justify-start gap-2 shadow-lg hover:shadow-xl animate-bounce-slow"
                >
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5" /> Download CV
                </button>
              </a>

              <a href="#Portfolio" className="w-full lg:w-auto" onClick={(e) => handleStatClick(e, 'tech')}>
                <button
                  data-aos="fade-up"
                  data-aos-duration="1000"
                  className="w-full lg:w-auto sm:px-6 py-2 sm:py-3 rounded-lg border border-[#a855f7]/50 text-[#a855f7] font-medium transition-all duration-300 hover:scale-105 flex items-center justify-center lg:justify-start gap-2 hover:bg-[#a855f7]/10 animate-bounce-slow delay-200"
                >
                  <Code className="w-4 h-4 sm:w-5 sm:h-5" /> View Tech
                </button>
              </a>
            </div>
          </div>

          <ProfileImage profileImage={personalInfo?.profileImage} hoverImage={personalInfo?.hoverImage} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
          {statsData.map((stat) => (
            <a
              key={stat.label}
              href="#Portfolio"
              onClick={(e) => handleStatClick(e, stat.tab)}
              className="block cursor-pointer"
            >
              <StatCard {...stat} />
            </a>
          ))}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-20px); }
          }
          @keyframes spin-slower {
            to { transform: rotate(360deg); }
          }
          .animate-bounce-slow { animation: bounce 3s infinite; }
          .animate-pulse-slow { animation: pulse 3s infinite; }
          .animate-spin-slower { animation: spin-slower 8s linear infinite; }
        `
      }} />
    </div>
  );
};

export default memo(AboutPage);
