import React, { useState } from 'react';
import { Auth, User } from 'firebase/auth';
import { Cloud, CloudOff, LogOut, Mail, RefreshCw, Settings, ShieldCheck, Smartphone, Sparkles, UserCheck, UserPlus, X } from 'lucide-react';
import {
  loginWithEmail,
  loginWithGoogle,
  logoutAccount,
  mapFirebaseAuthError,
  registerWithEmail,
  sendResetEmail
} from '../lib/firebase';

interface Props {
  open: boolean;
  onClose: () => void;
  onContinueAsGuest: () => void;
  onOpenSettings: () => void;
  onOpenInstallGuide: () => void;
  isStandalone: boolean;
  isGuestTrial: boolean;
  firebaseConfigured: boolean;
  auth: Auth | null;
  authUser: User | null;
  cloudSyncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  onManualSync: () => void;
}

export const AuthModal: React.FC<Props> = ({
  open,
  onClose,
  onContinueAsGuest,
  onOpenSettings,
  onOpenInstallGuide,
  isStandalone,
  isGuestTrial,
  firebaseConfigured,
  auth,
  authUser,
  cloudSyncStatus,
  onManualSync
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!open) return null;

  const handleGoogle = async () => {
    if (!auth) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const u = await loginWithGoogle(auth);
      if (u) onClose();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    if (!email.trim() || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setError('Mật khẩu cần ít nhất 6 ký tự.');
      return;
    }

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === 'signup') {
        await registerWithEmail(auth, email, password, name || email.split('@')[0]);
      } else {
        await loginWithEmail(auth, email, password);
      }
      onClose();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async () => {
    if (!auth) return;
    if (!email.trim()) {
      setError('Hãy nhập email của bạn vào ô Email trước rồi bấm Quên mật khẩu nhé.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await sendResetEmail(auth, email);
      setNotice('Đã gửi email đặt lại mật khẩu! Kiểm tra hộp thư đến (hoặc mục Spam) nhé.');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    setBusy(true);
    try {
      await logoutAccount(auth);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="hd-card max-w-md w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-4 sm:space-y-5 shadow-2xl animate-pop">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl overflow-hidden border-2 border-[#0f766e] shrink-0 bg-white shadow-sm">
              <img src="/mascot-192.png" alt="HànDuo" className="w-full h-full object-cover object-top" />
            </div>
            <div>
              <h3 className="text-base font-black leading-tight">
                {authUser ? 'Tài khoản HànDuo' : mode === 'login' ? 'Đăng nhập HànDuo' : 'Tạo tài khoản mới'}
              </h3>
              <p className="text-[11px] text-slate-500">
                Đồng bộ Streak, XP & lộ trình HSK 3.0 mọi thiết bị
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-[#e8f4f1] dark:hover:bg-[#1a2928] text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Case 1: Firebase not yet linked on Render */}
        {!firebaseConfigured ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 space-y-2 text-xs text-amber-950 dark:text-amber-100">
              <div className="font-extrabold flex items-center gap-1.5 text-sm">
                <CloudOff className="w-4 h-4 text-amber-600" /> Chưa gắn Firebase vào server
              </div>
              <p className="leading-relaxed">
                Để bật <strong>Đăng nhập Google</strong> và <strong>Tạo tài khoản lưu đám mây miễn phí</strong>, chỉ cần dán biến môi trường{' '}
                <code className="px-1.5 py-0.5 rounded bg-black/10 font-mono">FIREBASE_WEB_CONFIG</code> vào mục{' '}
                <strong>Environment</strong> trên Render rồi lưu lại!
              </p>
              <p className="text-[11px] opacity-80">
                Trong lúc chưa gắn Firebase, tiến độ của bạn vẫn tự động lưu bình thường trên trình duyệt máy này.
              </p>
            </div>
            <button onClick={onContinueAsGuest} className="btn-duo-primary w-full py-3 text-sm flex items-center justify-center gap-2">
              <UserCheck className="w-4 h-4" />
              <span>Học với tư cách khách (Dùng thử)</span>
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full py-2 text-xs font-bold text-slate-500 hover:text-[#0f766e] flex items-center justify-center gap-1.5"
            >
              <Settings className="w-3.5 h-3.5" /> Đổi tên hiển thị & cài đặt học tập
            </button>
          </div>
        ) : authUser ? (
          /* Case 2: Signed In Account Panel */
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#f4f8f7] dark:bg-[#0f1818] border border-[#dce8e4] dark:border-[#223231] p-4 flex items-center gap-3.5">
              {authUser.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={authUser.displayName || 'Avatar'}
                  className="w-12 h-12 rounded-full object-cover border-2 border-[#0f766e]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#0f766e] text-white font-black text-lg flex items-center justify-center">
                  {(authUser.displayName || authUser.email || 'H')[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-sm truncate">{authUser.displayName || 'Thành viên HànDuo'}</div>
                <div className="text-xs text-slate-500 truncate">{authUser.email}</div>
                <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#0f766e] dark:text-teal-300">
                  <Cloud className="w-3.5 h-3.5" />
                  {cloudSyncStatus === 'syncing'
                    ? 'Đang đồng bộ đám mây…'
                    : cloudSyncStatus === 'error'
                    ? 'Chưa bật Cloud Firestore Rules'
                    : 'Đã đồng bộ đám mây'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenSettings}
              className="w-full py-2.5 px-4 rounded-2xl bg-[#eef7f5] dark:bg-[#162625] hover:bg-[#dff0ec] text-[#0f766e] dark:text-teal-300 font-extrabold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <Settings className="w-3.5 h-3.5" /> Đổi tên hiển thị & cài đặt học tập
            </button>

            {!isStandalone && (
              <button
                type="button"
                onClick={onOpenInstallGuide}
                className="w-full py-2.5 px-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 hover:bg-amber-100/80 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 font-extrabold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Smartphone className="w-3.5 h-3.5" /> Cách thêm làm Mini App trên điện thoại
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={onManualSync}
                disabled={busy}
                className="btn-duo-secondary py-2.5 text-xs flex items-center justify-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                Đồng bộ ngay
              </button>
              <button
                onClick={handleLogout}
                disabled={busy}
                className="py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-300 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <LogOut className="w-3.5 h-3.5" /> Đăng xuất
              </button>
            </div>
          </div>
        ) : (
          /* Case 3: Login / Sign Up Form + Google 1-Tap */
          <div className="space-y-4">
            {/* Google Sign-In Button */}
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogle}
              className="w-full py-3 px-4 rounded-2xl bg-white dark:bg-[#192424] hover:bg-[#f4f8f7] dark:hover:bg-[#202f2e] border-2 border-[#d6e4e0] dark:border-[#2a3c3b] font-extrabold text-sm text-[#132220] dark:text-white flex items-center justify-center gap-2.5 shadow-sm transition disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
              </svg>
              <span>Tiếp tục với Google</span>
            </button>

            <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400">
              <div className="flex-1 h-px bg-[#e2ece9] dark:bg-[#223231]" />
              <span>hoặc bằng Email</span>
              <div className="flex-1 h-px bg-[#e2ece9] dark:bg-[#223231]" />
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 bg-[#edf5f3] dark:bg-[#172423] p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setNotice(null);
                }}
                className={`py-2 rounded-xl text-xs font-extrabold transition ${
                  mode === 'login'
                    ? 'bg-white dark:bg-[#131d1d] text-[#0f766e] dark:text-teal-300 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setNotice(null);
                }}
                className={`py-2 rounded-xl text-xs font-extrabold transition ${
                  mode === 'signup'
                    ? 'bg-white dark:bg-[#131d1d] text-[#0f766e] dark:text-teal-300 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                Tạo tài khoản
              </button>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-3">
              {mode === 'signup' && (
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Tên hiển thị</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Minh Anh"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f8f7] dark:bg-[#0e1616] border border-[#d6e4e0] dark:border-[#243635] text-sm outline-none focus:border-[#0f766e]"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f8f7] dark:bg-[#0e1616] border border-[#d6e4e0] dark:border-[#243635] text-sm outline-none focus:border-[#0f766e]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-500">Mật khẩu</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={handleForgot}
                      className="text-[11px] font-bold text-[#0f766e] dark:text-teal-400 hover:underline"
                    >
                      Quên mật khẩu?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ít nhất 6 ký tự…"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f8f7] dark:bg-[#0e1616] border border-[#d6e4e0] dark:border-[#243635] text-sm outline-none focus:border-[#0f766e]"
                />
              </div>

              {error && (
                <div className="text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 rounded-xl">
                  ⚠️ {error}
                </div>
              )}
              {notice && (
                <div className="text-xs font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 rounded-xl">
                  ✅ {notice}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-duo-primary w-full py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {mode === 'login' ? <Mail className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                <span>{busy ? 'Đang xử lý…' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản miễn phí'}</span>
              </button>
            </form>

            {/* Guest / Trial Mode Section */}
            <div className="pt-2 border-t border-[#e2ece9] dark:border-[#223231] space-y-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={onContinueAsGuest}
                className="w-full py-3 px-4 rounded-2xl bg-[#eef7f5] dark:bg-[#162625] hover:bg-[#dff0ec] dark:hover:bg-[#1d3331] border border-[#cce2dc] dark:border-[#263f3d] text-[#0f766e] dark:text-teal-300 font-extrabold text-sm flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{isGuestTrial ? 'Tiếp tục học thử (Khách · Trial)' : 'Học với tư cách khách (Dùng thử)'}</span>
              </button>
              <p className="text-[11px] text-center text-slate-400 leading-relaxed">
                Học thử ngay không cần tài khoản (lưu tạm trên máy này). Đăng nhập sau vẫn giữ nguyên toàn bộ tiến độ!
              </p>

              <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400 flex-wrap gap-2">
                {!isStandalone ? (
                  <button
                    type="button"
                    onClick={onOpenInstallGuide}
                    className="inline-flex items-center gap-1 font-bold text-[#0f766e] dark:text-teal-300 hover:underline"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Cài Mini App lên ĐT
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0f766e]" />
                    Bảo mật Firebase
                  </span>
                )}
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-[#0f766e] transition"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Đổi tên & Cài đặt
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
