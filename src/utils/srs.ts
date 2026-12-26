import { SRSCardState } from '../types';

/**
 * SM-2 Spaced Repetition algorithm
 * quality: 1 = Quên (Again), 2 = Khó (Hard), 3 = Nhớ (Good), 4 = Quá dễ (Easy)
 */
export function reviewSRSCard(prev: SRSCardState | undefined, wordId: string, quality: 1 | 2 | 3 | 4): SRSCardState {
  const now = Date.now();
  let ease = prev?.easeFactor ?? 2.5;
  let reps = prev?.repetitions ?? 0;
  let interval = prev?.intervalDays ?? 0;

  if (quality === 1) {
    reps = 0;
    interval = 0.007; // ~10 minutes
    ease = Math.max(1.3, ease - 0.2);
  } else {
    if (reps === 0) {
      interval = quality === 4 ? 4 : quality === 3 ? 1 : 0.5;
    } else if (reps === 1) {
      interval = quality === 4 ? 6 : quality === 3 ? 3 : 1.5;
    } else {
      const mult = quality === 4 ? ease * 1.3 : quality === 3 ? ease : Math.max(1.2, ease * 0.8);
      interval = Math.round(interval * mult * 10) / 10;
    }
    reps += 1;
    if (quality === 4) ease += 0.15;
    else if (quality === 2) ease = Math.max(1.3, ease - 0.15);
  }

  return {
    wordId,
    intervalDays: interval,
    easeFactor: Math.round(ease * 100) / 100,
    repetitions: reps,
    nextReviewAt: now + interval * 24 * 60 * 60 * 1000,
    lastQuality: quality
  };
}

export function isCardDue(state: SRSCardState | undefined): boolean {
  if (!state) return true;
  return Date.now() >= state.nextReviewAt;
}

export function formatIntervalLabel(days: number): string {
  if (days < 0.04) return '10 phút';
  if (days < 1) return `${Math.round(days * 24)} giờ`;
  if (days < 30) return `${Math.round(days)} ngày`;
  return `${Math.round(days / 30)} tháng`;
}
