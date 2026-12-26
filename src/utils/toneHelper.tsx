import React from 'react';

export function detectToneFromSyllable(syllable: string): number {
  if (/[āēīōūǖĀĒĪŌŪǕ]/.test(syllable)) return 1;
  if (/[áéíóúǘÁÉÍÓÚǗ]/.test(syllable)) return 2;
  if (/[ǎěǐǒǔǚǍĚǏǑǓǙ]/.test(syllable)) return 3;
  if (/[àèìòùǜÀÈÌÒÙǛ]/.test(syllable)) return 4;
  return 5;
}

export const ColoredPinyin: React.FC<{
  pinyin: string;
  tones?: number[];
  className?: string;
}> = ({ pinyin, tones, className = '' }) => {
  const parts = pinyin.trim().split(/\s+/);
  return (
    <span className={`inline-flex flex-wrap items-center gap-1 ${className}`}>
      {parts.map((part, i) => {
        const t = tones && tones[i] ? tones[i] : detectToneFromSyllable(part);
        return (
          <span key={i} className={`tone-${t} font-semibold`}>
            {part}
          </span>
        );
      })}
    </span>
  );
};

export const ColoredHanzi: React.FC<{
  hanzi: string;
  tones?: number[];
  className?: string;
}> = ({ hanzi, tones, className = '' }) => {
  const chars = Array.from(hanzi);
  return (
    <span className={`font-hanzi inline-flex items-baseline ${className}`}>
      {chars.map((ch, i) => {
        const t = tones && tones[i] ? tones[i] : 5;
        return (
          <span key={i} className={tones ? `tone-${t}` : ''}>
            {ch}
          </span>
        );
      })}
    </span>
  );
};

export const TONE_LEGEND = [
  { tone: 1, label: 'Thanh 1 (ā)', cls: 'tone-1', dot: 'bg-red-500' },
  { tone: 2, label: 'Thanh 2 (á)', cls: 'tone-2', dot: 'bg-emerald-500' },
  { tone: 3, label: 'Thanh 3 (ǎ)', cls: 'tone-3', dot: 'bg-blue-500' },
  { tone: 4, label: 'Thanh 4 (à)', cls: 'tone-4', dot: 'bg-purple-500' },
  { tone: 5, label: 'Thanh nhẹ', cls: 'tone-5', dot: 'bg-slate-400' }
];
