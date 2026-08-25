import React, { useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import {
  LayoutDashboard, User, Code2, Briefcase, Award, Trophy, FolderGit2,
  LogOut, Menu, X, ChevronRight, ExternalLink, MessageCircle, Settings, Share2
} from 'lucide-react';

const NAV_ITEMS = [
  { key: 'personal',        label: 'Personal Info',      icon: User },
  { key: 'skills',          label: 'Skills',             icon: Code2 },
  { key: 'projects',        label: 'Projects',           icon: FolderGit2 },
  { key: 'experiences',     label: 'Experiences',        icon: Briefcase },
  { key: 'certificates',    label: 'Certificates',       icon: Award },
  { key: 'achievements',    label: 'Achievement Badges', icon: Trophy },
  { key: 'coding',          label: 'Coding Challenges',  icon: LayoutDashboard },
  { key: 'comments',        label: 'Comments',           icon: MessageCircle },
  { key: 'contactSettings', label: 'Contact Settings',   icon: Settings },
  { key: 'socialLinks',     label: 'Social Links',       icon: Share2 },
];

export default function AdminLayout({ section, setSection }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-[#0a0a1a] border-r border-white/10 z-30 flex flex-col transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="p-2 rounded-lg bg-gradient-to-r from-[#6366f1] to-[#a855f7]">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm">Portfolio Admin</p>
            <p className="text-gray-500 text-xs">Content Manager</p>
          </div>
          <button
            className="ml-auto lg:hidden text-gray-400 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => { setSection(key); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-5 py-3 text-sm transition-all duration-200
                ${section === key
                  ? 'bg-gradient-to-r from-[#6366f1]/20 to-[#a855f7]/20 text-white border-r-2 border-[#a855f7]'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{label}</span>
              {section === key && <ChevronRight className="w-4 h-4 ml-auto text-[#a855f7]" />}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/10 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition"
          >
            <ExternalLink className="w-4 h-4" />
            View Portfolio
          </a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-10 bg-[#0a0a1a] border-b border-white/10 flex items-center gap-3 px-4 py-3">
        <button onClick={() => setSidebarOpen(true)} className="text-gray-400 hover:text-white">
          <Menu className="w-5 h-5" />
        </button>
        <p className="text-white font-semibold text-sm">Portfolio Admin</p>
      </div>
    </>
  );
}
