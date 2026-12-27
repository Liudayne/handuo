import React, { useState } from 'react';
import { AITutorView } from './AITutorView';

interface Props {
  userName: string;
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
}

export const FloatingTutorBubble: React.FC<Props> = ({
  userName,
  soundEnabled,
  onEarnXP
}) => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const openAssistant = () => {
    setHasOpened(true);
    setOpen(true);
  };

  return (
    <>
      {/* Single stable tree so AITutorView keeps chat & mission state across minimize / expand */}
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
                ? 'relative z-10 w-full max-w-5xl max-h-[94vh] overflow-y-auto bg-[#faf8f4] dark:bg-[#0f1419] rounded-3xl border-2 border-emerald-400/70 shadow-2xl p-3 sm:p-5 animate-pop'
                : 'relative w-full h-full shadow-2xl rounded-3xl overflow-hidden border-2 border-emerald-400/70 bg-white dark:bg-slate-900 flex flex-col animate-pop'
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
          </div>
        </div>
      )}

      {/* Standalone Floating AI Button outside on every screen */}
      {!open && (
        <button
          onClick={openAssistant}
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-40 group flex items-center gap-2 bg-white dark:bg-slate-900 border-2 border-emerald-400 rounded-full pl-1.5 pr-3.5 py-1.5 shadow-xl hover:shadow-emerald-500/25 hover:scale-105 active:scale-95 transition"
          title="Mở Gia sư Tiểu Mạn AI (Chat · Nhập vai · Nói bằng giọng)"
        >
          <span className="relative w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-amber-400 flex items-center justify-center text-xl shadow-inner">
            👩🏻‍🏫
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
          </span>
          <div className="text-left leading-tight">
            <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">Tiểu Mạn AI</div>
            <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Hỏi & Nói chuyện</div>
          </div>
        </button>
      )}
    </>
  );
};
