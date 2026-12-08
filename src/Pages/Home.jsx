import React, { useState, useEffect, useRef, memo } from "react";
import {
  Github,
  Linkedin,
  Mail,
  ExternalLink,
  Instagram,
  Sparkles,
  Code2,
} from "lucide-react";
import { usePersonalInfo } from "../hooks/usePortfolioData";

// Memoized Components
const StatusBadge = memo(({ text = 'Ready to Innovate' }) => (
  <div
    className="inline-block animate-float lg:mx-0"
    data-aos="zoom-in"
    data-aos-delay="400"
  >
    <div className="relative group mt-16">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-full blur opacity-30 group-hover:opacity-50 transition duration-1000"></div>
      <div className="relative px-3 sm:px-4 py-2 rounded-full bg-black/40 border border-white/10">
        <span className="bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-transparent bg-clip-text sm:text-sm text-[0.7rem] font-medium flex items-center">
          <Sparkles className="sm:w-4 sm:h-4 w-3 h-3 mr-2 text-blue-400" />
          {text}
        </span>
      </div>
    </div>
  </div>
));

const MainTitle = memo(({ line1 = 'Full Stack', line2 = 'Developer' }) => (
  <div className="space-y-2" data-aos="fade-up" data-aos-delay="600">
    <h1 className="text-5xl sm:text-6xl md:text-6xl lg:text-6xl xl:text-7xl font-bold tracking-tight">
      <span className="relative inline-block">
        <span className="absolute -inset-2 bg-gradient-to-r from-[#6366f1] to-[#a855f7] blur-2xl opacity-20"></span>
        <span className="relative bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
          {line1}
        </span>
      </span>
      <br />
      <span className="relative inline-block mt-2">
        <span className="absolute -inset-2 bg-gradient-to-r from-[#6366f1] to-[#a855f7] blur-2xl opacity-20"></span>
        <span className="relative bg-gradient-to-r from-[#6366f1] to-[#a855f7] bg-clip-text text-transparent">
          {line2}
        </span>
      </span>
    </h1>
  </div>
));

const TechStack = memo(({ tech }) => (
  <div className="px-4 py-2 hidden sm:block rounded-full bg-white/5 border border-white/10 text-sm text-gray-300 hover:bg-white/10 transition-colors">
    {tech}
  </div>
));

const CTAButton = memo(({ href, text, icon: Icon }) => (
  <a href={href}>
    <button className="group relative w-[160px]">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-[#4f52c9] to-[#8644c5] rounded-xl opacity-50 blur-md group-hover:opacity-90 transition-all duration-700"></div>
      <div className="relative h-11 bg-[#030014] rounded-lg border border-white/10 leading-none overflow-hidden">
        <div className="absolute inset-0 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 bg-gradient-to-r from-[#4f52c9]/20 to-[#8644c5]/20"></div>
        <span className="absolute inset-0 flex items-center justify-center gap-2 text-sm group-hover:gap-3 transition-all duration-300">
          <span className="bg-gradient-to-r from-gray-200 to-white bg-clip-text text-transparent font-medium z-10">
            {text}
          </span>
          <Icon
            className={`w-4 h-4 text-gray-200 ${
              text === "Contact"
                ? "group-hover:translate-x-1"
                : "group-hover:rotate-45"
            } transform transition-all duration-300 z-10`}
          />
        </span>
      </div>
    </button>
  </a>
));

const SocialLink = memo(({ icon: Icon, link }) => (
  <a href={link} target="_blank" rel="noopener noreferrer">
    <button className="group relative p-3">
      <div className="absolute inset-0 bg-gradient-to-r from-[#6366f1] to-[#a855f7] rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
      <div className="relative rounded-xl bg-black/50 p-2 flex items-center justify-center border border-white/10 group-hover:border-white/20 transition-all duration-300">
        <Icon className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
      </div>
    </button>
  </a>
));

// Constants
const TYPING_SPEED = 100;
const ERASING_SPEED = 50;
const PAUSE_DURATION = 2000;

// Fallback defaults
const DEFAULT_WORDS = ["Electronic & Communication Student", "Tech Enthusiast"];
const DEFAULT_TECH_STACK = ["Python", "Java", "HTML", "CSS", "Bootstrap", "JavaScript", "MySQL","Nginx"];
const DEFAULT_SOCIAL_LINKS = [
  { icon: Github,    link: 'https://github.com/MANOJS003' },
  { icon: Linkedin,  link: 'https://www.linkedin.com/in/manoj-s-84a48525a/' },
  { icon: Instagram, link: 'https://www.instagram.com/manoj_shenbagaraj/' },
  { icon: Code2,     link: 'https://leetcode.com/manojshenbagaraj/' },
];

// Owns the per-character state so typing ticks don't re-render all of Home
const TypingText = memo(({ words }) => {
  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);

  useEffect(() => {
    const word = words[wordIndex % words.length];
    let timeout;
    if (isTyping) {
      if (charIndex < word.length) {
        timeout = setTimeout(() => {
          setText(word.substring(0, charIndex + 1));
          setCharIndex(charIndex + 1);
        }, TYPING_SPEED);
      } else {
        timeout = setTimeout(() => setIsTyping(false), PAUSE_DURATION);
      }
    } else if (charIndex > 0) {
      timeout = setTimeout(() => {
        setText(word.substring(0, charIndex - 1));
        setCharIndex(charIndex - 1);
      }, ERASING_SPEED);
    } else {
      setWordIndex((wordIndex + 1) % words.length);
      setIsTyping(true);
    }
    return () => clearTimeout(timeout);
  }, [charIndex, isTyping, wordIndex, words]);

  return (
    <>
      <span className="text-xl md:text-2xl bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent font-light">
        {text}
      </span>
      <span className="w-[3px] h-6 bg-gradient-to-t from-[#6366f1] to-[#a855f7] ml-1 animate-blink"></span>
    </>
  );
});

