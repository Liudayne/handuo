import React, { useState } from 'react';
import { BookMarked, Ear, MessageCircle, PenTool, Volume2 } from 'lucide-react';
import { HSK30_GRAMMAR, HSK30_LEVEL_SPECS } from '../data/hsk30Data';
import { HSKLevel } from '../types';
import { speakChinese } from '../utils/audio';
import { DialogueView } from './DialogueView';
import { StrokeWriterView } from './StrokeWriterView';
import { ToneLabView } from './ToneLabView';

export type PracticeSubTab = 'tones' | 'writing' | 'grammar' | 'dialogues';

interface Props {
  initialSubTab?: PracticeSubTab;
  initialWritingHanzi?: string;
  initialGrammarLevel?: HSKLevel;
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
}

export const PracticeHubView: React.FC<Props> = ({
  initialSubTab = 'tones',
  initialWritingHanzi,
  initialGrammarLevel = 1,
  soundEnabled,
  onEarnXP
}) => {
  const [subTab, setSubTab] = useState<PracticeSubTab>(initialSubTab);
  const [grammarLevel, setGrammarLevel] = useState<HSKLevel | 0>(initialGrammarLevel);

  // Keep synced when user jumps directly from a Roadmap stage
  React.useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  React.useEffect(() => {
    if (initialGrammarLevel) setGrammarLevel(initialGrammarLevel);
  }, [initialGrammarLevel]);

  const filteredGrammar = HSK30_GRAMMAR.filter((g) => grammarLevel === 0 || g.level === grammarLevel);

  return (
    <div className="max-w-6xl mx-auto pb-20 space-y-5">
      {/* Clean XieHanzi Sub-Nav Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 bg-white dark:bg-[#1c1a18] border border-[#e9e2d6] dark:border-[#2e2a26] p-1.5 rounded-2xl shadow-sm">
          {[
            { id: 'tones' as const, label: '4 Thanh & Pinyin', icon: <Ear className="w-4 h-4" /> },
            { id: 'writing' as const, label: 'Tập viết nét', icon: <PenTool className="w-4 h-4" /> },
            { id: 'grammar' as const, label: 'Ngữ pháp HSK 3.0', icon: <BookMarked className="w-4 h-4" /> },
            { id: 'dialogues' as const, label: 'Hội thoại mẫu', icon: <MessageCircle className="w-4 h-4" /> }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setSubTab(item.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition ${
                subTab === item.id
                  ? 'bg-[#d61f26] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-[#faf8f3] dark:hover:bg-[#2a2723]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Tool */}
      {subTab === 'tones' && <ToneLabView soundEnabled={soundEnabled} onEarnXP={onEarnXP} />}

      {subTab === 'writing' && (
        <StrokeWriterView
          initialHanzi={initialWritingHanzi}
          soundEnabled={soundEnabled}
          onEarnXP={onEarnXP}
        />
      )}

      {subTab === 'dialogues' && <DialogueView soundEnabled={soundEnabled} onEarnXP={onEarnXP} />}

      {subTab === 'grammar' && (
        <div className="space-y-5">
          <div className="xh-card p-5 space-y-3">
            <div>
              <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                <BookMarked className="w-6 h-6 text-[#d61f26]" />
                Ngữ pháp trọng tâm theo HSK 3.0
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Công thức ngắn gọn, lỗi người Việt hay mắc và ví dụ có phát âm bấm nghe tức thì.
              </p>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                onClick={() => setGrammarLevel(0)}
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border ${
                  grammarLevel === 0
                    ? 'bg-[#1f1d1a] dark:bg-white text-white dark:text-[#1f1d1a] border-transparent'
                    : 'bg-white dark:bg-[#1c1a18] border-[#e5ddd0] dark:border-[#322e29] text-slate-600 dark:text-slate-300'
                }`}
              >
                Tất cả ({HSK30_GRAMMAR.length})
              </button>
              {HSK30_LEVEL_SPECS.map((sp) => (
                <button
                  key={sp.level}
                  onClick={() => setGrammarLevel(sp.level)}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border ${
                    grammarLevel === sp.level
                      ? 'bg-[#d61f26] text-white border-transparent'
                      : 'bg-white dark:bg-[#1c1a18] border-[#e5ddd0] dark:border-[#322e29] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {sp.shortLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGrammar.map((g) => (
              <div key={g.id} className="xh-card p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-extrabold text-[#1f1d1a] dark:text-white">{g.title}</h2>
                  <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#d61f26]/10 text-[#d61f26] shrink-0">
                    {g.level === 7 ? 'Cấp 7–9' : `Cấp ${g.level}`}
                  </span>
                </div>

                <div className="px-3.5 py-2 rounded-xl bg-[#f4efe6] dark:bg-[#2a2723] font-hanzi text-xs sm:text-sm font-extrabold text-[#1f1d1a] dark:text-white">
                  {g.pattern}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {g.explanation}
                </p>

                {g.tip && (
                  <div className="text-xs rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 px-3 py-2 text-amber-900 dark:text-amber-200 font-semibold">
                    ⚠️ Lưu ý: {g.tip}
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  {g.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-[#faf8f3] dark:bg-[#141311] border border-[#ebe4d8] dark:border-[#2e2a26] p-3 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-hanzi text-sm sm:text-base font-bold text-[#1f1d1a] dark:text-white">
                          {ex.cn}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{ex.pinyin}</div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{ex.vi}</div>
                      </div>
                      <button
                        onClick={() => speakChinese(ex.cn)}
                        className="p-2 rounded-lg bg-white dark:bg-[#1c1a18] border border-[#e5ddd0] dark:border-[#322e29] text-[#d61f26] shrink-0"
                        title="Nghe câu ví dụ"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
