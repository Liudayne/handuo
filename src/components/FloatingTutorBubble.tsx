import React, { lazy, Suspense, useEffect, useState } from 'react';

const AITutorView = lazy(() =>
  import('./AITutorView').then((m) => ({ default: m.AITutorView }))
);

interface Props {
  userName: string;
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
  openTrigger?: number;
}

export const FloatingTutorBubble: React.FC<Props> = ({
  userName,
  soundEnabled,
  onEarnXP,
  openTrigger = 0
}) => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    if (openTrigger > 0) {
      setHasOpened(true);
      setOpen(true);
    }
  }, [openTrigger]);

  const openAssistant = () => {
    setHasOpened(true);
    setOpen(true);
  };

  return (
    <>
      {hasOpened && (
        <div
          className={
            !open
              ? 'hidden'
              : expanded
              ? 'fixed inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto'
              : 'fixed bottom-20 lg:bottom-6 right-3 sm:right-6 z-40 w-[92vw] sm:w-[400px] h-[72vh] max-h-[600px]'
          }
        >
          <div
            className={expanded ? 'fixed inset-0' : 'hidden'}
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            className={
              expanded
                ? 'relative z-10 w-full max-w-5xl max-h-[94vh] overflow-y-auto bg-[#f4f8f7] dark:bg-[#0c1212] rounded-3xl border-2 border-[#0f766e]/60 shadow-2xl p-3 sm:p-5 animate-pop'
                : 'relative w-full h-full shadow-2xl rounded-3xl overflow-hidden border-2 border-[#0f766e]/60 bg-white dark:bg-[#131d1d] flex flex-col animate-pop'
            }
          >
            <Suspense
              fallback={
                <div className="flex-1 flex flex-col items-center justify-center gap-2 p-8 text-slate-400">
                  <div className="w-7 h-7 rounded-full border-2 border-[#0f766e]/25 border-t-[#0f766e] animate-spin" />
                  <span className="text-xs font-bold">Đang mở Tiểu Mạn AI…</span>
                </div>
              }
            >
              <AITutorView
                userName={userName}
                soundEnabled={soundEnabled}
                onEarnXP={onEarnXP}
                compactDrawer={!expanded}
                onExpandFull={() => setExpanded(true)}
                onCollapseDrawer={() => setExpanded(false)}
                onCloseDrawer={() => setOpen(false)}
              />
            </Suspense>
          </div>
        </div>
      )}

      {/* Standalone Floating AI Companion Pill (Imperial Jade) */}
      {!open && (
        <button
          onClick={openAssistant}
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-40 group flex items-center gap-2 bg-white dark:bg-[#131d1d] border-2 border-[#0f766e] rounded-full pl-1.5 pr-3.5 py-1.5 shadow-xl shadow-teal-900/15 hover:scale-105 active:scale-95 transition"
          title="Mở Gia sư Tiểu Mạn AI (Song ngữ Việt–Trung · Giọng thật Google HD)"
        >
          <span className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-[#0f766e]/30 shadow-inner shrink-0 bg-white">
            <img src="/mascot-ui.jpg" alt="Tiểu Mạn AI" className="w-full h-full object-cover object-top" />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-[#131d1d]" />
          </span>
          <div className="text-left leading-tight">
            <div className="text-xs font-extrabold text-[#132220] dark:text-white">Tiểu Mạn AI</div>
            <div className="text-[10px] font-bold text-[#0f766e] dark:text-teal-300">Hỏi & Nói chuyện</div>
          </div>
        </button>
      )}
    </>
  );
};
