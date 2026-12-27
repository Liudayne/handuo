import { useState, useEffect, useCallback } from 'react';
import { UserProfile, VocabWord } from '../types';
import { reviewSRSCard } from '../utils/srs';
import { setGlobalSpeechRate } from '../utils/audio';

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
    showHanViet: true,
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

export function useAppStore() {
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore quota error
    }
    document.documentElement.classList.toggle('dark', profile.darkMode);
    setGlobalSpeechRate(profile.speechRate || 0.72);
  }, [profile]);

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

  const gradeSRS = useCallback(
    (wordId: string, quality: 1 | 2 | 3 | 4) => {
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
    },
    []
  );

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
        syncCheckin(next, won ? `Thắng trận PK 2 người trước ${opponentName} (${score} điểm)` : `Đấu PK 2 người cùng ${opponentName} (${score} điểm)`);
        return next;
      });
    },
    [syncCheckin]
  );

  const updateSettings = useCallback((patch: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      if (patch.name || patch.avatar) {
        syncCheckin(next);
      }
      return next;
    });
  }, [syncCheckin]);

  return {
    profile,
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
