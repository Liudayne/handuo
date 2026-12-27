import React, { useEffect, useMemo, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import { BookOpen, PenTool, Play, Search, Volume2 } from 'lucide-react';
import { ALL_VOCAB } from '../data/curriculum';
import { HSK30_LEVEL_SPECS } from '../data/hsk30Data';
import { HSKLevel, UserProfile, VocabWord } from '../types';
import { speakChinese } from '../utils/audio';
import { ColoredHanzi, ColoredPinyin } from '../utils/toneHelper';

interface Props {
  profile: UserProfile;
  onPracticeWriting: (hanzi: string) => void;
}

function stripDiacritics(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export const DictionaryView: React.FC<Props> = ({ profile, onPracticeWriting }) => {
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<HSKLevel | 0>(0);

  const allWords = useMemo(() => [...ALL_VOCAB, ...profile.customWords], [profile.customWords]);

  const filtered = useMemo(() => {
    const q = stripDiacritics(query.trim());
    return allWords.filter((w) => {
      if (levelFilter !== 0 && w.level !== levelFilter) return false;
      if (!q) return true;
      return (
        w.hanzi.includes(query.trim()) ||
        stripDiacritics(w.pinyin).replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) ||
        stripDiacritics(w.pinyin).includes(q) ||
        stripDiacritics(w.meaning).includes(q) ||
        stripDiacritics(w.topic).includes(q)
      );
    });
  }, [allWords, query, levelFilter]);

  const [selectedWord, setSelectedWord] = useState<VocabWord>(allWords[0]);
  const currentWord = useMemo(() => {
    if (filtered.some((w) => w.id === selectedWord.id)) return selectedWord;
    return filtered[0] || selectedWord;
  }, [filtered, selectedWord]);

  const chars = useMemo(
    () => Array.from(currentWord.hanzi).filter((c) => /[\u4e00-\u9fff]/.test(c)),
    [currentWord.hanzi]
  );
  const [activeCharIdx, setActiveCharIdx] = useState(0);
  const activeChar = chars[activeCharIdx] || chars[0] || '好';

  const writerHostRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<ReturnType<typeof HanziWriter.create> | null>(null);

  useEffect(() => {
    setActiveCharIdx(0);
  }, [currentWord.id]);

  useEffect(() => {
    const host = writerHostRef.current;
    if (!host || !activeChar) return;
    host.innerHTML = '';
    try {
      const w = HanziWriter.create(host, activeChar, {
        width: 150,
        height: 150,
        padding: 10,
        showOutline: true,
        strokeColor: '#132220',
        radicalColor: '#0f766e',
        outlineColor: '#d2e2de',
        strokeAnimationSpeed: 1.2,
        delayBetweenStrokes: 180
      });
      writerRef.current = w;
    } catch {
      writerRef.current = null;
    }
    return () => {
      host.innerHTML = '';
      writerRef.current = null;
    };
  }, [activeChar]);

  const levelBadgeLabel = (lv: HSKLevel) => (lv === 7 ? 'HSK 3.0 · 7–9' : `HSK 3.0 · Cấp ${lv}`);

  return (
    <div className="max-w-6xl mx-auto pb-24 space-y-5">
      {/* Header & Search Bar */}
      <div className="xh-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-[#0f766e]" />
              Kho từ HSK 3.0 & Bút thuận
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Tra nhanh bằng chữ Hán, Pinyin không dấu (vd: <code className="font-mono">naicha</code>) hoặc nghĩa tiếng Việt · Xem thứ tự nét từng chữ
            </p>
          </div>
          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#e8f4f1] dark:bg-[#192827] text-[#0f766e] dark:text-teal-300">
            {filtered.length} / {allWords.length} từ
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập chữ Hán, Pinyin hoặc nghĩa tiếng Việt (VD: 奶茶, gaotie, trà sữa, AI)…"
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#0e1616] border border-[#d6e4e0] dark:border-[#243635] text-sm font-medium outline-none focus:border-[#0f766e]"
          />
        </div>

        {/* HSK 3.0 Band Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setLevelFilter(0)}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition ${
              levelFilter === 0
                ? 'bg-[#132220] dark:bg-white text-white dark:text-[#132220] border-transparent'
                : 'bg-white dark:bg-[#131d1d] border-[#d6e4e0] dark:border-[#243635] text-slate-600 dark:text-slate-300'
            }`}
          >
            Tất cả
          </button>
          {HSK30_LEVEL_SPECS.map((sp) => (
            <button
              key={sp.level}
              onClick={() => setLevelFilter(sp.level)}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition ${
                levelFilter === sp.level
                  ? 'bg-[#0f766e] text-white border-transparent'
                  : 'bg-white dark:bg-[#131d1d] border-[#d6e4e0] dark:border-[#243635] text-slate-600 dark:text-slate-300'
              }`}
            >
              {sp.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Split: Word List Left, Stroke & Detail Inspector Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 xh-card divide-y divide-[#e4efec] dark:divide-[#1f2e2d] max-h-[65vh] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Không tìm thấy từ khớp với “{query}”. Thử gõ Pinyin không dấu hoặc mở rộng sang “Tất cả” nhé!
            </div>
          ) : (
            filtered.map((w) => {
              const selected = w.id === currentWord.id;
              return (
                <button
                  key={w.id}
                  onClick={() => {
                    setSelectedWord(w);
                    speakChinese(w.hanzi);
                  }}
                  className={`w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left transition ${
                    selected
                      ? 'bg-[#e8f4f1] dark:bg-[#192827]'
                      : 'hover:bg-[#f4f8f7] dark:hover:bg-[#172322]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-hanzi text-2xl font-black text-[#132220] dark:text-white shrink-0">
                      {w.hanzi}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#0f766e] dark:text-teal-300">{w.pinyin}</div>
                      <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {w.meaning}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white dark:bg-[#1c1a18] border border-[#e5ddd0] dark:border-[#322e29] text-slate-500 shrink-0">
                    {w.level === 7 ? '7–9' : `Cấp ${w.level}`}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Right Sticky Word Inspector + Live Stroke Order Animation */}
        <aside className="lg:col-span-6 lg:sticky lg:top-20 xh-card p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950 text-[#0f766e] dark:text-teal-300">
                  {levelBadgeLabel(currentWord.level)}
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e8f4f1] dark:bg-[#192827] text-slate-600 dark:text-slate-300">
                  {currentWord.topic}
                </span>
              </div>
              <ColoredHanzi
                hanzi={currentWord.hanzi}
                tones={currentWord.tones}
                className="text-5xl font-black tracking-wide"
              />
              <ColoredPinyin
                pinyin={currentWord.pinyin}
                tones={currentWord.tones}
                className="text-lg font-bold mt-1"
              />
              <div className="text-lg font-extrabold text-[#1f1d1a] dark:text-white mt-2">
                {currentWord.meaning}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => speakChinese(currentWord.hanzi)}
                className="btn-duo-primary px-4 py-2.5 text-xs flex items-center gap-1.5"
              >
                <Volume2 className="w-4 h-4" /> Nghe
              </button>
              <button
                onClick={() => speakChinese(currentWord.hanzi, { slow: true })}
                className="btn-duo-secondary px-3 py-2.5 text-xs"
                title="Nghe chậm"
              >
                🐢 Chậm
              </button>
            </div>
          </div>

          {/* Interactive Stroke-Order Box for each character */}
          <div className="rounded-2xl bg-[#f4f8f7] dark:bg-[#0e1616] border border-[#dce8e4] dark:border-[#223231] p-4 flex flex-col sm:flex-row items-center gap-4">
            <div className="mizige-grid w-[150px] h-[150px] rounded-xl bg-white border border-[#d6e4e0] shrink-0 flex items-center justify-center overflow-hidden">
              <div ref={writerHostRef} />
            </div>

            <div className="flex-1 space-y-3 text-center sm:text-left">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Thứ tự nét chữ Hán
                </div>
                {chars.length > 1 && (
                  <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 mt-2">
                    {chars.map((ch, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveCharIdx(idx)}
                        className={`w-9 h-9 rounded-xl font-hanzi text-lg font-black border transition ${
                          idx === activeCharIdx
                            ? 'bg-[#0f766e] text-white border-transparent'
                            : 'bg-white dark:bg-[#131d1d] border-[#d6e4e0] dark:border-[#243635]'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                <button
                  onClick={() => writerRef.current?.animateCharacter()}
                  className="btn-duo-secondary px-3.5 py-2 text-xs flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 text-[#0f766e]" /> Xem nét viết
                </button>
                <button
                  onClick={() => onPracticeWriting(currentWord.hanzi)}
                  className="btn-duo-secondary px-3.5 py-2 text-xs flex items-center gap-1.5"
                >
                  <PenTool className="w-3.5 h-3.5 text-sky-600" /> Tự tập viết
                </button>
              </div>
            </div>
          </div>

          {/* Example Sentence */}
          <div className="rounded-2xl bg-[#f4f8f7] dark:bg-[#0e1616] border border-[#dce8e4] dark:border-[#223231] p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Câu ví dụ thực tế
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => speakChinese(currentWord.example.cn)}
                  className="p-1.5 rounded-lg bg-white dark:bg-[#131d1d] border border-[#d6e4e0] dark:border-[#243635] text-[#0f766e]"
                  title="Nghe câu ví dụ"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => speakChinese(currentWord.example.cn, { slow: true })}
                  className="px-2 py-1 rounded-lg bg-white dark:bg-[#131d1d] border border-[#d6e4e0] dark:border-[#243635] text-xs"
                  title="Nghe chậm"
                >
                  🐢
                </button>
              </div>
            </div>
            <div className="font-hanzi text-lg font-bold text-[#1f1d1a] dark:text-white">
              {currentWord.example.cn}
            </div>
            <div className="text-xs font-semibold text-slate-500">{currentWord.example.pinyin}</div>
            <div className="text-sm text-slate-700 dark:text-slate-300">{currentWord.example.vi}</div>
          </div>
        </aside>
      </div>
    </div>
  );
};
