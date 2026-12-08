import { db } from '../firebase';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

const PORTFOLIO_COL = 'portfolio';

// ─── Generic helpers ───────────────────────────────────────────────────────────
// Cached per docId so components sharing a section don't refetch; writes invalidate.
const readCache = new Map();

export const getDocument = (docId) => {
  if (!readCache.has(docId)) {
    const promise = getDoc(doc(db, PORTFOLIO_COL, docId))
      .then((snap) => (snap.exists() ? snap.data() : null))
      .catch((err) => {
        readCache.delete(docId);
        throw err;
      });
    readCache.set(docId, promise);
  }
  return readCache.get(docId);
};

export const setDocument = async (docId, data) => {
  readCache.delete(docId);
  const ref = doc(db, PORTFOLIO_COL, docId);
  await setDoc(ref, data, { merge: true });
  readCache.delete(docId);
};

export const updateDocument = async (docId, data) => {
  readCache.delete(docId);
  const ref = doc(db, PORTFOLIO_COL, docId);
  await updateDoc(ref, data);
  readCache.delete(docId);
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
