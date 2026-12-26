import React, { useEffect, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer';
import { Eye, EyeOff, PenTool, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { ALL_VOCAB } from '../data/curriculum';
import { playSFX, speakChinese } from '../utils/audio';

interface Props {
  initialHanzi?: string;
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
}

export const StrokeWriterView: React.FC<Props> = ({ initialHanzi, soundEnabled, onEarnXP }) => {
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [wordText, setWordText] = useState<string>(initialHanzi || '你好');
  const [customInput, setCustomInput] = useState<string>('');
  const [charIdx, setCharIdx] = useState<number>(0);
  const [showOutline, setShowOutline] = useState<boolean>(true);
  const [quizStatus, setQuizStatus] = useState<string>('Bấm "Xem nét mẫu" hoặc vẽ trực tiếp vào ô chữ điền bên dưới!');
  const [mistakes, setMistakes] = useState<number>(0);
  const [completedChars, setCompletedChars] = useState<number>(0);
  const [loadError, setLoadError] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);

  useEffect(() => {
    if (initialHanzi) {
      setWordText(initialHanzi);
      setCharIdx(0);
    }
  }, [initialHanzi]);

  const hanziChars = Array.from(wordText).filter((c) => /[\u4e00-\u9fff]/.test(c));
  const activeChar = hanziChars[charIdx] || hanziChars[0] || '好';
  const matchedVocab = ALL_VOCAB.find((w) => w.hanzi === wordText || w.hanzi.includes(activeChar));

  const startQuizOnWriter = (writer: HanziWriter) => {
    setMistakes(0);
    setQuizStatus(`Hãy vẽ chữ "${activeChar}" theo đúng thứ tự nét!`);
    writer.quiz({
      showHintAfterMisses: 2,
      highlightOnComplete: true,
      onMistake: () => {
        setMistakes((m) => m + 1);
        playSFX('wrong', soundEnabled);
        setQuizStatus('Chưa đúng nét — thử lại nhé (sai 2 lần sẽ hiện nét gợi ý)!');
      },
      onCorrectStroke: (data) => {
        playSFX('click', soundEnabled);
        setQuizStatus(`Chuẩn! Còn ${data.strokesRemaining} nét nữa.`);
      },
      onComplete: (summary) => {
        playSFX('complete', soundEnabled);
        setCompletedChars((c) => c + 1);
        setQuizStatus(`Xuất sắc! Hoàn thành chữ "${activeChar}" (sai ${summary.totalMistakes} nét) · +10 XP 🎉`);
        onEarnXP(10, `Tập viết chuẩn chữ Hán "${activeChar}"`);
      }
    });
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.innerHTML = '';
    setLoadError(false);

    try {
      const writer = HanziWriter.create(el, activeChar, {
        width: 260,
        height: 260,
        padding: 16,
        showOutline,
        strokeAnimationSpeed: 1.25,
        delayBetweenStrokes: 260,
        strokeColor: '#0f172a',
        radicalColor: '#10b981',
        outlineColor: '#cbd5e1',
        drawingColor: '#10b981',
        drawingWidth: 16,
        highlightColor: '#f59e0b',
        onLoadCharDataError: () => {
          setLoadError(true);
          setQuizStatus('Không tải được dữ liệu nét chữ này (kiểm tra mạng hoặc chọn chữ Hán khác).');
        }
      });
      writerRef.current = writer;
      startQuizOnWriter(writer);
    } catch {
      setLoadError(true);
    }

    return () => {
      el.innerHTML = '';
      writerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeChar, showOutline]);

  const levelWords = ALL_VOCAB.filter((w) => w.level === selectedLevel);

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = Array.from(customInput).filter((c) => /[\u4e00-\u9fff]/.test(c)).join('');
    if (cleaned) {
      setWordText(cleaned);
      setCharIdx(0);
      setCustomInput('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <PenTool className="w-6 h-6 text-amber-500" />
            Tập Viết Chữ Hán Từng Nét
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Mô phỏng chuẩn quy tắc bút thuận + tự vẽ chấm điểm từng nét trên ô chữ điền (米字格)
          </p>
        </div>

        <form onSubmit={handleCustomSubmit} className="flex items-center gap-2">
          <input
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Nhập chữ Hán bất kỳ (VD: 龙)…"
            className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 font-hanzi text-sm w-48 sm:w-56 outline-none focus:border-emerald-500"
          />
          <button type="submit" className="btn-duo-primary px-4 py-2 text-xs sm:text-sm">
            Tập chữ này
          </button>
        </form>
      </div>

      {/* Main Writing Pad + Word Picker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Mi-zi-ge Writing Pad */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center space-y-4 shadow-sm">
          {/* Character tabs if word has multiple characters */}
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-1.5">
              {hanziChars.map((ch, idx) => (
                <button
                  key={`${ch}-${idx}`}
                  onClick={() => {
                    setCharIdx(idx);
                    speakChinese(ch);
                  }}
                  className={`w-11 h-11 rounded-xl font-hanzi text-2xl font-black border-2 transition-all ${
                    idx === charIdx
                      ? 'bg-emerald-500 text-white border-emerald-600 shadow'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => speakChinese(wordText)}
                className="btn-duo-secondary px-3 py-2 text-xs flex items-center gap-1"
              >
                <Volume2 className="w-4 h-4 text-emerald-500" /> Nghe
              </button>
              <span className="text-xs font-extrabold text-amber-500 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> {completedChars} chữ xong
              </span>
            </div>
          </div>

          {matchedVocab && (
            <div className="text-center">
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{matchedVocab.pinyin}</span>
              <span className="mx-2 text-slate-300">·</span>
              <span className="text-sm font-bold">{matchedVocab.meaning}</span>
              <span className="mx-2 text-slate-300">·</span>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">Hán-Việt: {matchedVocab.hanViet}</span>
            </div>
          )}

          {/* Mi-zi-ge SVG Box */}
          <div className="relative rounded-3xl border-4 border-rose-300/70 dark:border-rose-900/70 bg-[#fffdf8] mizige-grid overflow-hidden shadow-inner">
            <div ref={containerRef} className="w-[260px] h-[260px] touch-none cursor-crosshair" />
            {loadError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 text-slate-700 p-4 text-center">
                <div className="font-hanzi text-7xl font-bold mb-2">{activeChar}</div>
                <div className="text-xs text-rose-500">Cần kết nối mạng để tải dữ liệu bút thuận của chữ này.</div>
              </div>
            )}
          </div>

          {/* Live feedback banner */}
          <div className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-center text-xs sm:text-sm font-semibold">
            {quizStatus}
            {mistakes > 0 && <span className="ml-2 text-rose-500">(Lỗi: {mistakes})</span>}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 w-full">
            <button
              onClick={() => {
                writerRef.current?.animateCharacter({
                  onComplete: () => {
                    if (writerRef.current) startQuizOnWriter(writerRef.current);
                  }
                });
              }}
              className="btn-duo-amber px-4 py-2.5 text-xs sm:text-sm flex items-center gap-1.5"
            >
              <Play className="w-4 h-4 fill-current" /> Xem nét mẫu
            </button>

            <button
              onClick={() => {
                if (writerRef.current) startQuizOnWriter(writerRef.current);
              }}
              className="btn-duo-primary px-4 py-2.5 text-xs sm:text-sm flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Viết lại từ đầu
            </button>

            <button
              onClick={() => setShowOutline((v) => !v)}
              className="btn-duo-secondary px-4 py-2.5 text-xs sm:text-sm flex items-center gap-1.5"
            >
              {showOutline ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              {showOutline ? 'Ẩn nét mờ' : 'Hiện nét mờ'}
            </button>
          </div>
        </div>

        {/* Right: Quick HSK Word Selector */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3, 4, 5, 6].map((lv) => (
              <button
                key={lv}
                onClick={() => setSelectedLevel(lv)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  selectedLevel === lv
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                HSK {lv}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-[410px] overflow-y-auto pr-1">
            {levelWords.map((w) => {
              const active = w.hanzi === wordText;
              return (
                <button
                  key={w.id}
                  onClick={() => {
                    setWordText(w.hanzi);
                    setCharIdx(0);
                    speakChinese(w.hanzi);
                  }}
                  className={`p-3 rounded-2xl border-2 text-left transition-all ${
                    active
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-transparent hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="font-hanzi text-xl font-black">{w.hanzi}</div>
                  <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">{w.pinyin}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{w.meaning}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
