import React, { useState } from 'react';
import { AITutorView } from './AITutorView';

interface Props {
  userName: string;
  soundEnabled: boolean;
  onEarnXP: (xp: number, text?: string) => void;
  onOpenFullTab: () => void;
}

export const FloatingTutorBubble: React.FC<Props> = ({
  userName,
  soundEnabled,
  onEarnXP,
  onOpenFullTab
}) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Floating Side Drawer (XieHanzi Mai style) */}
      {open && (
        <div className="fixed bottom-20 lg:bottom-6 right-3 sm:right-6 z-40 w-[92vw] sm:w-[400px] h-[70vh] max-h-[580px] shadow-2xl rounded-3xl overflow-hidden border-2 border-emerald-400/70 bg-white dark:bg-slate-900 flex flex-col animate-pop">
          <div className="relative flex-1 min-h-0">
            <AITutorView
              userName={userName}
              soundEnabled={soundEnabled}
              onEarnXP={onEarnXP}
              compactDrawer
              onCloseDrawer={() => setOpen(false)}
              onExpandFull={() => {
                setOpen(false);
                onOpenFullTab();
              }}
            />
          </div>
        </div>
      )}

      {/* Floating Avatar Bubble at Bottom-Right */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-40 group flex items-center gap-2 bg-white dark:bg-slate-900 border-2 border-emerald-400 rounded-full pl-2 pr-3.5 py-1.5 shadow-xl hover:scale-105 active:scale-95 transition"
          title="Hỏi nhanh Gia sư Tiểu Mạn AI"
        >
          <span className="relative w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-amber-400 flex items-center justify-center text-xl shadow-inner">
            👩🏻‍🏫
            <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" />
          </span>
          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 hidden sm:inline">
            Hỏi Tiểu Mạn
          </span>
        </button>
      )}
    </>
  );
};
