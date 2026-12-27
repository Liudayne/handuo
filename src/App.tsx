import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Bot,
  Compass,
  Ear,
  Flame,
  Heart,
  MessageCircle,
  Moon,
  PenTool,
  Sun,
  Swords,
  Volume2,
  VolumeX,
  X,
  Zap
} from 'lucide-react';
import { AppTab, LessonNode } from './types';
import { AVATAR_CHOICES, useAppStore } from './store/useAppStore';
import { LearningPathView } from './components/LearningPathView';
import { LessonPlayerModal } from './components/LessonPlayerModal';
import { FlashcardView } from './components/FlashcardView';
import { StrokeWriterView } from './components/StrokeWriterView';
import { ToneLabView } from './components/ToneLabView';
import { DialogueView } from './components/DialogueView';
import { AITutorView } from './components/AITutorView';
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
  const [activeLesson, setActiveLesson] = useState<LessonNode | null>(null);
  const [writingSeed, setWritingSeed] = useState<string | undefined>(undefined);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);

  useEffect(() => {
    setNameDraft(profile.name);
  }, [profile.name]);

  const navItems: Array<{ id: AppTab; label: string; shortLabel: string; icon: React.ReactNode }> = [
    { id: 'path', label: 'Lộ trình 0→HSK6', shortLabel: 'Học', icon: <Compass className="w-5 h-5" /> },
    { id: 'flashcards', label: 'Flashcard SRS', shortLabel: 'Thẻ', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'writing', label: 'Tập viết nét', shortLabel: 'Viết', icon: <PenTool className="w-5 h-5" /> },
    { id: 'tones', label: 'Pinyin & Thanh', shortLabel: 'Thanh', icon: <Ear className="w-5 h-5" /> },
    { id: 'dialogues', label: 'Hội thoại', shortLabel: 'Mẫu', icon: <MessageCircle className="w-5 h-5" /> },
    { id: 'ai', label: 'AI Nói Chuyện', shortLabel: 'AI', icon: <Bot className="w-5 h-5" /> },
    { id: 'duo', label: 'Học nhóm & PK', shortLabel: 'Nhóm', icon: <Swords className="w-5 h-5" /> }
  ];

  const handlePracticeWriting = (hanzi: string) => {
    setWritingSeed(hanzi);
    setActiveTab('writing');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white dark:bg-slate-900 border-r-2 border-slate-200 dark:border-slate-800 px-4 py-6 z-30">
        {/* Brand */}
        <div className="flex items-center gap-3 px-2 mb-7">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white font-hanzi text-2xl font-black shadow-md">
            汉
          </div>
          <div>
            <div className="text-xl font-black tracking-tight text-emerald-600 dark:text-emerald-400 leading-none">
              HànDuo
            </div>
            <div className="text-[11px] font-bold text-slate-400 mt-0.5">汉双 · 0 → HSK 6</div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1.5 flex-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl font-bold text-sm transition-all border-2 ${
                  active
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                    : 'border-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile Card */}
        <button
          onClick={() => setShowProfileModal(true)}
          className="mt-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border-2 border-slate-200 dark:border-slate-700 hover:border-emerald-400 flex items-center gap-3 text-left transition"
        >
          <div className="text-2xl">{profile.avatar}</div>
          <div className="min-w-0 flex-1">
            <div className="font-extrabold text-sm truncate">{profile.name}</div>
            <div className="text-[11px] text-slate-500">Đổi tên & cài đặt</div>
          </div>
        </button>
      </aside>

      {/* Main Column */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Top Gamified Status Bar */}
        <header className="sticky top-0 z-20 bg-[#faf8f4]/90 dark:bg-[#0f1419]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 py-3">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
            {/* Mobile Brand */}
            <div className="flex lg:hidden items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white font-hanzi text-lg font-black flex items-center justify-center">
                汉
              </div>
              <span className="font-black text-emerald-600 dark:text-emerald-400">HànDuo</span>
            </div>

            {/* Live Stats: Streak, XP, Hearts */}
            <div className="flex items-center gap-2 sm:gap-4">
              <div
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-500 font-extrabold text-xs sm:text-sm"
                title="Chuỗi ngày học liên tiếp"
              >
                <Flame className="w-4 h-4 fill-orange-500" />
                <span>{profile.streak}</span>
              </div>

              <div
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 font-extrabold text-xs sm:text-sm"
                title="Tổng điểm kinh nghiệm XP"
              >
                <Zap className="w-4 h-4 fill-amber-400" />
                <span>{profile.xp}</span>
              </div>

              <button
                onClick={refillHearts}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 font-extrabold text-xs sm:text-sm hover:scale-105 transition"
                title="Bấm để hồi đầy tim miễn phí"
              >
                <Heart className="w-4 h-4 fill-rose-500" />
                <span>{profile.hearts}</span>
              </button>
            </div>

            {/* Right Quick Toggles */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  const rates = [0.55, 0.72, 0.95];
                  const curIdx = rates.findIndex((r) => Math.abs(r - (profile.speechRate || 0.72)) < 0.05);
                  const nextRate = rates[(curIdx + 1) % rates.length];
                  updateSettings({ speechRate: nextRate });
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 text-xs font-extrabold text-slate-700 dark:text-slate-200 transition"
                title="Đổi tốc độ giọng đọc tiếng Trung (Chậm 0.55x / Vừa học 0.72x / Bản xứ 0.95x)"
              >
                {(profile.speechRate || 0.72) <= 0.6 ? '🐢 0.55x' : (profile.speechRate || 0.72) <= 0.8 ? '🗣️ 0.72x' : '⚡ 0.95x'}
              </button>

              <button
                onClick={() => updateSettings({ soundEnabled: !profile.soundEnabled })}
                className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500"
                title="Bật / tắt hiệu ứng âm thanh"
              >
                {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                onClick={() => updateSettings({ darkMode: !profile.darkMode })}
                className="p-2 rounded-xl hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500"
                title="Giao diện Sáng / Tối"
              >
                {profile.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                onClick={() => setShowProfileModal(true)}
                className="lg:hidden px-2 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-base"
                title="Hồ sơ của bạn"
              >
                {profile.avatar}
              </button>
            </div>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 px-4 pt-6">
          {activeTab === 'path' && (
            <LearningPathView
              profile={profile}
              onStartLesson={(lesson) => setActiveLesson(lesson)}
              onToggleUnlockAll={() => updateSettings({ unlockAllLevels: !profile.unlockAllLevels })}
              onJumpToTones={() => setActiveTab('tones')}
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

          {activeTab === 'writing' && (
            <StrokeWriterView
              initialHanzi={writingSeed}
              soundEnabled={profile.soundEnabled}
              onEarnXP={earnXP}
            />
          )}

          {activeTab === 'tones' && (
            <ToneLabView soundEnabled={profile.soundEnabled} onEarnXP={earnXP} />
          )}

          {activeTab === 'dialogues' && (
            <DialogueView soundEnabled={profile.soundEnabled} onEarnXP={earnXP} />
          )}

          {activeTab === 'ai' && (
            <AITutorView userName={profile.name} soundEnabled={profile.soundEnabled} onEarnXP={earnXP} />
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
      </div>

      {/* Mobile Bottom Navigation Bar (PWA Native Feeling) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-slate-200 dark:border-slate-800 px-1 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold transition ${
                active ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50' : 'text-slate-500'
              }`}
            >
              {item.icon}
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Persistent Floating AI Companion Bubble (XieHanzi Mai style) on all non-AI tabs */}
      {activeTab !== 'ai' && !activeLesson && (
        <FloatingTutorBubble
          userName={profile.name}
          soundEnabled={profile.soundEnabled}
          onEarnXP={earnXP}
          onOpenFullTab={() => setActiveTab('ai')}
        />
      )}

      {/* Active Duolingo Lesson Player Modal */}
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

      {/* Profile & Preferences Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border-2 border-slate-200 dark:border-slate-800 max-w-md w-full p-6 space-y-5 shadow-2xl animate-pop">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Hồ sơ & Cài đặt học tập</h3>
              <button onClick={() => setShowProfileModal(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Tên hiển thị khi đấu 2 người</label>
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onBlur={() => nameDraft.trim() && updateSettings({ name: nameDraft.trim() })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 font-bold text-sm"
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
                          ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-500 scale-110'
                          : 'bg-slate-50 dark:bg-slate-800 border-transparent'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-slate-800 text-sm">
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="font-semibold">Hiện Pinyin trong bài tập</span>
                  <input
                    type="checkbox"
                    checked={profile.showPinyin}
                    onChange={(e) => updateSettings({ showPinyin: e.target.checked })}
                    className="w-4 h-4 accent-emerald-500"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="font-semibold">Mở khóa nhảy cóc tất cả cấp HSK 1–6</span>
                  <input
                    type="checkbox"
                    checked={profile.unlockAllLevels}
                    onChange={(e) => updateSettings({ unlockAllLevels: e.target.checked })}
                    className="w-4 h-4 accent-emerald-500"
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
                        className={`py-2 rounded-xl text-xs font-bold border-2 ${
                          Math.abs((profile.speechRate || 0.72) - opt.r) < 0.05
                            ? 'bg-emerald-500 text-white border-emerald-600'
                            : 'bg-slate-50 dark:bg-slate-800 border-transparent'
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
