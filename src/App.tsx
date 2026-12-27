import React, { lazy, Suspense, useEffect, useState } from 'react';
import {
  BookOpen,
  Cloud,
  Compass,
  Flame,
  GraduationCap,
  Heart,
  Layers,
  LogIn,
  Moon,
  PenTool,
  Smartphone,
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
import { FloatingTutorBubble } from './components/FloatingTutorBubble';
import type { PracticeSubTab } from './components/PracticeHubView';
import type { BeforeInstallPromptEvent } from './components/InstallAppModal';

// Code-split secondary tabs & modals so initial mobile load is 5x lighter & instant!
const LessonPlayerModal = lazy(() =>
  import('./components/LessonPlayerModal').then((m) => ({ default: m.LessonPlayerModal }))
);
const DictionaryView = lazy(() =>
  import('./components/DictionaryView').then((m) => ({ default: m.DictionaryView }))
);
const PracticeHubView = lazy(() =>
  import('./components/PracticeHubView').then((m) => ({ default: m.PracticeHubView }))
);
const MockExamView = lazy(() =>
  import('./components/MockExamView').then((m) => ({ default: m.MockExamView }))
);
const FlashcardView = lazy(() =>
  import('./components/FlashcardView').then((m) => ({ default: m.FlashcardView }))
);
const DuoArenaView = lazy(() =>
  import('./components/DuoArenaView').then((m) => ({ default: m.DuoArenaView }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const InstallAppModal = lazy(() =>
  import('./components/InstallAppModal').then((m) => ({ default: m.InstallAppModal }))
);

const TabLoadingFallback = () => (
  <div className="max-w-3xl mx-auto py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
    <div className="w-8 h-8 rounded-full border-3 border-[#0f766e]/25 border-t-[#0f766e] animate-spin" />
    <span className="text-xs font-bold">Đang mở…</span>
  </div>
);

export default function App() {
  const {
    profile,
    firebaseConfigured,
    firebaseAuth,
    authUser,
    authChecked,
    cloudSyncStatus,
    manualCloudSync,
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

  const [guestTrial, setGuestTrial] = useState<boolean>(() => {
    try {
      return localStorage.getItem('handuo_guest_trial') === '1';
    } catch {
      return false;
    }
  });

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
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    );
  });
  const [installBannerDismissed, setInstallBannerDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('handuo_hide_install_banner') === '1';
    } catch {
      return false;
    }
  });
  const [nameDraft, setNameDraft] = useState(profile.name);

  useEffect(() => {
    setNameDraft(profile.name);
  }, [profile.name]);

  // Listen for native PWA install prompt (Android Chrome / Desktop) & standalone status
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsStandalone(true);
      setDeferredInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  // First-visit welcome prompt: let new learners sign in OR choose "Học với tư cách khách (Trial)" once
  useEffect(() => {
    if (!authChecked) return;
    if (!authUser && !guestTrial && !initialRoomCode && !initialSquadCode) {
      setShowAuthModal(true);
    }
  }, [authChecked, authUser, guestTrial, initialRoomCode, initialSquadCode]);

  const handleContinueAsGuest = () => {
    try {
      localStorage.setItem('handuo_guest_trial', '1');
    } catch {
      // ignore
    }
    setGuestTrial(true);
    setShowAuthModal(false);
  };

  // HànDuo original navigation pillars (Floating Pill Dock)
  const navItems: Array<{ id: AppTab; label: string; shortLabel: string; icon: React.ReactNode }> = [
    { id: 'path', label: 'Lộ trình', shortLabel: 'Lộ trình', icon: <Compass className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'dictionary', label: 'Kho từ', shortLabel: 'Kho từ', icon: <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'practice', label: 'Kỹ năng', shortLabel: 'Kỹ năng', icon: <PenTool className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'exam', label: 'Đánh giá', shortLabel: 'Đánh giá', icon: <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'flashcards', label: 'Thẻ nhớ', shortLabel: 'Thẻ nhớ', icon: <Layers className="w-4 h-4 sm:w-5 sm:h-5" /> },
    { id: 'duo', label: 'Đấu trường', shortLabel: 'Đấu PK', icon: <Swords className="w-4 h-4 sm:w-5 sm:h-5" /> }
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
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#f4f8f7] dark:bg-[#0c1212] text-[#132220] dark:text-[#ecf3f1]">
      {/* ==================== HÀNDUO SIGNATURE TOP BAR WITH FLOATING PILL DOCK ==================== */}
      <header className="sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-[#f4f8f7]/95 dark:bg-[#0c1212]/95 backdrop-blur-md border-b border-[#dce8e4] dark:border-[#1d2c2b]">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2 min-w-0">
          {/* Left: Jade Porcelain Emblem */}
          <button
            onClick={() => setActiveTab('path')}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 min-w-0 group"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl overflow-hidden border-2 border-[#0f766e] shadow-md shadow-teal-900/15 group-hover:rotate-[-4deg] transition shrink-0 bg-white">
              <img src="/mascot-ui.jpg" alt="HànDuo Mascot" className="w-full h-full object-cover object-top" />
            </div>
            <div className="text-left leading-none">
              <div className="text-base sm:text-lg font-black tracking-tight text-[#132220] dark:text-white flex items-center gap-1 sm:gap-1.5">
                <span>HànDuo</span>
                <span className="text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-teal-100 dark:bg-teal-950 text-[#0f766e] dark:text-teal-300">
                  3.0
                </span>
              </div>
              <div className="hidden sm:block text-[10px] font-semibold text-slate-400 mt-0.5">汉双 · Học cùng nhau</div>
            </div>
          </button>

          {/* Center: Floating Pill Navigation Dock (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 bg-white dark:bg-[#131d1d] border border-[#dce8e4] dark:border-[#223231] rounded-full p-1 shadow-sm">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#0f766e] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-[#eaf3f1] dark:hover:bg-[#1b2928]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Compact Stats + Speed + Dark Mode + Single Login/Account Button */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div
              className="flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full bg-white dark:bg-[#131d1d] border border-[#dce8e4] dark:border-[#223231] text-amber-600 dark:text-amber-400 font-extrabold text-[11px] sm:text-xs whitespace-nowrap"
              title="Chuỗi ngày học liên tiếp"
            >
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
              <span>{profile.streak}</span>
            </div>

            <div
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#131d1d] border border-[#dce8e4] dark:border-[#223231] text-teal-700 dark:text-teal-300 font-extrabold text-xs whitespace-nowrap"
              title="Tổng XP tích lũy"
            >
              <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-500 shrink-0" />
              <span>{profile.xp}</span>
            </div>

            <button
              onClick={refillHearts}
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#131d1d] border border-[#dce8e4] dark:border-[#223231] text-rose-500 font-extrabold text-xs hover:scale-105 transition whitespace-nowrap"
              title="Bấm để hồi đầy tim miễn phí"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-500 shrink-0" />
              <span>{profile.hearts}</span>
            </button>

            <button
              onClick={() => {
                const rates = [0.55, 0.72, 0.95];
                const curIdx = rates.findIndex((r) => Math.abs(r - (profile.speechRate || 0.72)) < 0.05);
                const nextRate = rates[(curIdx + 1) % rates.length];
                updateSettings({ speechRate: nextRate });
              }}
              className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full bg-white dark:bg-[#131d1d] border border-[#dce8e4] dark:border-[#223231] hover:border-[#0f766e]/50 text-[11px] sm:text-xs font-extrabold text-[#132220] dark:text-slate-200 transition whitespace-nowrap"
              title="Đổi tốc độ đọc tiếng Trung (Chậm 0.55x / Vừa học 0.72x / Bản xứ 0.95x)"
            >
              {(profile.speechRate || 0.72) <= 0.6 ? '🐢 0.55x' : (profile.speechRate || 0.72) <= 0.8 ? '🗣️ 0.72x' : '⚡ 0.95x'}
            </button>

            <button
              onClick={() => updateSettings({ soundEnabled: !profile.soundEnabled })}
              className="hidden sm:inline-flex p-2 rounded-full hover:bg-[#e5f1ee] dark:hover:bg-[#1a2928] text-slate-600 dark:text-slate-300"
              title="Bật / tắt âm thanh hiệu ứng"
            >
              {profile.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => updateSettings({ darkMode: !profile.darkMode })}
              className="p-1.5 sm:p-2 rounded-full hover:bg-[#e5f1ee] dark:hover:bg-[#1a2928] text-slate-600 dark:text-slate-300 shrink-0"
              title="Giao diện Sáng / Tối"
            >
              {profile.darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {!authUser ? (
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#0f766e] hover:bg-[#115e59] text-white text-[11px] sm:text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 shadow-sm transition whitespace-nowrap shrink-0"
                title={guestTrial ? 'Đang học thử (Khách) · Bấm để Đăng nhập lưu đám mây' : 'Đăng nhập hoặc học với tư cách khách'}
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>Đăng nhập</span>
              </button>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-[#0f766e] to-[#115e59] text-white flex items-center justify-center text-sm sm:text-base font-black shadow-sm hover:scale-105 transition overflow-hidden border-2 border-[#0f766e] shrink-0"
                title={`Tài khoản: ${authUser.displayName || authUser.email}`}
              >
                {authUser.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={authUser.displayName || 'Avatar'}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span>{(authUser.displayName || authUser.email || 'H')[0].toUpperCase()}</span>
                )}
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white dark:border-[#0c1212]" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 px-3 sm:px-4 pt-5 sm:pt-7 min-w-0">
        {activeTab === 'path' && (
          <LearningPathView
            profile={profile}
            onStartLesson={(lesson) => setActiveLesson(lesson)}
            onToggleUnlockAll={() => updateSettings({ unlockAllLevels: !profile.unlockAllLevels })}
            onJumpToTones={handleJumpToTones}
            onJumpToWriting={handlePracticeWriting}
            onJumpToGrammar={handleJumpToGrammar}
            onJumpToExam={handleJumpToExam}
            onJumpToDuo={() => setActiveTab('duo')}
            onOpenTutor={() => setTutorOpenTrigger((n) => n + 1)}
            showInstallBanner={!isStandalone && !installBannerDismissed}
            canNativeInstall={Boolean(deferredInstallPrompt)}
            onOpenInstallGuide={() => setShowInstallModal(true)}
            onDismissInstallBanner={() => {
              setInstallBannerDismissed(true);
              try {
                localStorage.setItem('handuo_hide_install_banner', '1');
              } catch {
                // ignore
              }
            }}
          />
        )}

        <Suspense fallback={<TabLoadingFallback />}>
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
        </Suspense>
      </main>

      {/* ==================== MOBILE BOTTOM NAVIGATION ==================== */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0f1717]/95 backdrop-blur-md border-t border-[#dce8e4] dark:border-[#1f2f2e] px-1 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] flex items-center justify-around">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[10px] font-bold transition ${
                active
                  ? 'text-[#0f766e] dark:text-teal-300 bg-[#e8f4f1] dark:bg-[#172726]'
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
        <Suspense fallback={null}>
          <LessonPlayerModal
            lesson={activeLesson}
            profile={profile}
            onClose={() => setActiveLesson(null)}
            onLoseHeart={loseHeart}
            onRefillHearts={refillHearts}
            onComplete={completeLesson}
          />
        </Suspense>
      )}

      {/* ==================== FIREBASE GOOGLE / EMAIL AUTH & GUEST TRIAL MODAL ==================== */}
      {showAuthModal && (
        <Suspense fallback={null}>
          <AuthModal
            open={showAuthModal}
            onClose={() => {
              if (!authUser) handleContinueAsGuest();
              else setShowAuthModal(false);
            }}
            onContinueAsGuest={handleContinueAsGuest}
            onOpenSettings={() => {
              setShowAuthModal(false);
              setShowProfileModal(true);
            }}
            onOpenInstallGuide={() => {
              setShowAuthModal(false);
              setShowInstallModal(true);
            }}
            isStandalone={isStandalone}
            isGuestTrial={!authUser && guestTrial}
            firebaseConfigured={firebaseConfigured}
            auth={firebaseAuth}
            authUser={authUser}
            cloudSyncStatus={cloudSyncStatus}
            onManualSync={manualCloudSync}
          />
        </Suspense>
      )}

      {/* ==================== INSTALL MINI APP (ADD TO HOME SCREEN) MODAL ==================== */}
      {showInstallModal && (
        <Suspense fallback={null}>
          <InstallAppModal
            open={showInstallModal}
            onClose={() => setShowInstallModal(false)}
            isStandalone={isStandalone}
            deferredPrompt={deferredInstallPrompt}
            onClearPrompt={() => setDeferredInstallPrompt(null)}
          />
        </Suspense>
      )}

      {/* ==================== PROFILE & SETTINGS MODAL ==================== */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="hd-card max-w-md w-full p-6 space-y-5 shadow-2xl animate-pop">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Hồ sơ & Cài đặt học tập</h3>
              <button onClick={() => setShowProfileModal(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cloud Account Shortcut inside Profile Modal */}
            <button
              onClick={() => {
                setShowProfileModal(false);
                setShowAuthModal(true);
              }}
              className="w-full p-3.5 rounded-2xl bg-[#eef7f5] dark:bg-[#162625] border border-[#cce2dc] dark:border-[#243b39] flex items-center justify-between gap-3 text-left hover:border-[#0f766e] transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Cloud className="w-5 h-5 text-[#0f766e] shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#132220] dark:text-white truncate">
                    {authUser
                      ? `Đã kết nối: ${authUser.email}`
                      : 'Đăng nhập Google / Tạo tài khoản'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {authUser
                      ? 'Tiến độ tự đồng bộ giữa iPhone & máy tính'
                      : 'Lưu Streak, XP & HSK 3.0 vĩnh viễn trên đám mây'}
                  </div>
                </div>
              </div>
              <span className="text-xs font-extrabold text-[#0f766e] shrink-0">
                {authUser ? 'Quản lý →' : 'Mở →'}
              </span>
            </button>

            {/* Mini App Install Shortcut inside Profile Modal */}
            {!isStandalone && (
              <button
                onClick={() => {
                  setShowProfileModal(false);
                  setShowInstallModal(true);
                }}
                className="w-full p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex items-center justify-between gap-3 text-left hover:border-amber-400 transition"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Smartphone className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#132220] dark:text-white truncate">
                      Cài làm Mini App lên Màn hình chính
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Hướng dẫn 3 bước cho iPhone & Android
                    </div>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-amber-700 dark:text-amber-300 shrink-0">Xem →</span>
              </button>
            )}

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Tên hiển thị khi học nhóm & PK</label>
                <input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onBlur={() => nameDraft.trim() && updateSettings({ name: nameDraft.trim() })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f8f7] dark:bg-[#0e1616] border border-[#d6e4e0] dark:border-[#243635] font-bold text-sm"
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
                          ? 'bg-[#e8f4f1] dark:bg-[#172827] border-[#0f766e] scale-110'
                          : 'bg-[#f4f8f7] dark:bg-[#0e1616] border-transparent'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 space-y-2 border-t border-[#e2ece9] dark:border-[#1f2f2e] text-sm">
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="font-semibold">Hiện Pinyin trong bài tập</span>
                  <input
                    type="checkbox"
                    checked={profile.showPinyin}
                    onChange={(e) => updateSettings({ showPinyin: e.target.checked })}
                    className="w-4 h-4 accent-[#0f766e]"
                  />
                </label>
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="font-semibold">Mở khóa tất cả bài HSK 3.0</span>
                  <input
                    type="checkbox"
                    checked={profile.unlockAllLevels}
                    onChange={(e) => updateSettings({ unlockAllLevels: e.target.checked })}
                    className="w-4 h-4 accent-[#0f766e]"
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
                            ? 'bg-[#0f766e] text-white border-transparent'
                            : 'bg-[#f4f8f7] dark:bg-[#0e1616] border-[#d6e4e0] dark:border-[#243635]'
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
