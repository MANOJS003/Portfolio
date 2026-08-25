import React, { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import { UnsavedChangesProvider, useUnsavedChanges } from './UnsavedChangesContext';
import PersonalInfoAdmin from './sections/PersonalInfoAdmin';
import SkillsAdmin from './sections/SkillsAdmin';
import ProjectsAdmin from './sections/ProjectsAdmin';
import ExperiencesAdmin from './sections/ExperiencesAdmin';
import CertificatesAdmin from './sections/CertificatesAdmin';
import AchievementsAdmin from './sections/AchievementsAdmin';
import CodingChallengesAdmin from './sections/CodingChallengesAdmin';
import CommentsAdmin from './sections/CommentsAdmin';
import ContactSettingsAdmin from './sections/ContactSettingsAdmin';
import SocialLinksAdmin from './sections/SocialLinksAdmin';
import { Loader2 } from 'lucide-react';

const ALLOWED_EMAIL = 'manojamutha1000@gmail.com';

const SECTION_MAP = {
  personal:        <PersonalInfoAdmin />,
  skills:          <SkillsAdmin />,
  projects:        <ProjectsAdmin />,
  experiences:     <ExperiencesAdmin />,
  certificates:    <CertificatesAdmin />,
  achievements:    <AchievementsAdmin />,
  coding:          <CodingChallengesAdmin />,
  comments:        <CommentsAdmin />,
  contactSettings: <ContactSettingsAdmin />,
  socialLinks:     <SocialLinksAdmin />,
};

// ── Unsaved-changes confirmation modal ────────────────────────────────────────
function UnsavedModal({ onStay, onDiscard }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onStay} />
      <div className="relative z-10 w-full max-w-sm bg-[#0d0d1f] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 pt-6 pb-2">
          <h3 className="text-white font-bold text-lg mb-1">Unsaved Changes</h3>
          <p className="text-gray-400 text-sm leading-relaxed">
            You have unsaved changes. If you leave now, your changes will be lost.
          </p>
        </div>
        <div className="flex gap-3 px-6 py-4">
          <button
            onClick={onDiscard}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
          >
            Discard &amp; Leave
          </button>
          <button
            onClick={onStay}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#6366f1] to-[#a855f7] text-white hover:opacity-90 transition-all"
          >
            Stay &amp; Save
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Inner dashboard (needs access to UnsavedChangesContext) ───────────────────
function AdminDashboard() {
  const [section, setSection]           = useState('personal');
  const [pendingSection, setPendingSection] = useState(null);
  const { isDirty, markClean }          = useUnsavedChanges();

  const requestSection = useCallback((key) => {
    if (isDirty) {
      setPendingSection(key);
    } else {
      setSection(key);
    }
  }, [isDirty]);

  const handleDiscard = () => {
    markClean();
    setSection(pendingSection);
    setPendingSection(null);
  };

  const handleStay = () => setPendingSection(null);

  return (
    <div className="min-h-screen bg-[#030014] text-white">
      {pendingSection && (
        <UnsavedModal onStay={handleStay} onDiscard={handleDiscard} />
      )}
      <AdminLayout section={section} setSection={requestSection} />
      <main className="lg:ml-64 pt-14 lg:pt-0 min-w-0">
        <div className="p-4 sm:p-6 lg:p-8 max-w-5xl overflow-x-hidden">
          {SECTION_MAP[section] ?? <div className="text-gray-400">Section not found.</div>}
        </div>
      </main>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function AdminApp() {
  const [user, setUser] = useState(undefined);
  const location = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  if (user === undefined) {
    return (
      <div className="min-h-screen bg-[#030014] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
      </div>
    );
  }

  const isAuthenticated = user && user.email === ALLOWED_EMAIL;

  return (
    <UnsavedChangesProvider>
      <Routes>
        <Route
          path="login"
          element={isAuthenticated ? <AdminDashboard /> : <AdminLogin />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </UnsavedChangesProvider>
  );
}
