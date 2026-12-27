import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Ear,
  Flame,
  GraduationCap,
  Lock,
  MessageSquare,
  PenTool,
  Play,
  Smartphone,
  Sparkles,
  Swords,
  Unlock,
  Volume2,
  X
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
  onJumpToDuo: () => void;
  onOpenTutor: () => void;
  showInstallBanner?: boolean;
  canNativeInstall?: boolean;
  onOpenInstallGuide?: () => void;
  onDismissInstallBanner?: () => void;
}

export const LearningPathView: React.FC<Props> = ({
  profile,
  onStartLesson,
  onToggleUnlockAll,
  onJumpToTones,
  onJumpToWriting,
  onJumpToGrammar,
  onJumpToExam,
  onJumpToDuo,
  onOpenTutor,
  showInstallBanner = false,
  canNativeInstall = false,
  onOpenInstallGuide,
  onDismissInstallBanner
}) => {
  const [selectedLevel, setSelectedLevel] = useState<HSKLevel>(1);

  const levelSpec = useMemo(
    () => HSK30_LEVEL_SPECS.find((s) => s.level === selectedLevel) || HSK30_LEVEL_SPECS[0],
    [selectedLevel]
  );

  const levelUnits = useMemo(
    () => CURRICULUM_UNITS.filter((u) => u.level === selectedLevel),
    [selectedLevel]
  );

  const levelLessons = useMemo(() => levelUnits.flatMap((u) => u.lessons), [levelUnits]);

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
    if (levelLessons[0]?.id === lessonId) return true;
    const idx = levelLessons.findIndex((l) => l.id === lessonId);
    if (idx <= 0) return true;
    return Boolean(profile.completedLessons[levelLessons[idx - 1].id]);
  };

  const levelCompletedCount = levelLessons.filter((l) => profile.completedLessons[l.id]).length;
  const levelProgressPct = Math.round((levelCompletedCount / Math.max(1, levelLessons.length)) * 100);
  const dailyPct = Math.min(100, Math.round((profile.dailyXP / Math.max(1, profile.dailyGoal)) * 100));

  const activeIndex = Math.max(1, levelLessons.findIndex((l) => l.id === activeLesson.id) + 1);
  const activeWords = activeLesson.wordIds.map((id) => VOCAB_BY_ID[id]).filter(Boolean);
  const activeGrammar = (activeLesson.grammarIds || [])
    .map((gid) => HSK30_GRAMMAR.find((g) => g.id === gid))
    .filter(Boolean);
  const isActiveUnlocked = isLessonUnlocked(activeLesson.id);
  const isActiveDone = Boolean(profile.completedLessons[activeLesson.id]);

  return (
    <div className="max-w-6xl mx-auto pb-24 space-y-6">
      {/* ==================== TOP BENTO HERO: HÀNDUO HSK 3.0 COMMAND DECK ==================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Main Jade Gradient Mastery Banner */}
        <div className="lg:col-span-8 min-w-0 max-w-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#0d5c57] via-[#0f766e] to-[#0d9488] text-white p-4 sm:p-6 shadow-lg shadow-teal-900/15 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
            <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
              <button
                onClick={onOpenTutor}
                className="relative group shrink-0 focus:outline-none pb-2"
                title="Hỏi linh vật Tiểu Mạn AI hôm nay nên học gì"
              >
                <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-white/75 shadow-lg group-hover:scale-105 group-hover:rotate-[-2deg] transition bg-white">
                  <img
                    src="/mascot-ui.jpg"
                    alt="Linh vật HànDuo"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full bg-amber-300 text-amber-950 text-[9px] font-black shadow">
                  Học gì ta? 🤔
                </span>
              </button>

              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-[10px] sm:text-[11px] font-extrabold tracking-wide uppercase">
                  <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">Lộ trình HSK 3.0 · {levelSpec.stageBadge}</span>
                </div>
                <h1 className="text-xl sm:text-3xl font-black tracking-tight mt-1.5">
                  {levelSpec.title}
                </h1>
                <p className="text-xs sm:text-sm text-teal-50/90 mt-1 max-w-xl">
                  {levelSpec.subtitle}
                </p>
              </div>
            </div>

            <button
              onClick={onToggleUnlockAll}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold flex items-center gap-1.5 backdrop-blur-sm transition shrink-0"
              title="Bật để học nhảy cóc bất kỳ bài nào"
            >
              {profile.unlockAllLevels ? <Unlock className="w-3.5 h-3.5 text-amber-300" /> : <Lock className="w-3.5 h-3.5" />}
              {profile.unlockAllLevels ? 'Đã mở tự do' : 'Mở khóa tất cả'}
            </button>
          </div>

          {/* 7-Level Segmented Bar (Bậc 1 -> Bậc 7–9) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {HSK30_LEVEL_SPECS.map((sp) => {
              const active = sp.level === selectedLevel;
              return (
                <button
                  key={sp.level}
                  onClick={() => {
                    setSelectedLevel(sp.level);
                    const first = CURRICULUM_UNITS.filter((u) => u.level === sp.level).flatMap((u) => u.lessons)[0];
                    if (first) setSelectedLessonId(first.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition ${
                    active
                      ? 'bg-white text-[#0f766e] shadow-sm'
                      : 'bg-black/15 text-white/90 hover:bg-white/20'
                  }`}
                >
                  {sp.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Official HSK 3.0 Metrics + Progress Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span className="px-2.5 py-1 rounded-lg bg-black/15">📚 {levelSpec.wordsTotal}</span>
              <span className="px-2.5 py-1 rounded-lg bg-black/15">👀 {levelSpec.readChars}</span>
              <span className="px-2.5 py-1 rounded-lg bg-black/15">✍️ {levelSpec.writeChars}</span>
              <span className="px-2.5 py-1 rounded-lg bg-black/15">📐 {levelSpec.grammarTotal}</span>
            </div>

            <div className="text-xs font-extrabold">
              Tiến độ {levelSpec.shortLabel}: {levelCompletedCount}/{levelLessons.length} bài ({levelProgressPct}%)
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-black/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-300 transition-all duration-500"
              style={{ width: `${Math.max(levelProgressPct, levelCompletedCount > 0 ? 8 : 0)}%` }}
            />
          </div>
        </div>

        {/* Right Side Bento Card: Daily Study Pulse + Multiplayer PK Shortcut (HànDuo Exclusive!) */}
        <div className="lg:col-span-4 hd-card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Mục tiêu hôm nay
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-black text-amber-600 dark:text-amber-400">
                <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                {profile.streak} ngày
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-black text-[#132220] dark:text-white">
                {profile.dailyXP} <span className="text-sm font-bold text-slate-400">/ {profile.dailyGoal} XP</span>
              </div>
              <span className="text-xs font-extrabold text-[#0f766e] dark:text-teal-300">{dailyPct}%</span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-[#e5efec] dark:bg-[#1e2d2c] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0f766e] to-emerald-400 transition-all duration-500"
                style={{ width: `${dailyPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#e5efec] dark:border-[#1f2f2e]">
            <button
              onClick={onJumpToDuo}
              className="p-3 rounded-2xl bg-[#eef7f5] dark:bg-[#162625] hover:bg-[#dff0ec] dark:hover:bg-[#1d3331] text-left transition"
            >
              <Swords className="w-4 h-4 text-[#0f766e] dark:text-teal-300 mb-1" />
              <div className="text-xs font-extrabold">Đấu trường PK</div>
              <div className="text-[10px] text-slate-500">Học nhóm 3–20 bạn</div>
            </button>

            <button
              onClick={() => onJumpToExam(selectedLevel)}
              className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100/80 dark:hover:bg-amber-950/50 text-left transition"
            >
              <GraduationCap className="w-4 h-4 text-amber-600 dark:text-amber-400 mb-1" />
              <div className="text-xs font-extrabold">Kiểm tra {levelSpec.shortLabel}</div>
              <div className="text-[10px] text-slate-500">Đạt từ 80%</div>
            </button>
          </div>
        </div>
      </section>

      {/* ==================== MINI APP (ADD TO HOME SCREEN) SLIM BANNER ==================== */}
      {showInstallBanner && onOpenInstallGuide && (
        <section className="hd-card px-4 py-3 flex items-center justify-between gap-3 bg-gradient-to-r from-[#eef7f5] via-white to-amber-50/70 dark:from-[#132221] dark:via-[#131d1d] dark:to-[#1d1c14] border-[#c8e1db] dark:border-[#243937]">
          <button
            type="button"
            onClick={onOpenInstallGuide}
            className="flex items-center gap-3 min-w-0 flex-1 text-left"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-[#0f766e] shadow-sm bg-white shrink-0">
              <img src="/mascot-ui.jpg" alt="HànDuo Mini App" className="w-full h-full object-cover object-top" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-black text-[#132220] dark:text-white flex items-center gap-1.5 truncate">
                <Smartphone className="w-3.5 h-3.5 text-[#0f766e] dark:text-teal-300 shrink-0" />
                <span className="truncate">Thêm HànDuo ra Màn hình chính</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Mở 1 chạm toàn màn hình như Mini App trên iPhone & Android
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenInstallGuide}
              className="btn-duo-primary px-3 py-1.5 text-[11px] sm:text-xs whitespace-nowrap"
            >
              {canNativeInstall ? '📲 Cài ngay' : '📲 Cách cài'}
            </button>
            {onDismissInstallBanner && (
              <button
                type="button"
                onClick={onDismissInstallBanner}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
                title="Ẩn gợi ý này"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* ==================== QUICK PRONUNCIATION STRIP (Bậc 1 Only — Original 3-Card Row) ==================== */}
      {selectedLevel === 1 && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              emoji: '🎵',
              title: '4 Thanh điệu chuẩn',
              sub: 'mā · má · mǎ · mà — bấm nghe 0ms',
              badge: 'Nền tảng'
            },
            {
              emoji: '🔤',
              title: 'Bảng Pinyin đầy đủ',
              sub: '21 thanh mẫu & 36 vận mẫu',
              badge: 'Dễ nhớ'
            },
            {
              emoji: '⚡',
              title: 'Biến điệu thực chiến',
              sub: 'Quy tắc đổi dấu 一, 不 và 3+3',
              badge: 'Sống còn'
            }
          ].map((card, i) => (
            <button
              key={i}
              onClick={onJumpToTones}
              className="hd-card p-4 flex items-center gap-3.5 text-left hover:border-[#0f766e]/60 hover:-translate-y-0.5 transition group"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#eaf4f2] dark:bg-[#172827] flex items-center justify-center text-xl shrink-0">
                {card.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold truncate">{card.title}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-50 dark:bg-teal-950 text-[#0f766e] dark:text-teal-300 shrink-0">
                    {card.badge}
                  </span>
                </div>
                <div className="text-xs text-slate-500 truncate mt-0.5">{card.sub}</div>
              </div>
              <Ear className="w-4 h-4 text-slate-300 group-hover:text-[#0f766e] shrink-0" />
            </button>
          ))}
        </section>
      )}

      {/* ==================== MAIN WORKSPACE: MODULE CARD DECK (LEFT) + LIVE STUDY PREVIEW (RIGHT) ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Visual Module Cards organized by Chapter */}
        <div className="lg:col-span-7 space-y-6">
          {levelUnits.map((unit) => (
            <section key={unit.id} className="space-y-3">
              <div className="flex items-baseline justify-between gap-2 px-1">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f766e] dark:text-teal-400">
                    {unit.badge}
                  </span>
                  <h2 className="text-lg font-black text-[#132220] dark:text-white">{unit.title}</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {unit.lessons.map((lesson) => {
                  const num = levelLessons.findIndex((l) => l.id === lesson.id) + 1;
                  const done = Boolean(profile.completedLessons[lesson.id]);
                  const unlocked = isLessonUnlocked(lesson.id);
                  const isSelected = activeLesson.id === lesson.id;
                  const previewWords = lesson.wordIds
                    .slice(0, 3)
                    .map((id) => VOCAB_BY_ID[id]?.hanzi)
                    .filter(Boolean);

                  return (
                    <button
                      key={lesson.id}
                      onClick={() => setSelectedLessonId(lesson.id)}
                      className={`text-left p-4 rounded-3xl border-2 transition-all flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'bg-white dark:bg-[#142221] border-[#0f766e] shadow-md shadow-teal-900/10'
                          : unlocked
                          ? 'bg-white dark:bg-[#131d1d] border-[#dce8e4] dark:border-[#223231] hover:border-[#0f766e]/45'
                          : 'bg-[#f0f5f4] dark:bg-[#101818] border-transparent opacity-70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-10 h-10 rounded-2xl bg-[#eaf4f2] dark:bg-[#192b29] flex items-center justify-center text-xl">
                          {lesson.emoji}
                        </div>

                        {done ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-extrabold">
                            <Check className="w-3 h-3 stroke-[3]" /> Đã xong
                          </span>
                        ) : unlocked ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-[#0f766e] dark:text-teal-300 text-[10px] font-extrabold">
                            <Play className="w-2.5 h-2.5 fill-current" /> Bài {String(num).padStart(2, '0')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-500 text-[10px] font-bold">
                            <Lock className="w-2.5 h-2.5" /> Khóa
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="font-extrabold text-sm sm:text-[15px] text-[#132220] dark:text-white leading-snug">
                          {lesson.title}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{lesson.context || lesson.subtitle}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#ebf2f0] dark:border-[#1f2e2d]">
                        {previewWords.map((hz, i) => (
                          <span
                            key={i}
                            className="font-hanzi text-xs font-bold px-2 py-0.5 rounded-lg bg-[#f2f7f6] dark:bg-[#1a2827] text-[#132220] dark:text-slate-200"
                          >
                            {hz}
                          </span>
                        ))}
                        {lesson.wordIds.length > 3 && (
                          <span className="text-[10px] font-bold text-slate-400">
                            +{lesson.wordIds.length - 3} từ
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Right Sticky Column: Interactive Lesson Deck Preview (100% Original HànDuo Design) */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 hd-card overflow-hidden">
          {/* Jade Top Accent Header */}
          <div className="bg-gradient-to-r from-[#eef7f5] to-[#f4f8f7] dark:from-[#152423] dark:to-[#131d1d] px-5 py-4 border-b border-[#dce8e4] dark:border-[#223231]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0f766e] dark:text-teal-300">
                Bảng học nhanh · Bài {String(activeIndex).padStart(2, '0')}
              </span>
              <span className="text-[11px] font-bold text-slate-400">
                ~{activeLesson.estimatedMins || 10} phút
              </span>
            </div>
            <h2 className="text-xl font-black text-[#132220] dark:text-white mt-1 leading-tight">
              {activeLesson.title}
            </h2>
          </div>

          <div className="p-5 space-y-5">
            {/* Key Sentence Card */}
            {activeLesson.sampleCn && (
              <button
                onClick={() => speakChinese(activeLesson.sampleCn!)}
                className="w-full text-left p-4 rounded-2xl bg-[#f4f8f7] dark:bg-[#0f1818] border border-[#dce8e4] dark:border-[#223231] hover:border-[#0f766e] transition flex items-center justify-between gap-3 group"
                title="Bấm để nghe phát âm câu mẫu"
              >
                <div>
                  <div className="text-[11px] font-bold text-[#0f766e] dark:text-teal-400 uppercase tracking-wider mb-1">
                    Câu khóa của bài
                  </div>
                  <div className="font-hanzi text-xl font-black text-[#132220] dark:text-white">
                    {activeLesson.sampleCn}
                  </div>
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">{activeLesson.samplePinyin}</div>
                </div>
                <span className="w-10 h-10 rounded-xl bg-[#0f766e] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                  <Volume2 className="w-4 h-4" />
                </span>
              </button>
            )}

            {/* Clickable 0ms Preview Word Chips (Unique to HànDuo!) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500">
                  Nghe nhanh từ mới ({activeWords.length} từ)
                </span>
                <span className="text-[10px] font-bold text-[#0f766e] dark:text-teal-400">Chạm từng thẻ để nghe</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeWords.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => speakChinese(w.hanzi)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#f4f8f7] dark:bg-[#192625] hover:bg-[#e1f1ee] dark:hover:bg-[#203432] border border-[#dce8e4] dark:border-[#263837] transition flex items-baseline gap-1.5"
                    title={`${w.pinyin} — ${w.meaning}`}
                  >
                    <span className="font-hanzi text-sm font-black text-[#132220] dark:text-white">{w.hanzi}</span>
                    <span className="text-[11px] text-slate-500">{w.meaning}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Outcomes */}
            {activeLesson.outcomes && activeLesson.outcomes.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold text-slate-500">Trọng tâm đạt được</div>
                <div className="space-y-1.5">
                  {activeLesson.outcomes.map((o, i) => (
                    <div key={i} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-[#0f766e] shrink-0 mt-0.5" />
                      <span>{o}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2x2 Action Tile Grid (Distinct from numbered list!) */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => isActiveUnlocked && onStartLesson(activeLesson)}
                disabled={!isActiveUnlocked}
                className="p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#172423] hover:bg-[#e4f2ef] border border-[#dce8e4] dark:border-[#243635] text-left transition disabled:opacity-45"
              >
                <BookOpen className="w-4 h-4 text-[#0f766e] mb-1" />
                <div className="text-xs font-extrabold">Học từ & Quiz</div>
                <div className="text-[10px] text-slate-500">{activeWords.length} từ tương tác</div>
              </button>

              <button
                onClick={() => onJumpToGrammar(selectedLevel)}
                className="p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#172423] hover:bg-[#e4f2ef] border border-[#dce8e4] dark:border-[#243635] text-left transition"
              >
                <Sparkles className="w-4 h-4 text-amber-500 mb-1" />
                <div className="text-xs font-extrabold">Ngữ pháp bài</div>
                <div className="text-[10px] text-slate-500 truncate">
                  {activeGrammar[0]?.title || `Mẫu câu ${levelSpec.shortLabel}`}
                </div>
              </button>

              <button
                onClick={() => onJumpToWriting(activeWords[0]?.hanzi)}
                className="p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#172423] hover:bg-[#e4f2ef] border border-[#dce8e4] dark:border-[#243635] text-left transition"
              >
                <PenTool className="w-4 h-4 text-sky-600 mb-1" />
                <div className="text-xs font-extrabold">Tập viết nét</div>
                <div className="text-[10px] text-slate-500">Chữ {activeWords[0]?.hanzi || '你好'}</div>
              </button>

              <button
                onClick={onOpenTutor}
                className="p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#172423] hover:bg-[#e4f2ef] border border-[#dce8e4] dark:border-[#243635] text-left transition"
              >
                <MessageSquare className="w-4 h-4 text-emerald-600 mb-1" />
                <div className="text-xs font-extrabold">Nói cùng AI</div>
                <div className="text-[10px] text-slate-500">Tiểu Mạn song ngữ</div>
              </button>
            </div>

            {activeLesson.cultureTip && (
              <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 p-3.5 text-xs text-amber-950 dark:text-amber-100 leading-relaxed">
                <span className="font-extrabold">✨ Mẹo bản xứ: </span>
                {activeLesson.cultureTip}
              </div>
            )}

            {/* Primary Imperial Jade CTA */}
            <button
              onClick={() => isActiveUnlocked && onStartLesson(activeLesson)}
              disabled={!isActiveUnlocked}
              className="btn-duo-primary w-full py-3.5 text-sm sm:text-base flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>
                {!isActiveUnlocked
                  ? '🔒 Hoàn thành bài trước hoặc bật Mở khóa'
                  : isActiveDone
                  ? 'Luyện lại bài này'
                  : 'Vào bài học ngay'}
              </span>
              {isActiveUnlocked && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
