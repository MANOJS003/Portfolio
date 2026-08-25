import { db } from '../firebase';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
} from 'firebase/firestore';

const PORTFOLIO_COL = 'portfolio';

// ─── Generic helpers ───────────────────────────────────────────────────────────
export const getDocument = async (docId) => {
  const ref = doc(db, PORTFOLIO_COL, docId);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
};

export const setDocument = async (docId, data) => {
  const ref = doc(db, PORTFOLIO_COL, docId);
  await setDoc(ref, data, { merge: true });
};

export const updateDocument = async (docId, data) => {
  const ref = doc(db, PORTFOLIO_COL, docId);
  await updateDoc(ref, data);
};

// ─── Per-section helpers ───────────────────────────────────────────────────────
export const getPersonalInfo   = () => getDocument('personalInfo');
export const setPersonalInfo   = (d) => setDocument('personalInfo', d);

export const getSkills         = async () => { const d = await getDocument('skills');         return d?.list ?? []; };
export const setSkills         = (list) => setDocument('skills', { list });

export const getProjects       = async () => { const d = await getDocument('projects');       return d?.list ?? []; };
export const setProjects       = (list) => setDocument('projects', { list });

export const getExperiences    = async () => { const d = await getDocument('experiences');    return d?.list ?? []; };
export const setExperiences    = (list) => setDocument('experiences', { list });

export const getCertificates   = async () => { const d = await getDocument('certificates');   return d?.list ?? []; };
export const setCertificates   = (list) => setDocument('certificates', { list });

export const getAchievements   = async () => { const d = await getDocument('achievements');   return d?.list ?? []; };
export const setAchievements   = (list) => setDocument('achievements', { list });

export const getCodingChallenges = async () => { const d = await getDocument('codingChallenges'); return d?.list ?? []; };
export const setCodingChallenges = (list) => setDocument('codingChallenges', { list });

export const getContactSettings  = () => getDocument('contactSettings');
export const setContactSettings  = (d) => setDocument('contactSettings', d);

export const getSocialLinks      = async () => { const d = await getDocument('socialLinks'); return d?.list ?? []; };
export const setSocialLinks      = (list) => setDocument('socialLinks', { list });
