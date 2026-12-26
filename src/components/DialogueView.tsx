import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, MessageCircle, Play, Volume2 } from 'lucide-react';
import { DIALOGUE_SCENARIOS } from '../data/dialogues';
import { DialogueScenario } from '../types';
import { playSFX, speakChinese } from '../utils/audio';

interface Props {
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
}

export const DialogueView: React.FC<Props> = ({ soundEnabled, onEarnXP }) => {
  const [active, setActive] = useState<DialogueScenario>(DIALOGUE_SCENARIOS[0]);
  const [showPinyin, setShowPinyin] = useState(true);
  const [showVi, setShowVi] = useState(true);
  const [quizMode, setQuizMode] = useState(false);
  const [solvedLines, setSolvedLines] = useState<Record<string, boolean>>({});
  const [wrongOpt, setWrongOpt] = useState<string | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);

  const playFullDialogue = async () => {
    if (isPlayingAll) return;
    setIsPlayingAll(true);
    for (const line of active.lines) {
      speakChinese(line.cn);
      await new Promise((r) => setTimeout(r, Math.max(2200, line.cn.length * 240)));
    }
    setIsPlayingAll(false);
  };

  const handleFillBlank = (lineKey: string, chosen: string, expected: string, fullCn: string) => {
    if (chosen === expected) {
      playSFX('correct', soundEnabled);
      speakChinese(fullCn);
      const next = { ...solvedLines, [lineKey]: true };
      setSolvedLines(next);
      const totalBlanks = active.lines.filter((l) => l.blankTarget).length;
      const doneBlanks = active.lines.filter((l, i) => l.blankTarget && next[`${active.id}-${i}`]).length;
      if (doneBlanks === totalBlanks && totalBlanks > 0) {
        playSFX('complete', soundEnabled);
        onEarnXP(20, `Hoàn thành hội thoại "${active.title}"`);
      }
    } else {
      playSFX('wrong', soundEnabled);
      setWrongOpt(`${lineKey}-${chosen}`);
      setTimeout(() => setWrongOpt(null), 400);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-sky-500" />
            Hội Thoại Giao Tiếp Thực Tế (HSK 1–6)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Hai bạn có thể chia vai A/B đọc theo nhau, ẩn Pinyin để luyện phản xạ hoặc bật chế độ điền từ!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowPinyin((v) => !v)}
            className="btn-duo-secondary px-3 py-2 text-xs flex items-center gap-1"
          >
            {showPinyin ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />} Pinyin
          </button>
          <button
            onClick={() => setShowVi((v) => !v)}
            className="btn-duo-secondary px-3 py-2 text-xs flex items-center gap-1"
          >
            {showVi ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />} Dịch Việt
          </button>
          <button
            onClick={() => setQuizMode((v) => !v)}
            className={`btn-duo px-3.5 py-2 text-xs border-b-4 ${
              quizMode
                ? 'bg-amber-400 border-amber-600 text-amber-950'
                : 'bg-emerald-500 border-emerald-700 text-white'
            }`}
          >
            {quizMode ? '📖 Xem nguyên văn' : '🧩 Luyện điền từ'}
          </button>
        </div>
      </div>

      {/* Scenario Selector Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {DIALOGUE_SCENARIOS.map((sc) => {
          const isSelected = sc.id === active.id;
          return (
            <button
              key={sc.id}
              onClick={() => setActive(sc)}
              className={`p-4 rounded-2xl border-2 border-b-4 text-left transition-all ${
                isSelected
                  ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-sky-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-2xl">{sc.emoji}</span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                  HSK {sc.level}
                </span>
              </div>
              <div className="font-extrabold text-sm leading-snug">{sc.title}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{sc.subtitle}</div>
            </button>
          );
        })}
      </div>

      {/* Conversation Stage */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="text-lg font-extrabold flex items-center gap-2">
              <span>{active.emoji}</span> {active.title}
            </div>
            <div className="text-xs text-slate-500">{active.subtitle}</div>
          </div>

          <button
            onClick={playFullDialogue}
            disabled={isPlayingAll}
            className="btn-duo-primary px-4 py-2.5 text-xs sm:text-sm flex items-center gap-1.5 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" /> {isPlayingAll ? 'Đang phát hội thoại…' : 'Nghe cả đoạn'}
          </button>
        </div>

        {/* Chat Bubbles */}
        <div className="space-y-4">
          {active.lines.map((line, i) => {
            const isB = line.speaker === 'B';
            const key = `${active.id}-${i}`;
            const hasBlank = quizMode && line.blankTarget && !solvedLines[key];
            const displayCn =
              hasBlank && line.blankTarget
                ? line.cn.replace(line.blankTarget.missing, ' [ ____ ] ')
                : line.cn;

            return (
              <div key={key} className={`flex flex-col ${isB ? 'items-end' : 'items-start'}`}>
                <div className="text-[11px] font-bold text-slate-400 mb-1 px-2">
                  Vai {line.speaker} · {line.speakerName}
                </div>

                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-3xl p-4 border-2 transition-all ${
                    isB
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 rounded-tr-md'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 rounded-tl-md'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-hanzi text-lg sm:text-xl font-bold leading-relaxed">{displayCn}</div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => speakChinese(line.cn)}
                        className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-emerald-500 hover:scale-105 transition"
                        title="Nghe câu này"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => speakChinese(line.cn, { slow: true })}
                        className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs hover:scale-105 transition"
                        title="Nghe chậm"
                      >
                        🐢
                      </button>
                    </div>
                  </div>

                  {showPinyin && !hasBlank && (
                    <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300 mt-1.5">
                      {line.pinyin}
                    </div>
                  )}
                  {showVi && (
                    <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">{line.vi}</div>
                  )}

                  {solvedLines[key] && quizMode && (
                    <div className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã điền đúng!
                    </div>
                  )}

                  {hasBlank && line.blankTarget && (
                    <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                        Chọn từ điền vào chỗ trống (gợi ý: {line.blankTarget.hint}):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {line.blankTarget.options.map((opt) => (
                          <button
                            key={opt}
                            onClick={() => handleFillBlank(key, opt, line.blankTarget!.missing, line.cn)}
                            className={`px-3.5 py-1.5 rounded-xl border-2 border-b-4 font-hanzi text-base font-bold transition ${
                              wrongOpt === `${key}-${opt}`
                                ? 'bg-rose-100 border-rose-500 text-rose-700 animate-shake'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
