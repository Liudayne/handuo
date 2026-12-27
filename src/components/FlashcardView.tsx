import React, { useMemo, useState } from 'react';
import { BookOpen, Plus, RotateCw, Search, Trash2, Volume2, X } from 'lucide-react';
import { ALL_VOCAB } from '../data/curriculum';
import { HSKLevel, UserProfile, VocabWord } from '../types';
import { isCardDue, formatIntervalLabel } from '../utils/srs';
import { playSFX, speakChinese } from '../utils/audio';
import { ColoredHanzi, ColoredPinyin, detectToneFromSyllable, TONE_LEGEND } from '../utils/toneHelper';

interface Props {
  profile: UserProfile;
  onGradeSRS: (wordId: string, quality: 1 | 2 | 3 | 4) => void;
  onAddCustomWord: (word: Omit<VocabWord, 'id'>) => void;
  onDeleteCustomWord: (wordId: string) => void;
  onPracticeWriting: (hanzi: string) => void;
}

export const FlashcardView: React.FC<Props> = ({
  profile,
  onGradeSRS,
  onAddCustomWord,
  onDeleteCustomWord,
  onPracticeWriting
}) => {
  const [selectedLevel, setSelectedLevel] = useState<number>(0); // 0 = Tất cả, -1 = Bộ từ riêng
  const [mode, setMode] = useState<'review' | 'browse'>('review');
  const [search, setSearch] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [cardCursor, setCardCursor] = useState(0);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add custom word form
  const [fHanzi, setFHanzi] = useState('');
  const [fPinyin, setFPinyin] = useState('');
  const [fMeaning, setFMeaning] = useState('');
  const [fHanViet, setFHanViet] = useState('');
  const [fLevel, setFLevel] = useState<HSKLevel>(1);

  const allWords = useMemo(() => [...profile.customWords, ...ALL_VOCAB], [profile.customWords]);

  const filteredWords = useMemo(() => {
    let list = selectedLevel === -1 ? profile.customWords : selectedLevel === 0 ? allWords : allWords.filter((w) => w.level === selectedLevel);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (w) =>
          w.hanzi.includes(q) ||
          w.pinyin.toLowerCase().includes(q) ||
          w.meaning.toLowerCase().includes(q) ||
          w.hanViet.toLowerCase().includes(q) ||
          w.topic.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allWords, profile.customWords, selectedLevel, search]);

  const reviewQueue = useMemo(() => {
    const due = filteredWords.filter((w) => isCardDue(profile.srs[w.id]));
    return due.length > 0 ? due : filteredWords;
  }, [filteredWords, profile.srs]);

  const currentCard = reviewQueue[cardCursor % Math.max(1, reviewQueue.length)];
  const dueCount = filteredWords.filter((w) => isCardDue(profile.srs[w.id])).length;

  const handleGrade = (q: 1 | 2 | 3 | 4) => {
    if (!currentCard) return;
    onGradeSRS(currentCard.id, q);
    playSFX(q >= 3 ? 'correct' : 'click', profile.soundEnabled);
    setFlipped(false);
    setCardCursor((c) => c + 1);
  };

  const handleSaveCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fHanzi.trim() || !fMeaning.trim()) return;
    const py = fPinyin.trim() || fHanzi.trim();
    const tones = py.split(/\s+/).map((s) => detectToneFromSyllable(s));
    onAddCustomWord({
      hanzi: fHanzi.trim(),
      pinyin: py,
      tones,
      meaning: fMeaning.trim(),
      hanViet: fHanViet.trim() || 'Tự thêm',
      level: fLevel,
      topic: 'Bộ từ riêng',
      example: { cn: fHanzi.trim(), pinyin: py, vi: fMeaning.trim() }
    });
    setFHanzi('');
    setFPinyin('');
    setFMeaning('');
    setFHanViet('');
    setShowAddModal(false);
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-6">
      {/* Header & Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-emerald-500" />
              Flashcard SRS & Kho Từ HSK 1–6
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Tổng {allWords.length} từ · Cần ôn hôm nay:{' '}
              <span className="font-bold text-amber-500">{dueCount} thẻ</span> · Pinyin tô màu chuẩn 4 thanh điệu
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setMode(mode === 'review' ? 'browse' : 'review')}
              className="btn-duo-secondary px-3.5 py-2 text-xs sm:text-sm"
            >
              {mode === 'review' ? '📚 Xem dạng Từ điển' : '🃏 Chế độ Lật thẻ SRS'}
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-duo-primary px-3.5 py-2 text-xs sm:text-sm flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Thêm từ riêng
            </button>
          </div>
        </div>

        {/* HSK Level Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 0, label: 'Tất cả' },
            { id: 1, label: 'HSK 1' },
            { id: 2, label: 'HSK 2' },
            { id: 3, label: 'HSK 3' },
            { id: 4, label: 'HSK 4' },
            { id: 5, label: 'HSK 5' },
            { id: 6, label: 'HSK 6' },
            { id: -1, label: `Của riêng (${profile.customWords.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setSelectedLevel(tab.id);
                setCardCursor(0);
                setFlipped(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedLevel === tab.id
                  ? 'bg-emerald-500 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tone Color Legend */}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-semibold">
          {TONE_LEGEND.map((t) => (
            <span key={t.tone} className="inline-flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${t.dot}`} />
              <span className={t.cls}>{t.label}</span>
            </span>
          ))}
        </div>
      </div>

      {/* MODE 1: Interactive 3D SRS Flip Cards */}
      {mode === 'review' ? (
        currentCard ? (
          <div className="max-w-xl mx-auto space-y-5">
            <div
              onClick={() => {
                setFlipped((f) => !f);
                speakChinese(currentCard.hanzi);
              }}
              className="perspective-1000 cursor-pointer select-none"
            >
              <div
                className={`relative w-full min-h-[340px] transition-transform duration-500 preserve-3d ${
                  flipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front Side */}
                <div className="absolute inset-0 backface-hidden rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 shadow-lg p-7 flex flex-col items-center justify-between">
                  <div className="w-full flex items-center justify-between text-xs font-bold text-slate-400">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                      HSK {currentCard.level} · {currentCard.topic}
                    </span>
                    <span>
                      {(cardCursor % reviewQueue.length) + 1} / {reviewQueue.length}
                    </span>
                  </div>

                  <div className="text-center my-4">
                    <div className="text-6xl sm:text-7xl font-black mb-3">
                      <ColoredHanzi hanzi={currentCard.hanzi} tones={currentCard.tones} />
                    </div>
                    {profile.showPinyin && (
                      <div className="text-xl">
                        <ColoredPinyin pinyin={currentCard.pinyin} tones={currentCard.tones} />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakChinese(currentCard.hanzi);
                      }}
                      className="btn-duo-secondary px-4 py-2 text-xs flex items-center gap-1.5"
                    >
                      <Volume2 className="w-4 h-4 text-emerald-500" /> Phát âm
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speakChinese(currentCard.hanzi, { slow: true });
                      }}
                      className="btn-duo-secondary px-3 py-2 text-xs"
                    >
                      🐢 Chậm
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onPracticeWriting(currentCard.hanzi);
                      }}
                      className="btn-duo-secondary px-3 py-2 text-xs"
                    >
                      ✍️ Tập viết
                    </button>
                  </div>

                  <div className="text-xs text-slate-400 flex items-center gap-1 mt-2">
                    <RotateCw className="w-3.5 h-3.5" /> Bấm vào thẻ để lật xem nghĩa
                  </div>
                </div>

                {/* Back Side */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-gradient-to-br from-emerald-50 to-white dark:from-slate-900 dark:to-slate-950 border-2 border-emerald-400 dark:border-emerald-700 shadow-lg p-7 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="font-hanzi text-3xl font-black">
                      <ColoredHanzi hanzi={currentCard.hanzi} tones={currentCard.tones} />
                    </div>
                    <ColoredPinyin pinyin={currentCard.pinyin} tones={currentCard.tones} className="text-lg" />
                  </div>

                  <div className="text-center my-2">
                    <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">
                      {currentCard.meaning}
                    </div>
                    <div className="text-sm font-semibold text-amber-600 dark:text-amber-400 mt-1">
                      Hán-Việt: {currentCard.hanViet}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/90 dark:bg-slate-800/80 border border-emerald-200 dark:border-slate-700 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase text-slate-400">Câu ví dụ</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speakChinese(currentCard.example.cn);
                          }}
                          className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-slate-700 text-emerald-600"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speakChinese(currentCard.example.cn, { slow: true });
                          }}
                          className="px-1.5 py-0.5 rounded-lg hover:bg-emerald-100 dark:hover:bg-slate-700 text-xs"
                          title="Nghe chậm"
                        >
                          🐢
                        </button>
                      </div>
                    </div>
                    <div className="font-hanzi text-lg font-bold mt-1">{currentCard.example.cn}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{currentCard.example.pinyin}</div>
                    <div className="text-sm text-slate-700 dark:text-slate-300 mt-1">{currentCard.example.vi}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* SM-2 SRS Rating Buttons */}
            <div className="grid grid-cols-4 gap-2.5">
              {[
                { q: 1 as const, label: 'Quên', sub: '10 phút', cls: 'bg-rose-500 border-rose-700 text-white' },
                { q: 2 as const, label: 'Khó', sub: '12 giờ', cls: 'bg-amber-400 border-amber-600 text-amber-950' },
                { q: 3 as const, label: 'Nhớ', sub: '1–3 ngày', cls: 'bg-emerald-500 border-emerald-700 text-white' },
                { q: 4 as const, label: 'Quá dễ', sub: '4+ ngày', cls: 'bg-sky-500 border-sky-700 text-white' }
              ].map((btn) => (
                <button
                  key={btn.q}
                  onClick={() => handleGrade(btn.q)}
                  className={`btn-duo border-b-4 py-3 px-2 flex flex-col items-center ${btn.cls}`}
                >
                  <span className="text-sm font-extrabold">{btn.label}</span>
                  <span className="text-[10px] opacity-85">{btn.sub}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-500">Không có thẻ nào trong bộ lọc này.</div>
        )
      ) : (
        /* MODE 2: Searchable Dictionary Browser */
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tra chữ Hán, Pinyin, nghĩa tiếng Việt hoặc âm Hán-Việt…"
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 focus:border-emerald-500 outline-none text-sm font-medium"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredWords.map((w) => {
              const srs = profile.srs[w.id];
              const isCustom = w.id.startsWith('custom-');
              return (
                <div
                  key={w.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-3 hover:border-emerald-400 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-2xl font-black">
                        <ColoredHanzi hanzi={w.hanzi} tones={w.tones} />
                      </span>
                      <ColoredPinyin pinyin={w.pinyin} tones={w.tones} className="text-sm" />
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
                        HSK {w.level}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-800 dark:text-slate-100">{w.meaning}</div>
                    <div className="text-xs text-slate-500">
                      Hán-Việt: <span className="text-amber-600 dark:text-amber-400 font-semibold">{w.hanViet}</span>
                      {srs && (
                        <span className="ml-2 text-emerald-600 dark:text-emerald-400">
                          · Ôn lại sau {formatIntervalLabel(srs.intervalDays)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      onClick={() => speakChinese(w.hanzi)}
                      className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 hover:bg-emerald-100"
                      title="Nghe phát âm"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onPracticeWriting(w.hanzi)}
                      className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 hover:bg-amber-100 text-xs font-bold"
                      title="Tập viết nét"
                    >
                      ✍️
                    </button>
                    {isCustom && (
                      <button
                        onClick={() => onDeleteCustomWord(w.id)}
                        className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 hover:bg-rose-100"
                        title="Xoá từ này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Add Custom Word Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCustom}
            className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-4 shadow-2xl animate-pop"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Thêm từ vựng riêng</h3>
              <button type="button" onClick={() => setShowAddModal(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                required
                value={fHanzi}
                onChange={(e) => setFHanzi(e.target.value)}
                placeholder="Chữ Hán (VD: 奶茶)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-hanzi text-lg"
              />
              <input
                value={fPinyin}
                onChange={(e) => setFPinyin(e.target.value)}
                placeholder="Pinyin có dấu (VD: nǎi chá)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <input
                required
                value={fMeaning}
                onChange={(e) => setFMeaning(e.target.value)}
                placeholder="Nghĩa tiếng Việt (VD: Trà sữa)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={fHanViet}
                  onChange={(e) => setFHanViet(e.target.value)}
                  placeholder="Âm Hán-Việt (VD: Nãi trà)"
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
                <select
                  value={fLevel}
                  onChange={(e) => setFLevel(Number(e.target.value) as HSKLevel)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold"
                >
                  {[1, 2, 3, 4, 5, 6].map((lv) => (
                    <option key={lv} value={lv}>
                      HSK {lv}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn-duo-primary w-full py-3">
              Lưu vào bộ thẻ SRS
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
