import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  Heart,
  Layers,
  Moon,
  PenTool,
  Sun,
  Swords,
  Volume2,
  VolumeX,
  X,
  Zap
} from 'lucide-react';
import { AppTab, HSKLevel, LessonNode } from './types';
import { AVATAR_CHOICES, useAppStore } from './store/useAppStore';
import { LearningPathView } from './components/LearningPathView';
import { LessonPlayerModal } from './components/LessonPlayerModal';
import { DictionaryView } from './components/DictionaryView';
import { PracticeHubView, PracticeSubTab } from './components/PracticeHubView';
import { MockExamView } from './components/MockExamView';
import { FlashcardView } from './components/FlashcardView';
import { FloatingTutorBubble } from './components/FloatingTutorBubble';
import { DuoArenaView } from './components/DuoArenaView';

export default function App() {
  const {
    profile,
    earnXP,
    completeLesson,
    loseHeart,
    refillHearts,
    gradeSRS,
    addCustomWord,
    deleteCustomWord,
    recordDuoMatch,
    updateSettings
  } = useAppStore();

  const [initialRoomCode] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '').toUpperCase();
  });

  const [initialSquadCode] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('squad') || '').toUpperCase();
  });

  const [activeTab, setActiveTab] = useState<AppTab>(initialRoomCode || initialSquadCode ? 'duo' : 'path');
  const [practiceSubTab, setPracticeSubTab] = useState<PracticeSubTab>('tones');
  const [writingSeed, setWritingSeed] = useState<string | undefined>(undefined);
  const [grammarLevelSeed, setGrammarLevelSeed] = useState<HSKLevel>(1);
  const [examLevelSeed, setExamLevelSeed] = useState<HSKLevel>(1);
  const [tutorOpenTrigger, setTutorOpenTrigger] = useState(0);

  const [activeLesson, setActiveLesson] = useState<LessonNode | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);

  useEffect(() => {
    setNameDraft(profile.name);
  }, [profile.name]);

  // XieHanzi-inspired clean top navigation (6 intuitive pillars)
  const navItems: Array<{ id: AppTab; label: string; shortLabel: string; icon: React.ReactNode }> = [
    { id: 'path', label: 'Học', shortLabel: 'Học', icon: <Compass className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'dictionary', label: 'Từ điển', shortLabel: 'Từ điển', icon: <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'practice', label: 'Luyện tập', shortLabel: 'Luyện', icon: <PenTool className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'exam', label: 'Thi thử', shortLabel: 'Thi thử', icon: <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'flashcards', label: 'Ôn tập', shortLabel: 'Ôn tập', icon: <Layers className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'duo', label: 'Nhóm & PK', shortLabel: 'Nhóm', icon: <Swords className="w-4 h-4 sm:w-5 sm:h-5" /> }
  ];

  const handlePracticeWriting = (hanzi?: string) => {
    if (hanzi) setWritingSeed(hanzi);
    setPracticeSubTab('writing');
    setActiveTab('practice');
  };

  const handleJumpToTones = () => {
    setPracticeSubTab('tones');
    setActiveTab('practice');
  };

  const handleJumpToGrammar = (lv: HSKLevel) => {
    setGrammarLevelSeed(lv);
    setPracticeSubTab('grammar');
    setActiveTab('practice');
  };

  const handleJumpToExam = (lv: HSKLevel) => {
    setExamLevelSeed(lv);
    setActiveTab('exam');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f3] dark:bg-[#121110] text-[#1f1d1a] dark:text-[#f4f1ea]">
      {/* ==================== XIEHANZI-STYLE CLEAN TOP NAVIGATION BAR ==================== */}
      <header className="sticky top-0 z-30 bg-[#faf8f3]/95 dark:bg-[#121110]/95 backdrop-blur-md border-b border-[#e9e2d6] dark:border-[#2a2723]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Left: Brand + Horizontal Top Menu */}
          <div className="flex items-center gap-6 min-w-0">
            <button
              onClick={() => setActiveTab('path')}
              className="flex items-center gap-2.5 shrink-0 group"
            >
              <div className="w-9 h-9 rounded-xl bg-[#d61f26] text-white font-hanzi text-xl font-black flex items-center justify-center shadow-sm group-hover:scale-105 transition">
                汉
              </div>
              <div className="text-left leading-none">
                <div className="text-lg font-black tracking-tight text-[#1f1d1a] dark:text-white">
                  HànDuo
                </div>
                <div className="text-[10px] font-extrabold text-[#d61f26] tracking-wide mt-0.5">
                  HSK 3.0
                </div>
              </div>
            </button>

            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-bold transition ${
                      active
                        ? 'text-[#d61f26] bg-[#f4efe6] dark:bg-[#24211c] font-extrabold'
                        : 'text-[#3a3630] dark:text-slate-300 hover:bg-[#f4efe6]/70 dark:hover:bg-[#1f1d1a]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Compact Stats + Speed + Dark Mode + Avatar Circle */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <div
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#1c1a18] border border-[#e9e2d6] dark:border-[#2e2a26] text-orange-500 font-extrabold text-xs"
              title="Chuỗi ngày học liên tiếp"
            >
              <Flame className="w-3.5 h-3.5 fill-orange-500" />
              <span>{profile.streak}</span>
            </div>

            <div
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#1c1a18] border border-[#e9e2d6] dark:border-[#2e2a26] text-amber-500 font-extrabold text-xs"
              title="Tổng XP tích lũy"
            >
              <Zap className="w-3.5 h-3.5 fill-amber-400" />
              <span>{profile.xp}</span>
            </div>

            <button
              onClick={refillHearts}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#1c1a18] border border-[#e9e2d6] dark:border-[#2e2a26] text-rose-500 font-extrabold text-xs hover:scale-105 transition"
              title="Bấm để hồi đầy tim miễn phí"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-500" />
              <span>{profile.hearts}</span>
            </button>

            <button
              onClick={() => {
                const rates = [0.55, 0.72, 0.95];
                const curIdx = rates.findIndex((r) => Math.abs(r - (profile.speechRate || 0.72)) < 0.05);
                const nextRate = rates[(curIdx + 1) % rates.length];
                updateSettings({ speechRate: nextRate });
              }}
              className="px-2.5 py-1.5 rounded-full bg-white dark:bg-[#1c1a18] border border-[#e9e2d6] dark:border-[#2e2a26] hover:border-[#d61f26]/50 text-xs font-extrabold text-[#1f1d1a] dark:text-slate-200 transition"
              title="Đổi tốc độ đọc tiếng Trung (Chậm 0.55x / Vừa học 0.72x / Bản xứ 0.95x)"
            >
              {(profile.speechRate || 0.72) <= 0.6 ? '🐢 0.55x' : (profile.speechRate || 0.72) <= 0.8 ? '🗣️ 0.72x' : '⚡ 0.95x'}
            </button>

            <button
              onClick={() => updateSettings({ soundEnabled: !profile.soundEnabled })}
              className="hidden sm:inline-flex p-2 rounded-full hover:bg-[#f4efe6] dark:hover:bg-[#24211c] text-slate-600 dark:text-slate-300"
              title="Bật / tắt âm thanh hiệu ứng"
            >
              {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => updateSettings({ darkMode: !profile.darkMode })}
              className="p-2 rounded-full hover:bg-[#f4efe6] dark:hover:bg-[#24211c] text-slate-600 dark:text-slate-300"
              title="Giao diện Sáng / Tối"
            >
              {profile.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setShowProfileModal(true)}
              className="w-9 h-9 rounded-full bg-[#d61f26] text-white flex items-center justify-center text-lg shadow-sm hover:scale-105 transition"
              title={`Hồ sơ: ${profile.name}`}
            >
              {profile.avatar}
            </button>
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 px-4 pt-6 sm:pt-8">
        {activeTab === 'path' && (
          <LearningPathView
            profile={profile}
            onStartLesson={(lesson) => setActiveLesson(lesson)}
            onToggleUnlockAll={() => updateSettings({ unlockAllLevels: !profile.unlockAllLevels })}
            onJumpToTones={handleJumpToTones}
            onJumpToWriting={handlePracticeWriting}
            onJumpToGrammar={handleJumpToGrammar}
            onJumpToExam={handleJumpToExam}
            onOpenTutor={() => setTutorOpenTrigger((n) => n + 1)}
          />
        )}

        {activeTab === 'dictionary' && (
          <DictionaryView profile={profile} onPracticeWriting={handlePracticeWriting} />
        )}

        {activeTab === 'practice' && (
          <PracticeHubView
            initialSubTab={practiceSubTab}
            initialWritingHanzi={writingSeed}
            initialGrammarLevel={grammarLevelSeed}
            soundEnabled={profile.soundEnabled}
            onEarnXP={earnXP}
          />
        )}

        {activeTab === 'exam' && (
          <MockExamView
            initialLevel={examLevelSeed}
            soundEnabled={profile.soundEnabled}
            onEarnXP={earnXP}
          />
        )}

        {activeTab === 'flashcards' && (
          <FlashcardView
            profile={profile}
            onGradeSRS={gradeSRS}
            onAddCustomWord={addCustomWord}
            onDeleteCustomWord={deleteCustomWord}
            onPracticeWriting={handlePracticeWriting}
          />
        )}

        {activeTab === 'duo' && (
          <DuoArenaView
            profile={profile}
            initialRoomCode={initialRoomCode}
            initialSquadCode={initialSquadCode}
            onRecordMatch={recordDuoMatch}
          />
        )}
      </main>

      {/* ==================== MOBILE BOTTOM NAVIGATION ==================== */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#faf8f3]/95 dark:bg-[#121110]/95 backdrop-blur-md border-t border-[#e9e2d6] dark:border-[#2a2723] px-1 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold transition ${
                active
                  ? 'text-[#d61f26] bg-[#f4efe6] dark:bg-[#24211c]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== STANDALONE FLOATING AI TUTOR BUTTON ==================== */}
      {!activeLesson && (
        <FloatingTutorBubble
          userName={profile.name}
          soundEnabled={profile.soundEnabled}
          onEarnXP={earnXP}
          openTrigger={tutorOpenTrigger}
        />
      )}

      {/* ==================== LESSON PLAYER MODAL ==================== */}
      {activeLesson && (
        <LessonPlayerModal
          lesson={activeLesson}
          profile={profile}
          onClose={() => setActiveLesson(null)}
          onLoseHeart={loseHeart}
          onRefillHearts={refillHearts}
          onComplete={completeLesson}
        />
      )}

      {/* ==================== PROFILE & SETTINGS MODAL ==================== */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="xh-card max-w-md w-full p-6 space-y-5 shadow-2xl animate-pop">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Hồ sơ & Cài đặt học tập</h3>
              <button onClick={() => setShowProfileModal(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Tên hiển thị khi học nhóm & PK</label>
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onBlur={() => nameDraft.trim() && updateSettings({ name: nameDraft.trim() })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#faf8f3] dark:bg-[#141311] border border-[#e5ddd0] dark:border-[#322e29] font-bold text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1.5">Chọn Avatar</label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_CHOICES.map((av) => (
                    <button
                      key={av}
                      onClick={() => updateSettings({ avatar: av })}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center border-2 ${
                        profile.avatar === av
                          ? 'bg-[#f4efe6] dark:bg-[#2a2723] border-[#d61f26] scale-110'
                          : 'bg-[#faf8f3] dark:bg-[#141311] border-transparent'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 space-y-2 border-t border-[#efe9de] dark:border-[#2e2a26] text-sm">
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="font-semibold">Hiện Pinyin trong bài tập</span>
                  <input
                    type="checkbox"
                    checked={profile.showPinyin}
                    onChange={(e) => updateSettings({ showPinyin: e.target.checked })}
                    className="w-4 h-4 accent-[#d61f26]"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="font-semibold">Mở khóa tất cả chặng HSK 3.0</span>
                  <input
                    type="checkbox"
                    checked={profile.unlockAllLevels}
                    onChange={(e) => updateSettings({ unlockAllLevels: e.target.checked })}
                    className="w-4 h-4 accent-[#d61f26]"
                  />
                </label>

                <div className="pt-2">
                  <div className="text-xs font-bold text-slate-500 mb-1.5">Tốc độ giọng đọc tiếng Trung mặc định</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { r: 0.55, label: '🐢 Rất chậm' },
                      { r: 0.72, label: '🗣️ Vừa học' },
                      { r: 0.95, label: '⚡ Bản xứ' }
                    ].map((opt) => (
                      <button
                        key={opt.r}
                        type="button"
                        onClick={() => updateSettings({ speechRate: opt.r })}
                        className={`py-2 rounded-xl text-xs font-bold border ${
                          Math.abs((profile.speechRate || 0.72) - opt.r) < 0.05
                            ? 'bg-[#d61f26] text-white border-transparent'
                            : 'bg-[#faf8f3] dark:bg-[#141311] border-[#e5ddd0] dark:border-[#322e29]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                if (nameDraft.trim()) updateSettings({ name: nameDraft.trim() });
                setShowProfileModal(false);
              }}
              className="btn-duo-primary w-full py-3"
            >
              Lưu & Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
