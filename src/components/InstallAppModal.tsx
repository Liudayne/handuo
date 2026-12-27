import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  X
} from 'lucide-react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface Props {
  open: boolean;
  onClose: () => void;
  isStandalone: boolean;
  deferredPrompt: BeforeInstallPromptEvent | null;
  onClearPrompt: () => void;
}

function detectPlatform() {
  if (typeof navigator === 'undefined') {
    return { os: 'ios' as const, inAppName: null as string | null, isSafari: true };
  }
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);

  let inAppName: string | null = null;
  if (/Instagram/i.test(ua)) inAppName = 'Instagram';
  else if (/FBAN|FBAV|FB_IAB/i.test(ua)) inAppName = 'Facebook / Messenger';
  else if (/Zalo/i.test(ua)) inAppName = 'Zalo';
  else if (/TikTok|musical_ly|BytedanceWebview/i.test(ua)) inAppName = 'TikTok';
  else if (/Line\//i.test(ua)) inAppName = 'LINE';

  const isSafari = isIOS && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua) && !inAppName;

  return {
    os: isAndroid ? ('android' as const) : ('ios' as const),
    inAppName,
    isSafari
  };
}

export const InstallAppModal: React.FC<Props> = ({
  open,
  onClose,
  isStandalone,
  deferredPrompt,
  onClearPrompt
}) => {
  const detected = useMemo(() => detectPlatform(), []);
  const [tab, setTab] = useState<'ios' | 'android'>(detected.os);
  const [installing, setInstalling] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [installedOk, setInstalledOk] = useState(false);

  if (!open) return null;

  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    setInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstalledOk(true);
      }
      onClearPrompt();
    } catch {
      // fallback to manual steps below
    } finally {
      setInstalling(false);
    }
  };

  const copyCurrentUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="hd-card max-w-md w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl animate-pop">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-[14px] overflow-hidden border-2 border-[#0f766e] shadow-md bg-white shrink-0">
              <img src="/mascot-192.png" alt="HànDuo Mini App" className="w-full h-full object-cover object-top" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#0f766e] dark:text-teal-300">
                <Smartphone className="w-3 h-3" /> Mini App · Toàn màn hình
              </div>
              <h3 className="text-base sm:text-lg font-black leading-tight mt-0.5">
                Thêm HànDuo ra Màn hình chính
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[#e8f4f1] dark:hover:bg-[#1a2928] text-slate-400 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Already Installed Confirmation */}
        {(isStandalone || installedOk) && (
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3.5 flex items-center gap-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <span>Tuyệt vời! Bạn đang dùng HànDuo ở chế độ Mini App toàn màn hình rồi nha 🎉</span>
          </div>
        )}

        {/* In-App Browser Warning (Instagram / Zalo / Messenger / TikTok!) */}
        {detected.inAppName && !isStandalone && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 p-3.5 space-y-2 text-xs text-amber-950 dark:text-amber-100">
            <div className="font-extrabold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              Bạn đang mở link bên trong {detected.inAppName}!
            </div>
            <p className="leading-relaxed opacity-90">
              Trình duyệt của {detected.inAppName} ẩn nút <strong>Thêm vào Màn hình chính</strong>. Hãy bấm nút{' '}
              <strong>⋯</strong> (hoặc biểu tượng la bàn) → chọn{' '}
              <strong>{tab === 'ios' ? 'Mở bằng Safari' : 'Mở bằng Chrome'}</strong> trước, hoặc copy link bên dưới dán sang trình duyệt nha!
            </p>
            <button
              type="button"
              onClick={copyCurrentUrl}
              className="px-3 py-1.5 rounded-xl bg-amber-200/80 dark:bg-amber-900/60 hover:bg-amber-300/80 font-extrabold text-[11px] inline-flex items-center gap-1.5 transition"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedLink ? 'Đã copy link web! ✅' : 'Copy link để mở bằng Safari / Chrome'}
            </button>
          </div>
        )}

        {/* Mini Home Screen Icon Preview */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0d5c57] via-[#0f766e] to-[#0d9488] p-4 text-white flex items-center gap-4">
          <div className="flex flex-col items-center gap-1 shrink-0">
            <div className="w-14 h-14 rounded-[15px] overflow-hidden border-2 border-white/80 shadow-lg bg-white">
              <img src="/mascot-192.png" alt="Icon HànDuo" className="w-full h-full object-cover object-top" />
            </div>
            <span className="text-[10px] font-bold tracking-tight drop-shadow">HànDuo</span>
          </div>
          <div className="space-y-1 text-xs">
            <div className="font-black text-sm flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              Mượt như App tải từ Store!
            </div>
            <p className="text-teal-50/90 leading-relaxed text-[11px]">
              Mở 1 chạm thẳng từ màn hình chính, ẩn thanh địa chỉ web, gọi Tiểu Mạn AI & học HSK 3.0 cực gọn — tốn chưa tới 1MB bộ nhớ!
            </p>
          </div>
        </div>

        {/* Native 1-Tap Install Button (Android Chrome / Desktop Edge & Chrome) */}
        {deferredPrompt && !isStandalone && (
          <button
            type="button"
            disabled={installing}
            onClick={handleNativeInstall}
            className="btn-duo-primary w-full py-3.5 text-sm flex items-center justify-center gap-2 shadow-md"
          >
            <Download className="w-4 h-4" />
            <span>{installing ? 'Đang cài đặt…' : 'Cài Mini App HànDuo ngay (1 chạm)'}</span>
          </button>
        )}

        {/* Platform Tabs */}
        <div className="grid grid-cols-2 gap-1 bg-[#edf5f3] dark:bg-[#172423] p-1 rounded-2xl">
          <button
            type="button"
            onClick={() => setTab('ios')}
            className={`py-2 rounded-xl text-xs font-extrabold transition ${
              tab === 'ios'
                ? 'bg-white dark:bg-[#131d1d] text-[#0f766e] dark:text-teal-300 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            🍎 iPhone / iPad (Safari)
          </button>
          <button
            type="button"
            onClick={() => setTab('android')}
            className={`py-2 rounded-xl text-xs font-extrabold transition ${
              tab === 'android'
                ? 'bg-white dark:bg-[#131d1d] text-[#0f766e] dark:text-teal-300 shadow-sm'
                : 'text-slate-500'
            }`}
          >
            🤖 Android (Chrome)
          </button>
        </div>

        {/* Step-by-Step Instructions */}
        {tab === 'ios' ? (
          <div className="space-y-2.5 text-xs">
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#0f1818] border border-[#dce8e4] dark:border-[#223231]">
              <span className="w-6 h-6 rounded-full bg-[#0f766e] text-white font-black flex items-center justify-center shrink-0 text-[11px]">
                1
              </span>
              <div className="space-y-0.5 leading-relaxed">
                <div className="font-extrabold text-[#132220] dark:text-white">
                  Mở web bằng trình duyệt Safari
                </div>
                <p className="text-slate-500 dark:text-slate-400">
                  Bắt buộc dùng <strong>Safari</strong> trên iPhone (nếu đang mở từ Zalo / Instagram / Chrome hãy copy link sang Safari nhé).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#0f1818] border border-[#dce8e4] dark:border-[#223231]">
              <span className="w-6 h-6 rounded-full bg-[#0f766e] text-white font-black flex items-center justify-center shrink-0 text-[11px]">
                2
              </span>
              <div className="space-y-1 leading-relaxed">
                <div className="font-extrabold text-[#132220] dark:text-white flex items-center gap-1.5 flex-wrap">
                  <span>Bấm nút Chia sẻ</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-black text-[11px]">
                    <Share className="w-3.5 h-3.5" /> Share
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400">
                  Biểu tượng <strong>ô vuông có mũi tên chỉ lên</strong> nằm ngay thanh dưới cùng màn hình iPhone (hoặc bấm <strong>⋯</strong> rồi chọn <strong>Chia sẻ</strong> trên iOS mới).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#0f1818] border border-[#dce8e4] dark:border-[#223231]">
              <span className="w-6 h-6 rounded-full bg-[#0f766e] text-white font-black flex items-center justify-center shrink-0 text-[11px]">
                3
              </span>
              <div className="space-y-1 leading-relaxed">
                <div className="font-extrabold text-[#132220] dark:text-white flex items-center gap-1.5 flex-wrap">
                  <span>Chọn</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-teal-100 dark:bg-teal-950/60 text-[#0f766e] dark:text-teal-300 font-black text-[11px]">
                    <PlusSquare className="w-3.5 h-3.5" /> Thêm vào MH chính
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400">
                  Kéo danh sách xuống dưới → bấm <strong>Thêm vào Màn hình chính (Add to Home Screen)</strong> → bấm <strong>Thêm (Add)</strong> góc trên phải là icon HànDuo hiện ra ngay!
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-xs">
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#0f1818] border border-[#dce8e4] dark:border-[#223231]">
              <span className="w-6 h-6 rounded-full bg-[#0f766e] text-white font-black flex items-center justify-center shrink-0 text-[11px]">
                1
              </span>
              <div className="space-y-0.5 leading-relaxed">
                <div className="font-extrabold text-[#132220] dark:text-white">
                  Mở web bằng Google Chrome
                </div>
                <p className="text-slate-500 dark:text-slate-400">
                  Mở link HànDuo trên trình duyệt <strong>Chrome</strong> (tránh mở trong khung trình duyệt của Zalo/Facebook).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#0f1818] border border-[#dce8e4] dark:border-[#223231]">
              <span className="w-6 h-6 rounded-full bg-[#0f766e] text-white font-black flex items-center justify-center shrink-0 text-[11px]">
                2
              </span>
              <div className="space-y-1 leading-relaxed">
                <div className="font-extrabold text-[#132220] dark:text-white flex items-center gap-1.5 flex-wrap">
                  <span>Bấm nút Menu</span>
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-black text-[11px]">
                    <MoreVertical className="w-3.5 h-3.5" /> 3 chấm
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400">
                  Nằm ở góc trên bên phải thanh địa chỉ Chrome.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#f4f8f7] dark:bg-[#0f1818] border border-[#dce8e4] dark:border-[#223231]">
              <span className="w-6 h-6 rounded-full bg-[#0f766e] text-white font-black flex items-center justify-center shrink-0 text-[11px]">
                3
              </span>
              <div className="space-y-1 leading-relaxed">
                <div className="font-extrabold text-[#132220] dark:text-white flex items-center gap-1.5 flex-wrap">
                  <span>Chọn</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-teal-100 dark:bg-teal-950/60 text-[#0f766e] dark:text-teal-300 font-black text-[11px]">
                    <Download className="w-3.5 h-3.5" /> Cài đặt ứng dụng
                  </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400">
                  Hoặc chọn <strong>Thêm vào Màn hình chính</strong> → bấm <strong>Cài đặt (Install)</strong> là xong!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer actions */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={copyCurrentUrl}
            className="btn-duo-secondary flex-1 py-2.5 text-xs flex items-center justify-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            {copiedLink ? 'Đã copy link ✅' : 'Copy link web'}
          </button>
          <button type="button" onClick={onClose} className="btn-duo-primary flex-1 py-2.5 text-xs">
            Đã hiểu · Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
