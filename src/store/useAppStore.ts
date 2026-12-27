import { useState, useEffect, useCallback, useRef } from 'react';
import type { FirebaseApp } from 'firebase/app';
import type { Auth, User } from 'firebase/auth';
import { UserProfile, VocabWord } from '../types';
import { reviewSRSCard } from '../utils/srs';
import { setGlobalSpeechRate } from '../utils/audio';
import {
  initFirebaseClient,
  loadCloudProfile,
  saveCloudProfile,
  subscribeAuth
} from '../lib/firebase';

const STORAGE_KEY = 'handuo_profile_v1';

export const AVATAR_CHOICES = ['🐼', '🦊', '🐉', '🐯', '🐰', '🐱', '🧋', '🏮', '🌸', '🚀'];

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function yesterdayKey(): string {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function createDefaultProfile(): UserProfile {
  return {
    id: `u-${Math.random().toString(36).slice(2, 10)}`,
    name: 'Bạn Học 1',
    avatar: '🐼',
    xp: 0,
    dailyXP: 0,
    dailyGoal: 50,
    streak: 0,
    lastStudyDay: '',
    hearts: 5,
    maxHearts: 5,
    completedLessons: {},
    srs: {},
    customWords: [],
    duoWins: 0,
    duoMatches: 0,
    unlockAllLevels: false,
    darkMode: false,
    showPinyin: true,
    showHanViet: false,
    soundEnabled: true,
    speechRate: 0.72
  };
}

function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProfile();
    const parsed = { ...createDefaultProfile(), ...JSON.parse(raw) } as UserProfile;
    const today = todayKey();
    if (parsed.lastStudyDay && parsed.lastStudyDay !== today) {
      parsed.dailyXP = 0;
      if (parsed.lastStudyDay !== yesterdayKey()) {
        parsed.streak = 0;
      }
      parsed.hearts = parsed.maxHearts;
    }
    return parsed;
  } catch {
    return createDefaultProfile();
  }
}

/** Smart non-destructive merge between local progress and Firestore cloud progress */
function mergeProfiles(local: UserProfile, cloud: Partial<UserProfile> | null, user: User): UserProfile {
  if (!cloud) {
    return {
      ...local,
      id: user.uid,
      name:
        local.name && local.name !== 'Bạn Học 1'
          ? local.name
          : user.displayName || user.email?.split('@')[0] || 'Thành viên'
    };
  }

  const mergedLessons: UserProfile['completedLessons'] = { ...(cloud.completedLessons || {}) };
  for (const [lid, val] of Object.entries(local.completedLessons || {})) {
    const prev = mergedLessons[lid];
    mergedLessons[lid] = prev
      ? {
          stars: Math.max(prev.stars, val.stars),
          bestAccuracy: Math.max(prev.bestAccuracy, val.bestAccuracy),
          completedAt: Math.max(prev.completedAt, val.completedAt)
        }
      : val;
  }

  const mergedSRS: UserProfile['srs'] = { ...(cloud.srs || {}) };
  for (const [wid, card] of Object.entries(local.srs || {})) {
    const prev = mergedSRS[wid];
    if (!prev || card.nextReviewAt > prev.nextReviewAt) {
      mergedSRS[wid] = card;
    }
  }

  const seenHanzi = new Set<string>();
  const mergedCustom: VocabWord[] = [];
  for (const w of [...(cloud.customWords || []), ...(local.customWords || [])]) {
    if (!seenHanzi.has(w.hanzi)) {
      seenHanzi.add(w.hanzi);
      mergedCustom.push(w);
    }
  }

  const today = todayKey();
  const latestDay =
    (cloud.lastStudyDay || '') >= (local.lastStudyDay || '')
      ? cloud.lastStudyDay || ''
      : local.lastStudyDay || '';

  return {
    ...local,
    ...cloud,
    id: user.uid,
    name:
      cloud.name && cloud.name !== 'Bạn Học 1'
        ? cloud.name
        : user.displayName || local.name || user.email?.split('@')[0] || 'Thành viên',
    xp: Math.max(local.xp || 0, cloud.xp || 0),
    dailyXP: latestDay === today ? Math.max(local.dailyXP || 0, cloud.dailyXP || 0) : 0,
    streak: Math.max(local.streak || 0, cloud.streak || 0),
    lastStudyDay: latestDay,
    duoWins: Math.max(local.duoWins || 0, cloud.duoWins || 0),
    duoMatches: Math.max(local.duoMatches || 0, cloud.duoMatches || 0),
    completedLessons: mergedLessons,
    srs: mergedSRS,
    customWords: mergedCustom
  };
}

