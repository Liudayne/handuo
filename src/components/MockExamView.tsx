import React, { useEffect, useMemo, useState } from 'react';
import { Award, CheckCircle2, Clock, GraduationCap, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { ALL_VOCAB } from '../data/curriculum';
import { HSK30_LEVEL_SPECS } from '../data/hsk30Data';
import { HSKLevel, VocabWord } from '../types';
import { playSFX, speakChinese } from '../utils/audio';

interface Props {
  initialLevel?: HSKLevel;
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
}

interface ExamQuestion {
  id: string;
  section: 'listening' | 'reading' | 'cloze';
  sectionLabel: string;
  prompt: string;
  subPrompt?: string;
  speakText?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  word: VocabWord;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildHSK30Exam(level: HSKLevel, count: number): ExamQuestion[] {
  // Include target level words; pad from adjacent lower/higher levels if pool is smaller than count
  const exactPool = ALL_VOCAB.filter((w) => w.level === level);
  const fallbackPool = ALL_VOCAB.filter((w) => w.level !== level);
  const pool = [...shuffle(exactPool), ...shuffle(fallbackPool)].slice(0, Math.max(count, 12));
  const selected = pool.slice(0, count);

  const pickDistractors = (target: VocabWord, n = 3): VocabWord[] => {
    const sameLevel = exactPool.filter((w) => w.id !== target.id && w.meaning !== target.meaning);
    const others = ALL_VOCAB.filter((w) => w.id !== target.id && w.meaning !== target.meaning && w.level !== level);
    return [...shuffle(sameLevel), ...shuffle(others)].slice(0, n);
  };

  return selected.map((word, idx) => {
    const ratio = idx / count;
    const distractors = pickDistractors(word, 3);

    // 1/3 Listening, 1/3 Reading, 1/3 Sentence Cloze
    if (ratio < 0.35) {
      const choices = shuffle([word, ...distractors]);
      return {
        id: `ex-l-${idx}`,
        section: 'listening',
        sectionLabel: 'Phần 1 · Nghe hiểu',
        prompt: 'Nghe phát âm tiếng Trung và chọn nghĩa đúng nhất:',
        speakText: word.hanzi,
        options: choices.map((c) => c.meaning),
        correctIndex: choices.findIndex((c) => c.id === word.id),
        explanation: `${word.hanzi} (${word.pinyin}) = ${word.meaning}`,
        word
      };
    }

    if (ratio < 0.7) {
      const choices = shuffle([word, ...distractors]);
      return {
        id: `ex-r-${idx}`,
        section: 'reading',
        sectionLabel: 'Phần 2 · Đọc hiểu',
        prompt: word.hanzi,
        subPrompt: level <= 2 ? word.pinyin : undefined,
        speakText: word.hanzi,
        options: choices.map((c) => c.meaning),
        correctIndex: choices.findIndex((c) => c.id === word.id),
        explanation: `${word.hanzi} (${word.pinyin}) = ${word.meaning} · VD: ${word.example.cn}`,
        word
      };
    }

    // Section 3: Fill-in-the-blank Chinese sentence!
    const blanked = word.example.cn.includes(word.hanzi)
      ? word.example.cn.replace(word.hanzi, '（ _____ ）')
      : `${word.example.vi} → Chọn từ tiếng Trung đúng:`;
    const choices = shuffle([word, ...distractors]);
    return {
      id: `ex-c-${idx}`,
      section: 'cloze',
      sectionLabel: 'Phần 3 · Điền từ & Ngữ cảnh',
      prompt: blanked,
      subPrompt: `Nghĩa câu: "${word.example.vi}"`,
      speakText: word.example.cn,
      options: choices.map((c) => (level <= 2 ? `${c.hanzi}  (${c.pinyin})` : c.hanzi)),
      correctIndex: choices.findIndex((c) => c.id === word.id),
      explanation: `Đáp án đúng: ${word.hanzi} (${word.pinyin} — ${word.meaning})`,
      word
    };
  });
}

export const MockExamView: React.FC<Props> = ({ initialLevel = 1, soundEnabled, onEarnXP }) => {
  const [selectedLevel, setSelectedLevel] = useState<HSKLevel>(initialLevel);
  const [questionCount, setQuestionCount] = useState<12 | 20>(12);
  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup');

  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(300);

  useEffect(() => {
    if (initialLevel && phase === 'setup') setSelectedLevel(initialLevel);
  }, [initialLevel, phase]);

  useEffect(() => {
    if (phase !== 'running') return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const t = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [phase, secondsLeft]);

  const levelSpec = useMemo(
    () => HSK30_LEVEL_SPECS.find((s) => s.level === selectedLevel) || HSK30_LEVEL_SPECS[0],
    [selectedLevel]
  );

  const startExam = () => {
    const qs = buildHSK30Exam(selectedLevel, questionCount);
    setQuestions(qs);
    setAnswers({});
    setCurrentIdx(0);
    setSecondsLeft(questionCount === 12 ? 300 : 600);
    setPhase('running');
    if (qs[0]?.section === 'listening' && qs[0].speakText) {
      setTimeout(() => speakChinese(qs[0].speakText!), 200);
    }
  };

  const finishExam = () => {
    setPhase('result');
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct += 1;
    });
    const pct = Math.round((correct / Math.max(1, questions.length)) * 100);
    playSFX(pct >= 80 ? 'complete' : 'cheer', soundEnabled);
    onEarnXP(
      pct >= 80 ? 40 : 15,
      `Hoàn thành Thi thử HSK 3.0 ${levelSpec.shortLabel} đạt ${pct}% (${correct}/${questions.length} câu)!`
    );
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // ==================== SETUP SCREEN ====================
  if (phase === 'setup') {
    return (
      <div className="max-w-4xl mx-auto pb-24 space-y-6">
        <div className="xh-card p-6 sm:p-8 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-950 text-[#0f766e] dark:text-teal-300 mb-3">
              <GraduationCap className="w-4 h-4" /> Đánh giá năng lực chuẩn HSK 3.0
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Kiểm tra & Thi thử HSK 3.0</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Chấm điểm tức thì gồm 3 phần: <strong>Nghe hiểu</strong> · <strong>Đọc hiểu</strong> · <strong>Điền từ ngữ cảnh</strong>. Đạt từ <strong>80%</strong> là vượt cấp!
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              1. Chọn cấp độ HSK 3.0
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {HSK30_LEVEL_SPECS.map((sp) => (
                <button
                  key={sp.level}
                  onClick={() => setSelectedLevel(sp.level)}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    selectedLevel === sp.level
                      ? 'bg-[#e8f4f1] dark:bg-[#172827] border-[#0f766e] ring-2 ring-[#0f766e]/20'
                      : 'bg-white dark:bg-[#131d1d] border-[#d6e4e0] dark:border-[#243635] hover:border-[#0f766e]/40'
                  }`}
                >
                  <div className="text-sm font-black text-[#132220] dark:text-white">{sp.shortLabel}</div>
                  <div className="text-[11px] font-bold text-[#0f766e] dark:text-teal-300 mt-0.5">{sp.stageBadge}</div>
                  <div className="text-[11px] text-slate-400 mt-1">{sp.wordsTotal}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              2. Chọn độ dài bài thi
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { n: 12 as const, title: 'Đề nhanh · 12 câu', sub: 'Thời gian 5 phút · Chấm ngay' },
                { n: 20 as const, title: 'Đề chuẩn · 20 câu', sub: 'Thời gian 10 phút · Đủ 3 kỹ năng' }
              ].map((opt) => (
                <button
                  key={opt.n}
                  onClick={() => setQuestionCount(opt.n)}
                  className={`p-4 rounded-2xl border text-left transition ${
                    questionCount === opt.n
                      ? 'bg-[#e8f4f1] dark:bg-[#172827] border-[#0f766e]'
                      : 'bg-white dark:bg-[#131d1d] border-[#d6e4e0] dark:border-[#243635]'
                  }`}
                >
                  <div className="font-extrabold text-sm">{opt.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#efe9de] dark:border-[#2e2a26]">
            <div className="text-xs text-slate-500">
              Đã chọn: <strong className="text-[#1f1d1a] dark:text-white">{levelSpec.title}</strong> ({levelSpec.examNote})
            </div>
            <button onClick={startExam} className="btn-duo-primary px-8 py-3.5 text-sm sm:text-base">
              Bắt đầu làm bài →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== RUNNING EXAM ====================
  if (phase === 'running' && questions[currentIdx]) {
    const q = questions[currentIdx];
    const picked = answers[currentIdx];
    const answeredCount = Object.keys(answers).length;

    const goTo = (nextIdx: number) => {
      setCurrentIdx(nextIdx);
      const nextQ = questions[nextIdx];
      if (nextQ?.section === 'listening' && nextQ.speakText) {
        setTimeout(() => speakChinese(nextQ.speakText!), 180);
      }
    };

    return (
      <div className="max-w-3xl mx-auto pb-24 space-y-5">
        {/* Top Exam Status Bar */}
        <div className="xh-card px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-teal-100 dark:bg-teal-950 text-[#0f766e] dark:text-teal-300">
              {levelSpec.shortLabel}
            </span>
            <span className="text-xs sm:text-sm font-extrabold">
              Câu {currentIdx + 1} / {questions.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-black px-3 py-1 rounded-xl ${
                secondsLeft < 60
                  ? 'bg-rose-100 text-rose-700 animate-pulse'
                  : 'bg-[#f4efe6] dark:bg-[#2a2723] text-[#1f1d1a] dark:text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTime(secondsLeft)}
            </span>
            <button onClick={finishExam} className="btn-duo-secondary px-3 py-1.5 text-xs font-extrabold">
              Nộp bài ({answeredCount}/{questions.length})
            </button>
          </div>
        </div>

        {/* Question Card */}
        <div className="xh-card p-6 sm:p-8 space-y-6">
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#0f766e] dark:text-teal-400">{q.sectionLabel}</div>

          {q.section === 'listening' ? (
            <div className="text-center space-y-4 py-2">
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">{q.prompt}</p>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => q.speakText && speakChinese(q.speakText)}
                  className="btn-duo-primary px-6 py-4 text-sm flex items-center gap-2"
                >
                  <Volume2 className="w-5 h-5" /> Nghe câu hỏi
                </button>
                <button
                  onClick={() => q.speakText && speakChinese(q.speakText, { slow: true })}
                  className="btn-duo-secondary px-4 py-4 text-sm"
                >
                  🐢 Nghe chậm
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-center py-2">
              <div className="font-hanzi text-2xl sm:text-3xl font-black text-[#1f1d1a] dark:text-white leading-snug">
                {q.prompt}
              </div>
              {q.subPrompt && <div className="text-sm font-semibold text-slate-500">{q.subPrompt}</div>}
            </div>
          )}

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, idx) => {
              const isSelected = picked === idx;
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setAnswers((prev) => ({ ...prev, [currentIdx]: idx }));
                    playSFX('click', soundEnabled);
                  }}
                  className={`p-4 rounded-2xl border-2 text-left transition flex items-center gap-3 ${
                    isSelected
                      ? 'bg-[#e8f4f1] dark:bg-[#172827] border-[#0f766e] font-extrabold'
                      : 'bg-white dark:bg-[#131d1d] border-[#d6e4e0] dark:border-[#243635] hover:border-[#0f766e]/40'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                      isSelected ? 'bg-[#0f766e] text-white' : 'bg-[#e8f4f1] dark:bg-[#1a2928] text-slate-500'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="font-hanzi text-sm sm:text-base">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Prev / Next Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-[#efe9de] dark:border-[#2e2a26]">
            <button
              disabled={currentIdx === 0}
              onClick={() => goTo(currentIdx - 1)}
              className="btn-duo-secondary px-4 py-2.5 text-xs disabled:opacity-40"
            >
              ← Câu trước
            </button>

            {currentIdx < questions.length - 1 ? (
              <button onClick={() => goTo(currentIdx + 1)} className="btn-duo-primary px-6 py-2.5 text-xs sm:text-sm">
                Câu tiếp theo →
              </button>
            ) : (
              <button onClick={finishExam} className="btn-duo-primary px-6 py-2.5 text-xs sm:text-sm">
                Nộp bài & Chấm điểm ✓
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==================== SCORECARD & REVIEW ====================
  const correctCount = questions.filter((q, idx) => answers[idx] === q.correctIndex).length;
  const pct = Math.round((correctCount / Math.max(1, questions.length)) * 100);
  const passed = pct >= 80;

  return (
    <div className="max-w-4xl mx-auto pb-24 space-y-6">
      <div className="xh-card p-6 sm:p-8 text-center space-y-4">
        <div
          className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider ${
            passed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
          }`}
        >
          <Award className="w-4 h-4" />
          {passed ? `ĐẠT CHUẨN HSK 3.0 ${levelSpec.shortLabel.toUpperCase()}!` : 'CẦN ÔN THÊM ĐỂ ĐẠT 80%'}
        </div>

        <div className="text-5xl font-black text-[#1f1d1a] dark:text-white">{pct}%</div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Bạn trả lời đúng <strong>{correctCount}/{questions.length}</strong> câu trong bài thi thử{' '}
          <strong>{levelSpec.title}</strong>.
        </p>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button onClick={startExam} className="btn-duo-primary px-6 py-3 text-sm flex items-center gap-1.5">
            <RotateCcw className="w-4 h-4" /> Thi lại đề mới
          </button>
          <button onClick={() => setPhase('setup')} className="btn-duo-secondary px-5 py-3 text-sm">
            Đổi cấp HSK 3.0
          </button>
        </div>
      </div>

      {/* Detailed Answer Review */}
      <div className="xh-card p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-extrabold">Xem lại chi tiết từng câu</h2>
        <div className="divide-y divide-[#efe9de] dark:divide-[#2e2a26]">
          {questions.map((q, idx) => {
            const picked = answers[idx];
            const isRight = picked === q.correctIndex;
            return (
              <div key={q.id} className="py-3.5 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  {isRight ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-400">
                      Câu {idx + 1} · {q.sectionLabel}
                    </div>
                    <div className="font-hanzi text-sm font-bold text-[#1f1d1a] dark:text-white">
                      {q.explanation}
                    </div>
                    {!isRight && (
                      <div className="text-xs text-rose-600 font-semibold">
                        Bạn chọn: {picked !== undefined ? q.options[picked] : '(Chưa trả lời)'}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => speakChinese(q.word.hanzi)}
                  className="p-2 rounded-xl bg-[#e8f4f1] dark:bg-[#192827] text-[#0f766e] dark:text-teal-300 shrink-0"
                  title="Nghe lại từ này"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
