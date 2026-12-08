import { useState, useEffect } from 'react';
import {
  getPersonalInfo,
  getSkills,
  getProjects,
  getExperiences,
  getCertificates,
  getAchievements,
  getCodingChallenges,
  getSocialLinks,
} from '../utils/firestoreService';

/** Generic hook to fetch one Firestore section */
export function useFirestoreData(fetchFn, fallback = null) {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchFn()
      .then((d) => { if (!cancelled) setData(d ?? fallback); })
      .catch(() => { if (!cancelled) setData(fallback); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, loading };
}

export const usePersonalInfo   = () => useFirestoreData(getPersonalInfo, {});
export const useSkills         = () => useFirestoreData(getSkills, []);
export const useProjects       = () => useFirestoreData(getProjects, []);
export const useExperiences    = () => useFirestoreData(getExperiences, []);
export const useCertificates   = () => useFirestoreData(getCertificates, []);
export const useAchievements   = () => useFirestoreData(getAchievements, []);
export const useCodingChallenges = () => useFirestoreData(getCodingChallenges, []);
export const useSocialLinks    = () => useFirestoreData(getSocialLinks, []);
