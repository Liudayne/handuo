import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Lock,
  MapPin,
  MessageSquare,
  PenTool,
  Play,
  Sparkles,
  Unlock,
  Volume2
} from 'lucide-react';
import { ALL_LESSONS, CURRICULUM_UNITS, VOCAB_BY_ID } from '../data/curriculum';
import { HSK30_GRAMMAR, HSK30_LEVEL_SPECS } from '../data/hsk30Data';
import { HSKLevel, LessonNode, UserProfile } from '../types';
import { speakChinese } from '../utils/audio';

interface Props {
  profile: UserProfile;
  onStartLesson: (lesson: LessonNode) => void;
  onToggleUnlockAll: () => void;
  onJumpToTones: () => void;
  onJumpToWriting: (hanzi?: string) => void;
  onJumpToGrammar: (level: HSKLevel) => void;
  onJumpToExam: (level: HSKLevel) => void;
  onOpenTutor: () => void;
}

export const LearningPathView: React.FC<Props> = ({
  profile,
  onStartLesson,
  onToggleUnlockAll,
  onJumpToTones,
  onJumpToWriting,
  onJumpToGrammar,
  onJumpToExam,
  onOpenTutor
}) => {
  const [selectedLevel, setSelectedLevel] = useState<HSKLevel>(1);
  const [showLevelPicker, setShowLevelPicker] = useState(false);

  const levelSpec = useMemo(
    () => HSK30_LEVEL_SPECS.find((s) => s.level === selectedLevel) || HSK30_LEVEL_SPECS[0],
    [selectedLevel]
  );

  const levelUnits = useMemo(
    () => CURRICULUM_UNITS.filter((u) => u.level === selectedLevel),
    [selectedLevel]
  );

  const levelLessons = useMemo(() => levelUnits.flatMap((u) => u.lessons), [levelUnits]);

  // Pick default selected stage for the current level (first uncompleted or first)
  const defaultLessonForLevel = useMemo(() => {
    return levelLessons.find((l) => !profile.completedLessons[l.id]) || levelLessons[0];
  }, [levelLessons, profile.completedLessons]);

  const [selectedLessonId, setSelectedLessonId] = useState<string>(defaultLessonForLevel?.id || 'l0-1');

  const activeLesson: LessonNode = useMemo(() => {
    const found = levelLessons.find((l) => l.id === selectedLessonId);
    return found || defaultLessonForLevel || ALL_LESSONS[0];
  }, [levelLessons, selectedLessonId, defaultLessonForLevel]);

  const isLessonUnlocked = (lessonId: string) => {
    if (profile.unlockAllLevels) return true;
    if (profile.completedLessons[lessonId]) return true;
    // Always unlock the first lesson of whichever HSK 3.0 level the user selects!
    if (levelLessons[0]?.id === lessonId) return true;
    const idx = levelLessons.findIndex((l) => l.id === lessonId);
    if (idx <= 0) return true;
    return Boolean(profile.completedLessons[levelLessons[idx - 1].id]);
  };

  const levelCompletedCount = levelLessons.filter((l) => profile.completedLessons[l.id]).length;
  const levelProgressPct = Math.round((levelCompletedCount / Math.max(1, levelLessons.length)) * 100);
  const activeStageNumber = Math.max(1, levelLessons.findIndex((l) => l.id === activeLesson.id) + 1);
  const activeWords = activeLesson.wordIds.map((id) => VOCAB_BY_ID[id]).filter(Boolean);
  const activeGrammar = (activeLesson.grammarIds || [])
    .map((gid) => HSK30_GRAMMAR.find((g) => g.id === gid))
    .filter(Boolean);
  const isActiveUnlocked = isLessonUnlocked(activeLesson.id);
  const isActiveDone = Boolean(profile.completedLessons[activeLesson.id]);

  return (
    <div className="max-w-6xl mx-auto pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* ==================== LEFT COLUMN: HSK 3.0 STRUCTURED ROADMAP (XieHanzi Style) ==================== */}
        <div className="lg:col-span-7 space-y-5">
          {/* Top Track Header + Level Switcher */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative">
                <button
                  onClick={() => setShowLevelPicker((v) => !v)}
                  className="inline-flex items-center gap-2 text-2xl sm:text-3xl font-black tracking-tight text-[#1f1d1a] dark:text-white hover:text-[#d61f26] transition"
                >
                  <span>HSK 3.0</span>
                  <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#d61f26]/10 text-[#d61f26]">
                    {levelSpec.shortLabel}
                  </span>
                  <ChevronDown className={`w-5 h-5 transition-transform ${showLevelPicker ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Picker for HSK 3.0 Bands 1 -> 7–9 */}
                {showLevelPicker && (
                  <div className="absolute left-0 top-12 z-30 w-80 sm:w-96 xh-card p-2 shadow-xl animate-pop">
                    <div className="px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Lộ trình chuẩn HSK 3.0 · 3 Bậc 9 Cấp
                    </div>
                    <div className="space-y-1 max-h-80 overflow-y-auto">
                      {HSK30_LEVEL_SPECS.map((sp) => {
                        const active = sp.level === selectedLevel;
                        return (
                          <button
                            key={sp.level}
                            onClick={() => {
                              setSelectedLevel(sp.level);
                              setShowLevelPicker(false);
                              const firstOfLevel = CURRICULUM_UNITS.filter((u) => u.level === sp.level).flatMap((u) => u.lessons)[0];
                              if (firstOfLevel) setSelectedLessonId(firstOfLevel.id);
                            }}
                            className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 transition ${
                              active
                                ? 'bg-[#f4efe6] dark:bg-[#2a2723] text-[#d61f26] font-extrabold'
                                : 'hover:bg-[#faf8f3] dark:hover:bg-[#24211d]'
                            }`}
                          >
                            <div>
                              <div className="text-sm font-extrabold flex items-center gap-2">
                                <span>{sp.title}</span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                                  {sp.stageBadge}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {sp.wordsTotal} · {sp.readChars} · {sp.grammarTotal}
                              </div>
                            </div>
                            {active && <Check className="w-4 h-4 text-[#d61f26] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowLevelPicker((v) => !v)}
                  className="text-xs font-extrabold text-blue-600 dark:text-blue-400 hover:underline px-2 py-1"
                >
                  Đổi cấp
                </button>
                <button
                  onClick={onToggleUnlockAll}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    profile.unlockAllLevels
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-800 dark:text-amber-200'
                      : 'bg-white dark:bg-[#1c1a18] border-[#e5ddd0] dark:border-[#322e29] text-slate-600 dark:text-slate-300'
                  }`}
                  title="Bật để học nhảy cóc bất kỳ chặng nào"
                >
                  {profile.unlockAllLevels ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {profile.unlockAllLevels ? 'Đã mở hết' : 'Mở khóa hết'}
                </button>
              </div>
            </div>

            {/* Horizontal Quick Level Strip (Cấp 1 .. Cấp 7–9) */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {HSK30_LEVEL_SPECS.map((sp) => (
                <button
                  key={sp.level}
                  onClick={() => {
                    setSelectedLevel(sp.level);
                    const firstOfLevel = CURRICULUM_UNITS.filter((u) => u.level === sp.level).flatMap((u) => u.lessons)[0];
                    if (firstOfLevel) setSelectedLessonId(firstOfLevel.id);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition border ${
                    selectedLevel === sp.level
                      ? 'bg-[#1f1d1a] dark:bg-white text-white dark:text-[#1f1d1a] border-transparent'
                      : 'bg-white dark:bg-[#1c1a18] text-slate-600 dark:text-slate-300 border-[#e5ddd0] dark:border-[#322e29] hover:border-[#d61f26]/40'
                  }`}
                >
                  {sp.shortLabel}
                </button>
              ))}
            </div>

            {/* Official CLEC HSK 3.0 Spec Line + Clean Progress Bar */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span>
                  <strong className="text-[#1f1d1a] dark:text-white">{levelSpec.stageBadge}</strong> · {levelSpec.wordsTotal} ·{' '}
                  {levelSpec.readChars} · {levelSpec.writeChars}
                </span>
                <span className="font-extrabold text-[#1f1d1a] dark:text-white">
                  {levelCompletedCount}/{levelLessons.length} chặng
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#ede7dc] dark:bg-[#2a2621] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#d61f26] transition-all duration-500"
                  style={{ width: `${Math.max(levelProgressPct, levelCompletedCount > 0 ? 8 : 0)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Foundation Pronunciation Box (shown on HSK 3.0 Cấp 1 — exactly like XieHanzi "Âm và thanh"!) */}
          {selectedLevel === 1 && (
            <section className="xh-card p-4 sm:p-5 space-y-2">
              <div className="flex items-center justify-between pb-1">
                <h2 className="text-base font-extrabold">Âm và thanh (Nền tảng từ 0)</h2>
                <span className="text-[11px] font-bold text-slate-400">Phát âm 0ms</span>
              </div>
              {[
                { badge: 'Bài 1', title: 'Bốn thanh điệu (mā má mǎ mà) và thanh nhẹ' },
                { badge: 'Bài 2', title: 'Bảng Pinyin: 21 Thanh mẫu & 36 Vận mẫu' },
                { badge: 'Ôn âm', title: 'Luyện nghe phân biệt 4 thanh & Quy tắc biến điệu 一, 不, 3+3' }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={onJumpToTones}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#faf8f3] dark:hover:bg-[#25221e] transition text-left group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 h-5 rounded-full border-2 border-[#cfc5b5] dark:border-slate-600 flex items-center justify-center shrink-0 group-hover:border-[#d61f26]" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-400">{item.badge}</div>
                      <div className="text-sm font-bold text-[#1f1d1a] dark:text-slate-100 truncate">{item.title}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#d61f26] shrink-0" />
                </button>
              ))}
            </section>
          )}

          {/* Structured HSK 3.0 Chapter Cards */}
          {levelUnits.map((unit) => (
            <section key={unit.id} className="xh-card p-4 sm:p-5 space-y-2">
              <div className="pb-1">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#d61f26]">{unit.badge}</div>
                <h2 className="text-base sm:text-lg font-extrabold mt-0.5">{unit.title}</h2>
              </div>

              <div className="space-y-1">
                {unit.lessons.map((lesson) => {
                  const stageNum = levelLessons.findIndex((l) => l.id === lesson.id) + 1;
                  const done = Boolean(profile.completedLessons[lesson.id]);
                  const unlocked = isLessonUnlocked(lesson.id);
                  const isSelected = activeLesson.id === lesson.id;

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setSelectedLessonId(lesson.id)}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl transition text-left ${
                        isSelected
                          ? 'bg-[#f4efe6] dark:bg-[#2b2722]'
                          : 'hover:bg-[#faf8f3] dark:hover:bg-[#23201c]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {done ? (
                          <span className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </span>
                        ) : unlocked ? (
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-[#d61f26] text-white shadow-sm'
                                : 'border-2 border-[#d61f26]/60 text-[#d61f26]'
                            }`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          </span>
                        ) : (
                          <span className="w-7 h-7 rounded-full bg-[#efe9de] dark:bg-[#2a2621] text-slate-400 flex items-center justify-center shrink-0">
                            <Lock className="w-3.5 h-3.5" />
                          </span>
                        )}

                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-slate-400">
                            Chặng {stageNum} · {lesson.wordIds.length} từ mới
                          </div>
                          <div
                            className={`text-sm sm:text-[15px] truncate ${
                              isSelected
                                ? 'font-extrabold text-[#1f1d1a] dark:text-white'
                                : unlocked
                                ? 'font-bold text-[#2b2824] dark:text-slate-200'
                                : 'font-semibold text-slate-400'
                            }`}
                          >
                            {lesson.title}
                          </div>
                        </div>
                      </div>

                      <span className="text-lg shrink-0">{lesson.emoji}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {/* End-of-Level HSK 3.0 Mock Test Card (XieHanzi Style!) */}
          <section className="xh-card p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#d61f26]" />
                <h3 className="font-extrabold text-base">Kiểm tra cuối {levelSpec.shortLabel} (HSK 3.0)</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {levelSpec.examNote} · Bạn có thể thử sức ngay mà không cần học xong hết các chặng.
              </p>
            </div>
            <button
              onClick={() => onJumpToExam(selectedLevel)}
              className="btn-duo-secondary px-4 py-2.5 text-xs sm:text-sm font-extrabold hover:border-[#d61f26] hover:text-[#d61f26]"
            >
              Thử sớm →
            </button>
          </section>

          <p className="text-[11px] text-slate-400 px-1">
            Lộ trình xây dựng theo khung Đề cương HSK 3.0 (3 bậc · 9 cấp · CLEC) — tối ưu cho người Việt tự học & học nhóm.
          </p>
        </div>

        {/* ==================== RIGHT STICKY COLUMN: STAGE DETAIL INSPECTOR (XieHanzi Style) ==================== */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
          <div className="space-y-4">
            {/* Eyebrow + Big Title */}
            <div>
              <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span>
                  Chặng {activeStageNumber} ·{' '}
                  {isActiveDone ? 'Đã hoàn thành ✓' : isActiveUnlocked ? 'Chặng hiện tại' : 'Đang khóa'}
                </span>
              </div>
              <h2 className="text-2xl sm:text-[26px] font-black tracking-tight mt-1 text-[#1f1d1a] dark:text-white leading-tight">
                {activeLesson.title}
              </h2>
            </div>

            {/* Featured Sentence with Ruby Pinyin + 0ms Audio */}
            {activeLesson.sampleCn && (
              <button
                onClick={() => speakChinese(activeLesson.sampleCn!)}
                className="w-full text-left group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#1c1a18] border border-[#e9e2d6] dark:border-[#2e2a26] hover:border-[#d61f26]/50 transition"
                title="Bấm để nghe phát âm mẫu"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {activeLesson.samplePinyin}
                  </div>
                  <div className="font-hanzi text-xl font-bold text-[#1f1d1a] dark:text-white mt-0.5">
                    {activeLesson.sampleCn}
                  </div>
                </div>
                <span className="p-2 rounded-xl bg-[#faf8f3] dark:bg-[#2a2723] text-[#d61f26] group-hover:scale-105 transition shrink-0">
                  <Volume2 className="w-4 h-4" />
                </span>
              </button>
            )}

            {/* Context */}
            {activeLesson.context && (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-start gap-2 leading-relaxed">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>{activeLesson.context}</span>
              </p>
            )}

            {/* Learning Outcomes ("Sau chặng này bạn có thể:") */}
            {activeLesson.outcomes && activeLesson.outcomes.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold text-[#1f1d1a] dark:text-white">Sau chặng này bạn có thể:</div>
                <ul className="space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {activeLesson.outcomes.map((o, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#d61f26] font-bold">•</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Step-by-step Action Card (like XieHanzi's 4-step list!) */}
            <div className="xh-card p-4 space-y-2">
              <div className="text-xs font-bold text-slate-400 pb-1">
                4 bước thực hành · khoảng {activeLesson.estimatedMins || 10} phút
              </div>

              <button
                onClick={() => isActiveUnlocked && onStartLesson(activeLesson)}
                disabled={!isActiveUnlocked}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#faf8f3] dark:hover:bg-[#25221e] transition text-left disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-slate-400 w-4">1</span>
                  <BookOpen className="w-4 h-4 text-[#d61f26]" />
                  <div>
                    <div className="text-sm font-extrabold">Từ mới & Bài tập phản xạ</div>
                    <div className="text-[11px] text-slate-400">
                      {activeWords.slice(0, 4).map((w) => w.hanzi).join(' · ')}
                      {activeWords.length > 4 ? ` (+${activeWords.length - 4})` : ''}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-400">~5'</span>
              </button>

              <button
                onClick={() => onJumpToGrammar(selectedLevel)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#faf8f3] dark:hover:bg-[#25221e] transition text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-slate-400 w-4">2</span>
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <div>
                    <div className="text-sm font-extrabold">Ngữ pháp trọng tâm HSK 3.0</div>
                    <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                      {activeGrammar[0]?.title || `Mẫu câu chuẩn ${levelSpec.shortLabel}`}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-400">~3'</span>
              </button>

              <button
                onClick={() => onJumpToWriting(activeWords[0]?.hanzi)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#faf8f3] dark:hover:bg-[#25221e] transition text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-slate-400 w-4">3</span>
                  <PenTool className="w-4 h-4 text-sky-500" />
                  <div>
                    <div className="text-sm font-extrabold">Tập viết thứ tự nét chữ Hán</div>
                    <div className="text-[11px] text-slate-400">Luyện viết {activeWords[0]?.hanzi || '你好'} trên ô chữ Mễ</div>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-400">~3'</span>
              </button>

              <button
                onClick={onOpenTutor}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#faf8f3] dark:hover:bg-[#25221e] transition text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-slate-400 w-4">4</span>
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  <div>
                    <div className="text-sm font-extrabold">Nhập vai & Nói với Tiểu Mạn AI</div>
                    <div className="text-[11px] text-slate-400">Song ngữ Việt–Trung · Giọng thật Google HD</div>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-400">~5'</span>
              </button>
            </div>

            {/* Culture / Usage Tip (XieHanzi "Văn hoá" card!) */}
            {activeLesson.cultureTip && (
              <div className="rounded-2xl bg-[#f4efe6] dark:bg-[#24211c] border border-[#e5ddd0] dark:border-[#342f28] p-3.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                <span className="font-extrabold text-[#d61f26]">💡 Văn hoá & Mẹo dùng: </span>
                {activeLesson.cultureTip}
              </div>
            )}

            {/* Big XieHanzi Crimson Red Primary CTA */}
            <button
              onClick={() => isActiveUnlocked && onStartLesson(activeLesson)}
              disabled={!isActiveUnlocked}
              className="btn-duo-primary w-full py-3.5 text-sm sm:text-base font-extrabold tracking-wide disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {!isActiveUnlocked
                ? '🔒 Hoàn thành chặng trước (hoặc bấm Mở khóa hết)'
                : isActiveDone
                ? 'Ôn lại chặng này'
                : 'Bắt đầu'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
