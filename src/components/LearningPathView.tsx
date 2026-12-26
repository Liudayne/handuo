import React from 'react';
import { Check, Lock, Play, Sparkles, Star, Unlock } from 'lucide-react';
import { CURRICULUM_UNITS, ALL_LESSONS } from '../data/curriculum';
import { LessonNode, UserProfile } from '../types';

interface Props {
  profile: UserProfile;
  onStartLesson: (lesson: LessonNode) => void;
  onToggleUnlockAll: () => void;
  onJumpToTones: () => void;
}

export const LearningPathView: React.FC<Props> = ({
  profile,
  onStartLesson,
  onToggleUnlockAll,
  onJumpToTones
}) => {
  const completedCount = Object.keys(profile.completedLessons).length;
  const totalLessons = ALL_LESSONS.length;

  // Determine the first uncompleted lesson index
  const firstPendingIndex = ALL_LESSONS.findIndex((l) => !profile.completedLessons[l.id]);
  const activeLessonId = firstPendingIndex === -1 ? ALL_LESSONS[ALL_LESSONS.length - 1]?.id : ALL_LESSONS[firstPendingIndex]?.id;

  const isLessonUnlocked = (lessonId: string) => {
    if (profile.unlockAllLevels) return true;
    if (profile.completedLessons[lessonId]) return true;
    const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
    if (idx <= 0) return true;
    const prevId = ALL_LESSONS[idx - 1].id;
    return Boolean(profile.completedLessons[prevId]);
  };

  // Zigzag horizontal offset like Duolingo path
  const zigzagOffsets = [0, -56, -78, -32, 42, 74, 28];

  return (
    <div className="max-w-3xl mx-auto pb-24">
      {/* Hero Summary Card */}
      <div className="mb-8 rounded-3xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Lộ trình chuẩn 0 → HSK 6
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Đường đua Hán Ngữ
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Đã hoàn thành <span className="font-bold text-emerald-600 dark:text-emerald-400">{completedCount}/{totalLessons}</span> bài học · Mục tiêu hôm nay:{' '}
              <span className="font-bold text-amber-500">{profile.dailyXP}/{profile.dailyGoal} XP</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onJumpToTones}
              className="btn-duo-secondary px-3.5 py-2 text-xs sm:text-sm flex items-center gap-1.5"
            >
              🎵 Bảng Pinyin & 4 Thanh
            </button>
            <button
              onClick={onToggleUnlockAll}
              className={`btn-duo px-3.5 py-2 text-xs sm:text-sm flex items-center gap-1.5 border-2 border-b-4 ${
                profile.unlockAllLevels
                  ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border-amber-400'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
              title="Bật nếu bạn đã biết cơ bản và muốn nhảy thẳng lên HSK 3–6"
            >
              {profile.unlockAllLevels ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              {profile.unlockAllLevels ? 'Đang mở khóa tất cả' : 'Mở khóa nhảy cóc'}
            </button>
          </div>
        </div>

        {/* Daily XP Bar */}
        <div className="mt-4">
          <div className="h-3.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
              style={{ width: `${Math.min(100, Math.round((profile.dailyXP / Math.max(1, profile.dailyGoal)) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Units & Zigzag Duolingo Path */}
      <div className="space-y-10">
        {CURRICULUM_UNITS.map((unit, uIdx) => {
          const unitDone = unit.lessons.filter((l) => profile.completedLessons[l.id]).length;
          return (
            <section key={unit.id} className="space-y-6">
              {/* Unit Header Banner */}
              <div
                className={`rounded-3xl bg-gradient-to-r ${unit.colorFrom} ${unit.colorTo} text-white p-5 shadow-md`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block text-[11px] font-extrabold tracking-wider uppercase bg-black/20 px-2.5 py-1 rounded-full mb-2">
                      {unit.badge}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold">{unit.title}</h2>
                    <p className="text-sm text-white/90 mt-1 max-w-xl">{unit.description}</p>
                  </div>
                  <div className="shrink-0 bg-black/20 rounded-2xl px-3.5 py-2 text-center">
                    <div className="text-lg font-extrabold leading-none">
                      {unitDone}/{unit.lessons.length}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-white/80 mt-1">Bài xong</div>
                  </div>
                </div>
              </div>

              {/* Winding Lesson Nodes */}
              <div className="flex flex-col items-center gap-6 py-2">
                {unit.lessons.map((lesson, lIdx) => {
                  const done = profile.completedLessons[lesson.id];
                  const unlocked = isLessonUnlocked(lesson.id);
                  const isCurrent = lesson.id === activeLessonId;
                  const shift = zigzagOffsets[(uIdx * 3 + lIdx) % zigzagOffsets.length];

                  return (
                    <div
                      key={lesson.id}
                      style={{ transform: `translateX(${shift}px)` }}
                      className="flex flex-col items-center group relative"
                    >
                      {isCurrent && (
                        <div className="mb-2 px-3 py-1 rounded-xl bg-white dark:bg-slate-800 border-2 border-emerald-400 text-emerald-600 dark:text-emerald-300 text-xs font-extrabold uppercase tracking-wider shadow-md animate-bounce">
                          Bắt đầu ngay!
                        </div>
                      )}

                      <button
                        onClick={() => unlocked && onStartLesson(lesson)}
                        disabled={!unlocked}
                        className={`relative w-20 h-20 rounded-full flex items-center justify-center text-3xl transition-all duration-150 select-none ${
                          done
                            ? 'bg-amber-400 border-b-[6px] border-amber-600 text-amber-950 shadow-lg hover:scale-105 active:translate-y-1 active:border-b-2'
                            : unlocked
                            ? `${unit.accentBg} border-b-[6px] border-black/25 text-white shadow-xl hover:scale-105 active:translate-y-1 active:border-b-2 ring-4 ring-emerald-400/25`
                            : 'bg-slate-200 dark:bg-slate-800 border-b-[6px] border-slate-300 dark:border-slate-700 text-slate-400 cursor-not-allowed opacity-75'
                        }`}
                      >
                        {unlocked ? <span>{lesson.emoji}</span> : <Lock className="w-7 h-7" />}

                        {done && (
                          <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900 flex items-center justify-center text-white shadow">
                            <Check className="w-4 h-4 stroke-[3]" />
                          </span>
                        )}

                        {!done && unlocked && (
                          <span className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white dark:bg-slate-900 border-2 border-emerald-500 flex items-center justify-center text-emerald-600 shadow">
                            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                          </span>
                        )}
                      </button>

                      {/* Stars if completed */}
                      {done && (
                        <div className="flex items-center gap-0.5 mt-1.5">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= done.stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300 dark:text-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                      )}

                      {/* Label */}
                      <div className="mt-1.5 text-center max-w-[200px]">
                        <div className="text-sm font-bold leading-snug text-slate-800 dark:text-slate-100">
                          {lesson.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-hanzi truncate">
                          {lesson.subtitle}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