const SplineScene = memo(({ url }) => {
  const hostRef = useRef(null);

  useEffect(() => {
    let tries = 0;
    const interval = setInterval(() => {
      const logo = hostRef.current?.querySelector("spline-viewer")?.shadowRoot?.querySelector("#logo");
      if (logo) {
        logo.remove();
        clearInterval(interval);
      } else if (++tries > 60) {
        clearInterval(interval);
      }
    }, 250);
    return () => clearInterval(interval);
  }, []);

  return (
    <div ref={hostRef} className="relative z-10 w-full opacity-90" style={{ transform: "translateX(-29%)" }}>
      <spline-viewer url={url} style={{ width: "150%" }}></spline-viewer>
    </div>
  );
});

const Home = () => {
  const { data: personalInfo } = usePersonalInfo();

  // Build dynamic values with fallbacks
  const WORDS       = personalInfo?.typingWords?.length ? personalInfo.typingWords : DEFAULT_WORDS;
  const TECH_STACK  = personalInfo?.techStack?.length   ? personalInfo.techStack   : DEFAULT_TECH_STACK;
  const SOCIAL_LINKS = personalInfo?.socialLinks
    ? [
        personalInfo.socialLinks.github    && { icon: Github,    link: personalInfo.socialLinks.github },
        personalInfo.socialLinks.linkedin  && { icon: Linkedin,  link: personalInfo.socialLinks.linkedin },
        personalInfo.socialLinks.instagram && { icon: Instagram, link: personalInfo.socialLinks.instagram },
        personalInfo.socialLinks.leetcode  && { icon: Code2,     link: personalInfo.socialLinks.leetcode },
        personalInfo.socialLinks.email     && { icon: Mail,      link: `mailto:${personalInfo.socialLinks.email}` },
      ].filter(Boolean)
    : DEFAULT_SOCIAL_LINKS;

  const titleLine1    = personalInfo?.titleLine1   || 'Full Stack';
  const titleLine2    = personalInfo?.titleLine2   || 'Developer';
  const statusBadge    = personalInfo?.statusBadge || 'Ready to Innovate';
  const subtitleText   = personalInfo?.subtitle  || 'Junior Developer skilled in programming, debugging, and building efficient solutions.';
  const splineUrl      = personalInfo?.splineUrl || 'https://prod.spline.design/3EznCcHebyMht9A1/scene.splinecode';

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    return () => setIsLoaded(false);
  }, []);

  return (
    <div className="min-h-screen bg-[#030014] overflow-hidden" id="Home">
      <div
        className={`relative z-10 transition-all duration-1000 ${
          isLoaded ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="px-[5%] sm:px-[5%] lg:px-[10%] min-h-screen">
          <div className="flex flex-col lg:flex-row items-center justify-center h-screen md:justify-between gap-0 sm:gap-12 lg:gap-20">
            {/* Left Column */}
            <div
              className="h-auto py-10 flex items-center justify-start w-full max-w-4xl mr-auto aos-init aos-animate"
              data-aos="fade-right"
              data-aos-delay="200"
            >
              <div className="space-y-4 sm:space-y-6 ">
                <StatusBadge text={statusBadge} />
                <MainTitle line1={titleLine1} line2={titleLine2} />

                {/* Typing Effect */}
                <div
                  className="h-8 flex items-center"
                  data-aos="fade-up"
                  data-aos-delay="800"
                >
                  <TypingText words={WORDS} />
                </div>

                {/* Description */}
                <p
                  className="text-base md:text-lg text-gray-400 max-w-xl leading-relaxed font-light"
                  data-aos="fade-up"
                  data-aos-delay="1000"
                >
                  {subtitleText}
                </p>

                {/* Tech Stack */}
                <div
                  className="flex flex-wrap gap-3 justify-start"
                  data-aos="fade-up"
                  data-aos-delay="1200"
                >
                  {TECH_STACK.map((tech, index) => (
                    <TechStack key={index} tech={tech} />
                  ))}
                </div>

                {/* CTA Buttons */}
                <div
                  className="flex flex-row gap-3 w-full justify-start"
                  data-aos="fade-up"
                  data-aos-delay="1400"
                >
                  <CTAButton
                    href="#Portfolio"
                    text="Projects"
                    icon={ExternalLink}
                  />
                  <CTAButton href="#Contact" text="Contact" icon={Mail} />
                </div>

                {/* Social Links */}
                <div
                  className="hidden sm:flex gap-4 justify-start"
                  data-aos="fade-up"
                  data-aos-delay="1600"
                >
                  {SOCIAL_LINKS.map((social, index) => (
                    <SocialLink key={index} {...social} />
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column - Spline 3D Viewer */}
            <div
              className="group w-full py-[10%] sm:py-0 lg:w-1/2 h-auto lg:h-[1400px] xl:h-[1600px] relative flex items-center justify-center order-2 lg:order-2 mt-8 lg:mt-0"
              data-aos="fade-left"
              data-aos-delay="600"
            >
              <div className="relative w-full opacity-90">
                <div className="absolute inset-0 bg-gradient-to-r from-[#6366f1]/10 to-[#a855f7]/10 rounded-3xl blur-2xl transition-all duration-700 ease-in-out opacity-20 scale-100 group-hover:opacity-50 group-hover:scale-105"></div>

                <SplineScene url={splineUrl} />

                <div className="absolute inset-0 pointer-events-none transition-opacity duration-700 opacity-20 group-hover:opacity-50">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gradient-to-br from-indigo-500/10 to-purple-500/10 animate-[pulse_6s_cubic-bezier(0.4,0,0.6,1)_infinite]"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(Home);
