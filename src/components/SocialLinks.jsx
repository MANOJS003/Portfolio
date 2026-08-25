import React from "react";
import {
  Linkedin, Github, Instagram, Youtube, ExternalLink, Code2,
  Mail, Globe, MessageCircle, Send, Twitch, Twitter, Facebook,
} from "lucide-react";
import { useSocialLinks } from "../hooks/usePortfolioData";

// ── Icon registry: maps the string stored in Firestore → React component ──────
const ICON_REGISTRY = {
  Linkedin, Github, Instagram, Youtube, Code2,
  Mail, Globe, MessageCircle, Send, Twitch, Twitter, Facebook,
  // Telegram — fallback to Send (paper-plane) since it's already imported
  Telegram: Send,
};

// ── Default links shown before Firestore loads or if collection is empty ──────
const DEFAULT_LINKS = [
  {
    id: '1', name: 'LinkedIn', displayName: "Let's Connect", subText: 'on LinkedIn',
    iconName: 'Linkedin', url: 'https://www.linkedin.com/in/manoj-shenbagaraj/',
    color: '#0A66C2', gradient: 'from-[#0A66C2] to-[#0077B5]', isPrimary: true,
  },
  {
    id: '2', name: 'Instagram', displayName: 'Instagram', subText: '@Manoj',
    iconName: 'Instagram', url: 'https://www.instagram.com/manoj_shenbagaraj/',
    color: '#E4405F', gradient: 'from-[#833AB4] via-[#E4405F] to-[#FCAF45]', isPrimary: false,
  },
  {
    id: '3', name: 'YouTube', displayName: 'Youtube', subText: '@Manoj',
    iconName: 'Youtube', url: 'https://www.youtube.com/@',
    color: '#FF0000', gradient: 'from-[#FF0000] to-[#CC0000]', isPrimary: false,
  },
  {
    id: '4', name: 'GitHub', displayName: 'Github', subText: '@Manoj',
    iconName: 'Github', url: 'https://github.com/MANOJS003',
    color: '#ffffff', gradient: 'from-[#333] to-[#24292e]', isPrimary: false,
  },
  {
    id: '5', name: 'LeetCode', displayName: 'LeetCode', subText: '@Manoj_S115',
    iconName: 'Code2', url: 'https://leetcode.com/u/Manoj_S115/',
    color: '#FFA116', gradient: 'from-[#FFA116] to-[#B2A98F]', isPrimary: false,
  },
  {
    id: '6', name: 'Telegram', displayName: 'Telegram', subText: '@Manoj',
    iconName: 'Send', url: '',
    color: '#44a4e3', gradient: 'from-[#0088cc] to-[#229ED9]', isPrimary: false,
  },
];

// ── Reusable card for non-primary links ───────────────────────────────────────
function SmallCard({ link }) {
  const Icon = ICON_REGISTRY[link.iconName] || Globe;
  return (
    <a
      href={link.url || '#'}
      target="_blank"
      rel="noopener noreferrer"
      className="group relative flex items-center gap-3 p-4 rounded-xl
                 bg-white/5 border border-white/10 overflow-hidden
                 hover:border-white/20 transition-all duration-500"
    >
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-r ${link.gradient}`} />

      <div className="relative flex items-center justify-center">
        <div
          className="absolute inset-0 opacity-20 rounded-lg transition-all duration-500 group-hover:scale-125 group-hover:opacity-30"
          style={{ backgroundColor: link.color }}
        />
        <div className="relative p-2 rounded-lg">
          <Icon className="w-5 h-5 transition-all duration-500 group-hover:scale-110" style={{ color: link.color }} />
        </div>
      </div>

      <div className="flex flex-col min-w-0">
        <span className="text-sm font-bold text-gray-200 group-hover:text-white transition-colors duration-300">
          {link.displayName}
        </span>
        <span className="text-xs text-gray-400 truncate group-hover:text-gray-300 transition-colors duration-300">
          {link.subText}
        </span>
      </div>

      <ExternalLink className="w-4 h-4 text-gray-500 group-hover:text-white ml-auto opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-0 -translate-x-2" />

      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
      </div>
    </a>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
const SocialLinks = () => {
  const { data: firestoreLinks } = useSocialLinks();
  const links = firestoreLinks?.length ? firestoreLinks : DEFAULT_LINKS;

  const primaryLink   = links.find((l) => l.isPrimary);
  const secondaryLinks = links.filter((l) => !l.isPrimary);

  // Chunk secondary links into rows of 2
  const rows = [];
  for (let i = 0; i < secondaryLinks.length; i += 2) {
    rows.push(secondaryLinks.slice(i, i + 2));
  }

  return (
    <div className="w-full bg-gradient-to-br from-white/10 to-white/5 rounded-2xl p-6 py-8 backdrop-blur-xl">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <span className="inline-block w-8 h-1 bg-indigo-500 rounded-full"></span>
        Connect With Me
      </h3>

      <div className="flex flex-col gap-4">
        {/* Primary link — full-width row */}
        {primaryLink && (() => {
          const Icon = ICON_REGISTRY[primaryLink.iconName] || Globe;
          return (
            <a
              href={primaryLink.url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex items-center justify-between p-4 rounded-lg
                         bg-white/5 border border-white/10 overflow-hidden
                         hover:border-white/20 transition-all duration-500"
            >
              <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-r ${primaryLink.gradient}`} />

              <div className="relative flex items-center gap-4">
                <div className="relative flex items-center justify-center">
                  <div
                    className="absolute inset-0 opacity-20 rounded-md transition-all duration-500 group-hover:scale-110 group-hover:opacity-30"
                    style={{ backgroundColor: primaryLink.color }}
                  />
                  <div className="relative p-2 rounded-md">
                    <Icon className="w-6 h-6 transition-all duration-500 group-hover:scale-105" style={{ color: primaryLink.color }} />
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold pt-[0.2rem] text-gray-200 tracking-tight leading-none group-hover:text-white transition-colors duration-300">
                    {primaryLink.displayName}
                  </span>
                  <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                    {primaryLink.subText}
                  </span>
                </div>
              </div>

              <ExternalLink className="relative w-5 h-5 text-gray-500 group-hover:text-white opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-0 -translate-x-1" />

              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              </div>
            </a>
          );
        })()}

        {/* Secondary links — 2-per-row grid */}
        {rows.map((row, i) => (
          <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {row.map((link) => (
              <SmallCard key={link.id} link={link} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SocialLinks;
