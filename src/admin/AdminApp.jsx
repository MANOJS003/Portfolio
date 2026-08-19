import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import PersonalInfoAdmin from './sections/PersonalInfoAdmin';
import SkillsAdmin from './sections/SkillsAdmin';
import ProjectsAdmin from './sections/ProjectsAdmin';
import ExperiencesAdmin from './sections/ExperiencesAdmin';
import CertificatesAdmin from './sections/CertificatesAdmin';
import AchievementsAdmin from './sections/AchievementsAdmin';
import CodingChallengesAdmin from './sections/CodingChallengesAdmin';
import CommentsAdmin from './sections/CommentsAdmin';
import { Loader2 } from 'lucide-react';

const ALLOWED_EMAIL = 'manojamutha1000@gmail.com';

const SECTION_MAP = {
  personal:     <PersonalInfoAdmin />,
  skills:       <SkillsAdmin />,
  projects:     <ProjectsAdmin />,
  experiences:  <ExperiencesAdmin />,
  certificates: <CertificatesAdmin />,
  achievements: <AchievementsAdmin />,
  coding:       <CodingChallengesAdmin />,
  comments:     <CommentsAdmin />,
};

export default function AdminApp() {
  const [user, setUser]       = useState(undefined); // undefined = loading
  const [section, setSection] = useState('personal');
  const location = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  // Loading auth state
  if (user === undefined) {
    return (
      <div className="min-h-screen bg-[#030014] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
      </div>
    );
  }

  const isAuthenticated = user && user.email === ALLOWED_EMAIL;

  return (
    <Routes>
      {/* /admin/login — login page (unauthenticated) or admin dashboard (authenticated) */}
      <Route
        path="login"
        element={
          isAuthenticated
            ? (
              <div className="min-h-screen bg-[#030014] text-white">
                <AdminLayout section={section} setSection={setSection} />
                <main className="lg:ml-64 pt-14 lg:pt-0 min-w-0">
                  <div className="p-4 sm:p-6 lg:p-8 max-w-5xl overflow-x-hidden">
                    {SECTION_MAP[section] ?? <div className="text-gray-400">Section not found.</div>}
                  </div>
                </main>
              </div>
            )
            : <AdminLogin />
        }
      />

      {/* All other /admin/* routes — always redirect to portfolio home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
