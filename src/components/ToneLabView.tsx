import React, { useState } from 'react';
import { Ear, Sparkles, Volume2 } from 'lucide-react';
import { PINYIN_FINALS, PINYIN_INITIALS, TONE_DRILL_GROUPS, TONE_INFOS } from '../data/pinyinData';
import { playSFX, speakChinese } from '../utils/audio';

interface Props {
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
}

export const ToneLabView: React.FC<Props> = ({ soundEnabled, onEarnXP }) => {
  const [subTab, setSubTab] = useState<'tones' | 'trainer' | 'chart'>('tones');
  const [drillIdx, setDrillIdx] = useState(0);
  const [targetIdx, setTargetIdx] = useState(0);
  const [result, setResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [streak, setStreak] = useState(0);

  const currentGroup = TONE_DRILL_GROUPS[drillIdx % TONE_DRILL_GROUPS.length];
  const targetItem = currentGroup.items[targetIdx % currentGroup.items.length];

  const nextDrill = () => {
    const nextG = Math.floor(Math.random() * TONE_DRILL_GROUPS.length);
    const nextT = Math.floor(Math.random() * TONE_DRILL_GROUPS[nextG].items.length);
    setDrillIdx(nextG);
    setTargetIdx(nextT);
    setResult('idle');
    setTimeout(() => {
      speakChinese(TONE_DRILL_GROUPS[nextG].items[nextT].hanzi);
    }, 120);
  };

  const handleGuess = (idx: number) => {
    if (result !== 'idle') return;
    if (idx === targetIdx) {
      setResult('correct');
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      playSFX('correct', soundEnabled);
      if (nextStreak % 3 === 0) {
        onEarnXP(15, `Chuỗi nghe đúng ${nextStreak} thanh điệu liên tiếp!`);
      }
    } else {
      setResult('wrong');
      setStreak(0);
      playSFX('wrong', soundEnabled);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Ear className="w-6 h-6 text-rose-500" />
            Phòng Luyện Pinyin & 4 Thanh Điệu
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Nền tảng quan trọng nhất cho người mới từ 0 — phát âm chuẩn thanh điệu ngay từ ngày đầu!
          </p>
        </div>

        <div className="flex gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
          {[
            { id: 'tones' as const, label: '4 Thanh điệu' },
            { id: 'trainer' as const, label: '🎧 Luyện nghe' },
            { id: 'chart' as const, label: 'Bảng Pinyin' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                subTab === t.id ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-sm' : 'text-slate-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Subtab 1: 4 Tones Visual Guide + Sandhi Rules */}
      {subTab === 'tones' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TONE_INFOS.map((t) => (
              <div
                key={t.tone}
                onClick={() => speakChinese(t.exampleHanzi)}
                className="cursor-pointer bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 hover:border-emerald-400 p-5 transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className={`text-sm font-extrabold ${t.colorClass}`}>{t.name}</div>
                    <div className="text-[11px] font-semibold text-slate-400">{t.contour}</div>
                  </div>
                  <div className="w-16 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                    <svg viewBox="0 0 100 84" className="w-14 h-10">
                      <path d={t.svgPath} fill="none" stroke={t.hex} strokeWidth="7" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">{t.viDesc}</p>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-baseline gap-2">
                    <span className={`font-hanzi text-3xl font-black ${t.colorClass}`}>{t.exampleHanzi}</span>
                    <span className="font-bold text-sm">{t.examplePinyin}</span>
                    <span className="text-xs text-slate-400">({t.exampleVi})</span>
                  </div>
                  <Volume2 className="w-4 h-4 text-emerald-500" />
                </div>
              </div>
            ))}
          </div>

          {/* Tone Sandhi Cheat Sheet */}
          <div className="bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-200 dark:border-amber-800/70 rounded-3xl p-5 space-y-2.5">
            <div className="font-extrabold text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> 3 Quy tắc biến điệu "sống còn" khi nói
            </div>
            <ul className="text-xs sm:text-sm text-amber-950/90 dark:text-amber-100/90 space-y-1.5 list-disc pl-5">
              <li>
                <strong>Hai thanh 3 đi liền nhau (3 + 3 → 2 + 3):</strong> <span className="font-hanzi font-bold">你好</span> viết là <em>nǐ hǎo</em> nhưng đọc thành <strong>ní hǎo</strong>!
              </li>
              <li>
                <strong>Biến điệu của 不 (bù):</strong> Trước thanh 4 đọc thành thanh 2 <strong>bú</strong> (VD: <span className="font-hanzi font-bold">不是</span> → <em>bú shì</em>).
              </li>
              <li>
                <strong>Biến điệu của 一 (yī):</strong> Trước thanh 4 đọc <strong>yí</strong> (<em>yí gè</em>), trước thanh 1/2/3 đọc <strong>yì</strong> (<em>yì tiān</em>).
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Subtab 2: Interactive Listening Tone Trainer */}
      {subTab === 'trainer' && (
        <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center space-y-6 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300">
              Nhóm âm: {currentGroup.base}
            </span>
            <span className="text-amber-500">🔥 Chuỗi đúng: {streak}</span>
          </div>

          <div>
            <h2 className="text-xl font-extrabold mb-3">Nghe thật kỹ và chọn đúng thanh điệu!</h2>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => speakChinese(targetItem.hanzi)}
                className="btn-duo-primary px-6 py-4 text-base flex items-center gap-2"
              >
                <Volume2 className="w-5 h-5" /> Nghe phát âm
              </button>
              <button
                onClick={() => speakChinese(targetItem.hanzi, { slow: true })}
                className="btn-duo-secondary px-4 py-4 text-base"
              >
                🐢 Chậm
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {currentGroup.items.map((item, i) => {
              const isTarget = i === targetIdx;
              const cls =
                result === 'idle'
                  ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                  : isTarget
                  ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-500'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-50';
              return (
                <button
                  key={i}
                  onClick={() => handleGuess(i)}
                  className={`p-4 rounded-2xl border-2 border-b-4 transition-all ${cls}`}
                >
                  <div className={`text-2xl font-extrabold tone-${item.tone}`}>{item.pinyin}</div>
                  <div className="font-hanzi text-xl font-bold mt-1">{item.hanzi}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Thanh {item.tone} · {item.vi}
                  </div>
                </button>
              );
            })}
          </div>

          {result !== 'idle' && (
            <div className="pt-2 space-y-3">
              <div className={`font-extrabold text-base ${result === 'correct' ? 'text-emerald-600' : 'text-rose-500'}`}>
                {result === 'correct'
                  ? `Chuẩn rồi! ${targetItem.hanzi} (${targetItem.pinyin}) = ${targetItem.vi}`
                  : `Đáp án là Thanh ${targetItem.tone}: ${targetItem.hanzi} (${targetItem.pinyin}) = ${targetItem.vi}`}
              </div>
              <button onClick={nextDrill} className="btn-duo-primary px-8 py-3">
                Câu tiếp theo →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Subtab 3: Interactive Pinyin Soundboard */}
      {subTab === 'chart' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-lg font-extrabold mb-3">21 Thanh mẫu (Phụ âm đầu) — Bấm để nghe</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {PINYIN_INITIALS.map((p) => (
                <button
                  key={p.symbol}
                  onClick={() => speakChinese(p.sampleHanzi)}
                  className="text-left p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 transition-all"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">{p.symbol}</span>
                    <span className="font-hanzi text-base font-bold text-slate-600 dark:text-slate-300">
                      {p.sampleHanzi} ({p.samplePinyin})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">{p.viTip}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-lg font-extrabold mb-3">Vận mẫu (Vần) cốt lõi — Bấm để nghe</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {PINYIN_FINALS.map((p) => (
                <button
                  key={p.symbol}
                  onClick={() => speakChinese(p.sampleHanzi)}
                  className="text-left p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 hover:bg-sky-50 dark:hover:bg-sky-950/40 border border-slate-200 dark:border-slate-700 hover:border-sky-400 transition-all"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-xl font-black text-sky-600 dark:text-sky-400">{p.symbol}</span>
                    <span className="font-hanzi text-base font-bold text-slate-600 dark:text-slate-300">
                      {p.sampleHanzi} ({p.samplePinyin})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">{p.viTip}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