export function useAppStore() {
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [firebaseConfigured, setFirebaseConfigured] = useState(false);
  const [firebaseAuth, setFirebaseAuth] = useState<Auth | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');

  const appRef = useRef<FirebaseApp | null>(null);
  const authUserRef = useRef<User | null>(null);
  const cloudReadyRef = useRef(false);
  const profileRef = useRef<UserProfile>(profile);
  profileRef.current = profile;

  // Save to localStorage + apply theme & speech speed
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore quota error
    }
    document.documentElement.classList.toggle('dark', profile.darkMode);
    setGlobalSpeechRate(profile.speechRate || 0.72);
  }, [profile]);

  // Initialize Firebase Auth lazily after mount (Cloud Firestore only loads when signed in!)
  useEffect(() => {
    let unsub: (() => void) | null = null;
    let active = true;

    initFirebaseClient().then(async (handle) => {
      if (!active) return;
      setFirebaseConfigured(handle.configured);
      setFirebaseAuth(handle.auth);
      appRef.current = handle.app;

      if (handle.configured && handle.auth && handle.app) {
        unsub = await subscribeAuth(handle.auth, async (user) => {
          if (!active) return;
          authUserRef.current = user;
          setAuthUser(user);
          setAuthChecked(true);
          cloudReadyRef.current = false;

          if (user && appRef.current) {
            setCloudSyncStatus('syncing');
            const cloud = await loadCloudProfile(appRef.current, user.uid);
            const merged = mergeProfiles(profileRef.current, cloud, user);
            setProfile(merged);
            const ok = await saveCloudProfile(appRef.current, user.uid, merged);
            cloudReadyRef.current = true;
            setCloudSyncStatus(ok ? 'synced' : 'error');
          } else {
            setCloudSyncStatus('idle');
          }
        });
      } else {
        setAuthChecked(true);
      }
    });

    return () => {
      active = false;
      unsub?.();
    };
  }, []);

  // Debounced auto-sync to Cloud Firestore whenever profile changes while logged in
  useEffect(() => {
    if (!authUser || !appRef.current || !cloudReadyRef.current) return;
    const timer = window.setTimeout(async () => {
      if (!appRef.current || !authUserRef.current) return;
      setCloudSyncStatus('syncing');
      const ok = await saveCloudProfile(appRef.current, authUserRef.current.uid, profileRef.current);
      setCloudSyncStatus(ok ? 'synced' : 'error');
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [profile, authUser]);

  const manualCloudSync = useCallback(async () => {
    if (!appRef.current || !authUserRef.current) return;
    setCloudSyncStatus('syncing');
    const ok = await saveCloudProfile(appRef.current, authUserRef.current.uid, profileRef.current);
    setCloudSyncStatus(ok ? 'synced' : 'error');
  }, []);

  const syncCheckin = useCallback((next: UserProfile, activityText?: string) => {
    fetch('/api/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: next.id,
        name: next.name,
        avatar: next.avatar,
        xp: next.xp,
        dailyXP: next.dailyXP,
        streak: next.streak,
        completedCount: Object.keys(next.completedLessons).length,
        duoWins: next.duoWins,
        activityText
      })
    }).catch(() => {
      // Offline / static preview mode — silently ignore
    });
  }, []);

  const earnXP = useCallback(
    (amount: number, activityText?: string) => {
      setProfile((prev) => {
        const today = todayKey();
        let nextStreak = prev.streak;
        if (prev.lastStudyDay !== today) {
          nextStreak = prev.lastStudyDay === yesterdayKey() ? prev.streak + 1 : 1;
        }
        const next: UserProfile = {
          ...prev,
          xp: prev.xp + amount,
          dailyXP: prev.lastStudyDay === today ? prev.dailyXP + amount : amount,
          streak: nextStreak,
          lastStudyDay: today
        };
        syncCheckin(next, activityText);
        return next;
      });
    },
    [syncCheckin]
  );

  const completeLesson = useCallback(
    (lessonId: string, lessonTitle: string, accuracy: number, bonusXP: number) => {
      const stars = accuracy >= 95 ? 3 : accuracy >= 75 ? 2 : 1;
      setProfile((prev) => {
        const today = todayKey();
        let nextStreak = prev.streak;
        if (prev.lastStudyDay !== today) {
          nextStreak = prev.lastStudyDay === yesterdayKey() ? prev.streak + 1 : 1;
        }
        const existing = prev.completedLessons[lessonId];
        const next: UserProfile = {
          ...prev,
          xp: prev.xp + bonusXP,
          dailyXP: prev.lastStudyDay === today ? prev.dailyXP + bonusXP : bonusXP,
          streak: nextStreak,
          lastStudyDay: today,
          completedLessons: {
            ...prev.completedLessons,
            [lessonId]: {
              stars: Math.max(existing?.stars ?? 0, stars),
              bestAccuracy: Math.max(existing?.bestAccuracy ?? 0, accuracy),
              completedAt: Date.now()
            }
          }
        };
        syncCheckin(next, `Hoàn thành "${lessonTitle}" (${accuracy}% · +${bonusXP} XP)`);
        return next;
      });
    },
    [syncCheckin]
  );

  const loseHeart = useCallback(() => {
    setProfile((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1)
    }));
  }, []);

  const refillHearts = useCallback(() => {
    setProfile((prev) => ({ ...prev, hearts: prev.maxHearts }));
  }, []);

  const gradeSRS = useCallback((wordId: string, quality: 1 | 2 | 3 | 4) => {
    setProfile((prev) => {
      const updated = reviewSRSCard(prev.srs[wordId], wordId, quality);
      const today = todayKey();
      let nextStreak = prev.streak;
      if (prev.lastStudyDay !== today) {
        nextStreak = prev.lastStudyDay === yesterdayKey() ? prev.streak + 1 : 1;
      }
      const xpGain = quality >= 3 ? 5 : 2;
      const next: UserProfile = {
        ...prev,
        xp: prev.xp + xpGain,
        dailyXP: prev.lastStudyDay === today ? prev.dailyXP + xpGain : xpGain,
        streak: nextStreak,
        lastStudyDay: today,
        srs: { ...prev.srs, [wordId]: updated }
      };
      return next;
    });
  }, []);

  const addCustomWord = useCallback((word: Omit<VocabWord, 'id'>) => {
    const newWord: VocabWord = {
      ...word,
      id: `custom-${Date.now()}`
    };
    setProfile((prev) => ({
      ...prev,
      customWords: [newWord, ...prev.customWords]
    }));
  }, []);

  const deleteCustomWord = useCallback((wordId: string) => {
    setProfile((prev) => ({
      ...prev,
      customWords: prev.customWords.filter((w) => w.id !== wordId)
    }));
  }, []);

  const recordDuoMatch = useCallback(
    (won: boolean, score: number, opponentName: string) => {
      const xpGain = won ? 45 : 25;
      setProfile((prev) => {
        const today = todayKey();
        let nextStreak = prev.streak;
        if (prev.lastStudyDay !== today) {
          nextStreak = prev.lastStudyDay === yesterdayKey() ? prev.streak + 1 : 1;
        }
        const next: UserProfile = {
          ...prev,
          xp: prev.xp + xpGain,
          dailyXP: prev.lastStudyDay === today ? prev.dailyXP + xpGain : xpGain,
          streak: nextStreak,
          lastStudyDay: today,
          duoMatches: prev.duoMatches + 1,
          duoWins: prev.duoWins + (won ? 1 : 0)
        };
        syncCheckin(
          next,
          won
            ? `Thắng trận PK trước ${opponentName} (${score} điểm)`
            : `Đấu PK cùng ${opponentName} (${score} điểm)`
        );
        return next;
      });
    },
    [syncCheckin]
  );

  const updateSettings = useCallback(
    (patch: Partial<UserProfile>) => {
      setProfile((prev) => {
        const next = { ...prev, ...patch };
        if (patch.name || patch.avatar) {
          syncCheckin(next);
        }
        return next;
      });
    },
    [syncCheckin]
  );

  return {
    profile,
    firebaseConfigured,
    firebaseAuth,
    authUser,
    authChecked,
    cloudSyncStatus,
    manualCloudSync,
    earnXP,
    completeLesson,
    loseHeart,
    refillHearts,
    gradeSRS,
    addCustomWord,
    deleteCustomWord,
    recordDuoMatch,
    updateSettings
  };
}
