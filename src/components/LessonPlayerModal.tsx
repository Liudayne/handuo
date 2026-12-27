import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2, Heart, RotateCcw, Sparkles, Trophy, Volume2, X, XCircle } from 'lucide-react';
import { LessonNode, UserProfile, VocabWord } from '../types';
import { buildLessonExercises, LessonExercise } from '../utils/questionGenerator';
import { playSFX, speakChinese } from '../utils/audio';
import { ColoredHanzi, ColoredPinyin } from '../utils/toneHelper';

interface Props {
  lesson: LessonNode;
  profile: UserProfile;
  onClose: () => void;
  onLoseHeart: () => void;
  onRefillHearts: () => void;
  onComplete: (lessonId: string, lessonTitle: string, accuracy: number, bonusXP: number) => void;
}

export const LessonPlayerModal: React.FC<Props> = ({
  lesson,
  profile,
  onClose,
  onLoseHeart,
  onRefillHearts,
  onComplete
}) => {
  const exercises = useMemo(() => buildLessonExercises(lesson, profile.customWords), [lesson, profile.customWords]);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [sentencePicked, setSentencePicked] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [wrongExplanation, setWrongExplanation] = useState<string>('');
  const [correctCount, setCorrectCount] = useState(0);
  const [gradedCount, setGradedCount] = useState(0);
  const [finished, setFinished] = useState(false);

  // Match-pairs local state
  const [leftItems, setLeftItems] = useState<VocabWord[]>([]);
  const [rightItems, setRightItems] = useState<VocabWord[]>([]);
  const [pickedLeft, setPickedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [pairErrorId, setPairErrorId] = useState<string | null>(null);

  const current: LessonExercise | undefined = exercises[index];
  const progressPct = exercises.length > 0 ? Math.round((index / exercises.length) * 100) : 0;

  // Auto-play audio & reset per-step states
  useEffect(() => {
    setSelectedOption(null);
    setSentencePicked([]);
    setFeedback('idle');
    setWrongExplanation('');
    if (!current) return;

    if (current.type === 'intro') {
      speakChinese(current.word.hanzi);
    } else if (current.type === 'multiple-choice') {
      if (current.mode === 'audio-to-hanzi' || current.mode === 'audio-to-vi' || current.mode === 'hanzi-to-vi') {
        speakChinese(current.word.hanzi);
      }
    } else if (current.type === 'match-pairs') {
      setLeftItems([...current.pairs]);
      setRightItems([...current.pairs].sort(() => Math.random() - 0.5));
      setPickedLeft(null);
      setMatchedIds([]);
    } else if (current.type === 'sentence-build') {
      speakChinese(current.word.example.cn);
    }
  }, [index, current]);

  const handleCheck = () => {
    if (!current) return;

    if (current.type === 'intro') {
      goNext();
      return;
    }

    if (current.type === 'multiple-choice') {
      if (!selectedOption) return;
      setGradedCount((c) => c + 1);
      if (selectedOption === current.correctId) {
        setFeedback('correct');
        setCorrectCount((c) => c + 1);
        playSFX('correct', profile.soundEnabled);
        speakChinese(current.word.hanzi);
      } else {
        setFeedback('wrong');
        setWrongExplanation(`${current.word.hanzi} (${current.word.pinyin}) = ${current.word.meaning}`);
        playSFX('wrong', profile.soundEnabled);
        onLoseHeart();
      }
      return;
    }

    if (current.type === 'sentence-build') {
      const built = sentencePicked.map((i) => current.tokens[i]).join('');
      const expected = current.correctOrder.join('');
      setGradedCount((c) => c + 1);
      if (built === expected) {
        setFeedback('correct');
        setCorrectCount((c) => c + 1);
        playSFX('correct', profile.soundEnabled);
        speakChinese(current.word.example.cn);
      } else {
        setFeedback('wrong');
        setWrongExplanation(`${current.word.example.cn} (${current.word.example.pinyin})`);
        playSFX('wrong', profile.soundEnabled);
        onLoseHeart();
      }
    }
  };

  const handleRightPairClick = (rightWord: VocabWord) => {
    if (!pickedLeft || matchedIds.includes(rightWord.id)) return;
    if (pickedLeft === rightWord.id) {
      const nextMatched = [...matchedIds, rightWord.id];
      setMatchedIds(nextMatched);
      setPickedLeft(null);
      playSFX('correct', profile.soundEnabled);
      speakChinese(rightWord.hanzi);
      if (current?.type === 'match-pairs' && nextMatched.length === current.pairs.length) {
        setGradedCount((c) => c + 1);
        setCorrectCount((c) => c + 1);
        setFeedback('correct');
      }
    } else {
      setPairErrorId(rightWord.id);
      playSFX('wrong', profile.soundEnabled);
      setTimeout(() => setPairErrorId(null), 400);
    }
  };

  const goNext = () => {
    if (index + 1 >= exercises.length) {
      const accuracy = gradedCount > 0 ? Math.round((correctCount / gradedCount) * 100) : 100;
      const bonusXP = 25 + Math.round(accuracy / 5);
      playSFX('complete', profile.soundEnabled);
      onComplete(lesson.id, lesson.title, accuracy, bonusXP);
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  // Out of hearts screen
  if (profile.hearts <= 0 && !finished) {
    return (
      <div className="fixed inset-0 z-50 bg-[#faf8f4] dark:bg-[#0f1419] flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center bg-white dark:bg-slate-900 rounded-3xl p-8 border-2 border-slate-200 dark:border-slate-800 shadow-xl animate-pop">
          <div className="text-6xl mb-4">💔</div>
          <h2 className="text-2xl font-extrabold mb-2">Hết tim mất rồi!</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Đừng nản nhé — học tiếng Trung sai là chuyện bình thường! Hồi đầy 5 tim miễn phí để học tiếp luôn nào.
          </p>
          <div className="flex flex-col gap-3">
            <button onClick={onRefillHearts} className="btn-duo-primary py-3.5 w-full flex items-center justify-center gap-2">
              <Heart className="w-5 h-5 fill-current" /> Hồi đầy 5 tim & Học tiếp
            </button>
            <button onClick={onClose} className="btn-duo-secondary py-3 w-full">
              Quay về Lộ trình
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Victory screen
  if (finished) {
    const accuracy = gradedCount > 0 ? Math.round((correctCount / gradedCount) * 100) : 100;
    const bonusXP = 25 + Math.round(accuracy / 5);
    return (
      <div className="fixed inset-0 z-50 bg-[#faf8f4] dark:bg-[#0f1419] flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center bg-white dark:bg-slate-900 rounded-3xl p-8 border-2 border-slate-200 dark:border-slate-800 shadow-2xl animate-pop">
          <div className="w-20 h-20 mx-auto rounded-full bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center mb-4">
            <Trophy className="w-11 h-11 text-amber-500" />
          </div>
          <h2 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">Quá đỉnh! 🎉</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Bạn vừa hoàn thành bài <strong>{lesson.title}</strong>
          </p>

          <div className="grid grid-cols-2 gap-3 my-6">
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 p-4">
              <div className="text-xs font-bold uppercase text-amber-600 dark:text-amber-400">XP nhận được</div>
              <div className="text-2xl font-extrabold text-amber-600 dark:text-amber-300 mt-1">+{bonusXP} XP</div>
            </div>
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-200 dark:border-emerald-800 p-4">
              <div className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400">Độ chính xác</div>
              <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-300 mt-1">{accuracy}%</div>
            </div>
          </div>

          <button onClick={onClose} className="btn-duo-primary py-3.5 w-full text-base">
            Tiếp tục lộ trình
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#faf8f4] dark:bg-[#0f1419] flex flex-col">
      {/* Top Progress Header */}
      <header className="max-w-3xl w-full mx-auto px-4 pt-5 pb-3 flex items-center gap-4">
        <button
          onClick={onClose}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800"
          title="Thoát bài học"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex-1 h-4 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-300"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>

        <div className="flex items-center gap-1.5 font-extrabold text-rose-500">
          <Heart className="w-5 h-5 fill-rose-500" />
          <span>{profile.hearts}</span>
        </div>
      </header>

      {/* Exercise Body */}
      <main className="flex-1 overflow-y-auto px-4 pt-4 pb-8 flex items-start sm:items-center justify-center">
        <div className="max-w-2xl w-full">
          {current?.type === 'intro' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 sm:p-8 text-center shadow-sm animate-pop">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-4">
                <Sparkles className="w-3.5 h-3.5" /> TỪ MỚI · HSK {current.word.level}
              </div>

              <div className="text-6xl sm:text-7xl font-black mb-3">
                <ColoredHanzi hanzi={current.word.hanzi} tones={current.word.tones} />
              </div>

              <div className="text-2xl mb-1">
                <ColoredPinyin pinyin={current.word.pinyin} tones={current.word.tones} />
              </div>

              <div className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-2">
                {current.word.meaning}
              </div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Âm Hán-Việt: <span className="text-amber-600 dark:text-amber-400">{current.word.hanViet}</span>
              </div>

              <div className="flex items-center justify-center gap-3 my-5">
                <button
                  onClick={() => speakChinese(current.word.hanzi)}
                  className="btn-duo-secondary px-4 py-2.5 flex items-center gap-2 text-sm"
                >
                  <Volume2 className="w-4 h-4 text-emerald-500" /> Nghe chuẩn
                </button>
                <button
                  onClick={() => speakChinese(current.word.hanzi, { slow: true })}
                  className="btn-duo-secondary px-4 py-2.5 flex items-center gap-2 text-sm"
                >
                  🐢 Nghe chậm
                </button>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 text-left border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Câu ví dụ</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => speakChinese(current.word.example.cn)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-emerald-500"
                      title="Nghe câu ví dụ"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => speakChinese(current.word.example.cn, { slow: true })}
                      className="px-2 py-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold"
                      title="Nghe chậm câu ví dụ"
                    >
                      🐢
                    </button>
                  </div>
                </div>
                <div className="font-hanzi text-lg font-bold mt-1">{current.word.example.cn}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{current.word.example.pinyin}</div>
                <div className="text-sm text-slate-700 dark:text-slate-300 mt-1">{current.word.example.vi}</div>
              </div>
            </div>
          )}

          {current?.type === 'multiple-choice' && (
            <div className="space-y-6 animate-pop">
              <h2 className="text-xl sm:text-2xl font-extrabold">
                {current.mode === 'hanzi-to-vi' && 'Từ này có nghĩa là gì?'}
                {current.mode === 'vi-to-hanzi' && 'Chọn chữ Hán đúng cho nghĩa sau:'}
                {current.mode === 'audio-to-hanzi' && 'Nghe phát âm và chọn chữ Hán đúng:'}
                {current.mode === 'audio-to-vi' && 'Nghe phát âm và chọn nghĩa tiếng Việt:'}
              </h2>

              {/* Prompt box */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  {current.mode === 'hanzi-to-vi' && (
                    <>
                      <div className="text-5xl font-black">
                        <ColoredHanzi hanzi={current.word.hanzi} tones={current.word.tones} />
                      </div>
                      {profile.showPinyin && (
                        <div className="text-lg mt-1">
                          <ColoredPinyin pinyin={current.word.pinyin} tones={current.word.tones} />
                        </div>
                      )}
                    </>
                  )}
                  {current.mode === 'vi-to-hanzi' && (
                    <>
                      <div className="text-2xl font-extrabold">{current.word.meaning}</div>
                      {profile.showHanViet && (
                        <div className="text-sm text-amber-600 dark:text-amber-400 mt-1 font-semibold">
                          Gợi ý Hán-Việt: {current.word.hanViet}
                        </div>
                      )}
                    </>
                  )}
                  {(current.mode === 'audio-to-hanzi' || current.mode === 'audio-to-vi') && (
                    <div className="text-base font-bold text-slate-600 dark:text-slate-300">
                      Bấm nút loa để nghe phát âm tiếng Trung
                    </div>
                  )}
                </div>

                {current.mode !== 'vi-to-hanzi' && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => speakChinese(current.word.hanzi)}
                      className="btn-duo-primary px-4 py-3 flex items-center gap-2"
                    >
                      <Volume2 className="w-5 h-5" /> Nghe
                    </button>
                    <button
                      onClick={() => speakChinese(current.word.hanzi, { slow: true })}
                      className="btn-duo-secondary px-3.5 py-3 text-lg"
                      title="Nghe chậm"
                    >
                      🐢
                    </button>
                  </div>
                )}
              </div>

              {/* Options grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {current.options.map((opt) => {
                  const isPicked = selectedOption === opt.id;
                  const showHanzi = current.mode === 'vi-to-hanzi' || current.mode === 'audio-to-hanzi';
                  return (
                    <button
                      key={opt.id}
                      disabled={feedback !== 'idle'}
                      onClick={() => {
                        setSelectedOption(opt.id);
                        playSFX('click', profile.soundEnabled);
                        if (showHanzi) speakChinese(opt.hanzi);
                      }}
                      className={`p-4 rounded-2xl border-2 border-b-4 text-left transition-all ${
                        isPicked
                          ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-400 text-sky-900 dark:text-sky-100'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {showHanzi ? (
                        <div>
                          <div className="font-hanzi text-3xl font-bold">{opt.hanzi}</div>
                          {profile.showPinyin && <div className="text-xs text-slate-500 mt-1">{opt.pinyin}</div>}
                        </div>
                      ) : (
                        <div className="py-1">
                          <div className="text-base font-bold">{opt.meaning}</div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {current?.type === 'match-pairs' && (
            <div className="space-y-5 animate-pop">
              <h2 className="text-xl sm:text-2xl font-extrabold">Ghép cặp chữ Hán với nghĩa đúng</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  {leftItems.map((item) => {
                    const matched = matchedIds.includes(item.id);
                    const picked = pickedLeft === item.id;
                    return (
                      <button
                        key={item.id}
                        disabled={matched}
                        onClick={() => {
                          setPickedLeft(item.id);
                          speakChinese(item.hanzi);
                        }}
                        className={`w-full p-4 rounded-2xl border-2 border-b-4 text-center transition-all ${
                          matched
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 opacity-45'
                            : picked
                            ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-400 scale-[1.02]'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="font-hanzi text-2xl font-bold">{item.hanzi}</div>
                        {profile.showPinyin && <div className="text-xs text-slate-500 mt-0.5">{item.pinyin}</div>}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-3">
                  {rightItems.map((item) => {
                    const matched = matchedIds.includes(item.id);
                    const isErr = pairErrorId === item.id;
                    return (
                      <button
                        key={item.id}
                        disabled={matched}
                        onClick={() => handleRightPairClick(item)}
                        className={`w-full p-4 rounded-2xl border-2 border-b-4 text-center transition-all min-h-[76px] flex flex-col items-center justify-center ${
                          matched
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 opacity-45'
                            : isErr
                            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 animate-shake'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="text-sm sm:text-base font-bold">{item.meaning}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {current?.type === 'sentence-build' && (
            <div className="space-y-5 animate-pop">
              <h2 className="text-xl sm:text-2xl font-extrabold">Sắp xếp thành câu tiếng Trung đúng</h2>

              <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold uppercase text-slate-400">Dịch sang tiếng Trung</div>
                  <div className="text-lg sm:text-xl font-extrabold mt-1">{current.word.example.vi}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => speakChinese(current.word.example.cn)}
                    className="btn-duo-secondary px-3.5 py-2.5 flex items-center gap-1.5 text-sm"
                  >
                    <Volume2 className="w-4 h-4 text-emerald-500" /> Nghe
                  </button>
                  <button
                    onClick={() => speakChinese(current.word.example.cn, { slow: true })}
                    className="btn-duo-secondary px-3 py-2.5 text-sm"
                    title="Nghe chậm"
                  >
                    🐢
                  </button>
                </div>
              </div>

              {/* Answer tray */}
              <div className="min-h-[76px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 p-3 flex flex-wrap items-center gap-2">
                {sentencePicked.length === 0 && (
                  <span className="text-sm text-slate-400 px-2">Bấm các mảnh chữ bên dưới để ghép câu…</span>
                )}
                {sentencePicked.map((tokIdx, pos) => (
                  <button
                    key={`${tokIdx}-${pos}`}
                    disabled={feedback !== 'idle'}
                    onClick={() => setSentencePicked((prev) => prev.filter((_, p) => p !== pos))}
                    className="btn-duo-secondary px-3.5 py-2 font-hanzi text-xl"
                  >
                    {current.tokens[tokIdx]}
                  </button>
                ))}
                {sentencePicked.length > 0 && feedback === 'idle' && (
                  <button
                    onClick={() => setSentencePicked([])}
                    className="ml-auto p-2 text-slate-400 hover:text-slate-600"
                    title="Xếp lại"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Word bank */}
              <div className="flex flex-wrap gap-2.5 justify-center pt-2">
                {current.tokens.map((tok, tokIdx) => {
                  const used = sentencePicked.includes(tokIdx);
                  return (
                    <button
                      key={tokIdx}
                      disabled={used || feedback !== 'idle'}
                      onClick={() => {
                        setSentencePicked((prev) => [...prev, tokIdx]);
                        playSFX('click', profile.soundEnabled);
                        speakChinese(tok);
                      }}
                      className={`px-4 py-2.5 rounded-2xl border-2 border-b-4 font-hanzi text-xl font-bold transition-all ${
                        used
                          ? 'bg-slate-200 dark:bg-slate-800 border-slate-200 dark:border-slate-800 text-transparent'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Action / Feedback Footer (Duolingo style!) */}
      <footer
        className={`border-t-2 px-4 py-4 transition-colors ${
          feedback === 'correct'
            ? 'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-800'
            : feedback === 'wrong'
            ? 'bg-rose-100 dark:bg-rose-950/70 border-rose-300 dark:border-rose-800'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {feedback === 'correct' && (
              <>
                <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <div className="font-extrabold text-emerald-700 dark:text-emerald-300">Chính xác tuyệt đối!</div>
                  <div className="text-xs text-emerald-700/80 dark:text-emerald-300/80">
                    {current?.type === 'multiple-choice' && profile.showHanViet
                      ? `${current.word.hanzi} (${current.word.pinyin}) · Hán-Việt: ${current.word.hanViet}`
                      : 'Giữ vững phong độ nhé!'}
                  </div>
                </div>
              </>
            )}
            {feedback === 'wrong' && (
              <>
                <XCircle className="w-8 h-8 text-rose-600 dark:text-rose-400 shrink-0" />
                <div>
                  <div className="font-extrabold text-rose-700 dark:text-rose-300">Chưa đúng mất rồi!</div>
                  <div className="text-xs text-rose-700/90 dark:text-rose-300/90 font-hanzi">
                    Đáp án đúng: <strong>{wrongExplanation}</strong>
                  </div>
                </div>
              </>
            )}
          </div>

          {feedback === 'idle' ? (
            current?.type === 'match-pairs' ? (
              <div className="text-xs font-bold text-slate-400">
                Đã ghép {matchedIds.length}/{current.pairs.length} cặp
              </div>
            ) : (
              <button
                onClick={handleCheck}
                disabled={
                  (current?.type === 'multiple-choice' && !selectedOption) ||
                  (current?.type === 'sentence-build' && sentencePicked.length === 0)
                }
                className="btn-duo-primary px-8 py-3 w-full sm:w-auto disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {current?.type === 'intro' ? 'Đã hiểu · Tiếp tục' : 'Kiểm tra'}
              </button>
            )
          ) : (
            <button
              onClick={goNext}
              className={`${feedback === 'correct' ? 'btn-duo-primary' : 'btn-duo-danger'} px-8 py-3 w-full sm:w-auto`}
            >
              Tiếp tục →
            </button>
          )}
        </div>
      </footer>
    </div>
  );
};
