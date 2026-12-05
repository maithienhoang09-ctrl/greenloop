import { useState } from 'react';
import { ExternalLink, Leaf, X } from 'lucide-react';
import { GreenLoopProvider, useGreenLoop } from './context/GreenLoopContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DashboardView, type AppView } from './components/DashboardView';
import { EduSwapView } from './components/EduSwapView';
import { EcoDropView } from './components/EcoDropView';
import { GreenAiView } from './components/GreenAiView';
import { CommunityView } from './components/CommunityView';
import { ProfileView } from './components/ProfileView';
import { OnboardingModal } from './components/OnboardingModal';
import { ToastShelf } from './components/ToastShelf';

const NAV_ITEMS: Array<{ id: Exclude<AppView, 'profile'>; label: string; mobileLabel: string }> = [
  { id: 'dashboard', label: 'Tổng quan', mobileLabel: 'Tổng quan' },
  { id: 'eduswap', label: 'Chợ Xanh', mobileLabel: 'Chợ Xanh' },
  { id: 'ecodrop', label: 'Trạm EcoDrop', mobileLabel: 'EcoDrop' },
  { id: 'greenai', label: 'Trợ lý GreenAI', mobileLabel: 'GreenAI' },
  { id: 'community', label: 'Lớp Xanh', mobileLabel: 'Lớp Xanh' },
];

function AppShell() {
  const {
    user,
    profile,
    authReady,
    signingIn,
    authError,
    clearAuthError,
    signInWithGoogle,
  } = useGreenLoop();
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [prefillSwap, setPrefillSwap] = useState<{ title: string; gp: number } | null>(null);

  const handleJumpPostItem = (title: string, gp: number) => {
    setPrefillSwap({ title, gp });
    setActiveView('eduswap');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className="inline-flex items-center gap-2.5 text-base font-extrabold tracking-tight text-emerald-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 rounded-md"
          >
            <span className="w-8 h-8 rounded-lg bg-emerald-800 text-white flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4" />
            </span>
            <span>GreenLoop Thái Hòa</span>
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-emerald-800 border-emerald-700'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            {!authReady ? (
              <div className="h-9 w-28 bg-slate-100 rounded-lg animate-pulse" aria-hidden="true" />
            ) : user && profile ? (
              <button
                type="button"
                onClick={() => setActiveView('profile')}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 font-mono tabular-nums ${
                  activeView === 'profile'
                    ? 'bg-emerald-800 text-white border-emerald-800'
                    : 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                {profile.gp.toLocaleString('vi-VN')} GP · {profile.className}
              </button>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={signInWithGoogle}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                {signingIn ? 'Đang đăng nhập...' : 'Đăng nhập Google'}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Secondary Nav */}
        <nav
          className="md:hidden border-t border-slate-100 px-3 py-1 flex items-center justify-between gap-1"
          aria-label="Điều hướng di động"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`py-1.5 px-1 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'text-emerald-800 border-emerald-700'
                    : 'text-slate-600 border-transparent'
                }`}
              >
                {item.mobileLabel}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-7 sm:py-9">
        {authError && (
          <div
            role="alert"
            className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-950"
          >
            <div className="space-y-1">
              <p className="font-semibold">Không thể hoàn tất đăng nhập Google</p>
              <p className="text-xs text-amber-900 leading-relaxed">{authError.message}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {authError.suggestNewTab && (
                <a
                  href={typeof window !== 'undefined' ? window.location.href : '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  Mở ứng dụng ở tab mới
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={clearAuthError}
                aria-label="Đóng thông báo lỗi đăng nhập"
                className="p-1.5 text-amber-800 hover:text-amber-950 rounded-lg hover:bg-amber-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
        {activeView === 'dashboard' && <DashboardView onNavigate={setActiveView} />}
        {activeView === 'eduswap' && (
          <EduSwapView
            prefillTitle={prefillSwap?.title}
            prefillGp={prefillSwap?.gp}
            onClearPrefill={() => setPrefillSwap(null)}
          />
        )}
        {activeView === 'ecodrop' && <EcoDropView />}
        {activeView === 'greenai' && (
          <GreenAiView
            onJumpEcoDrop={() => setActiveView('ecodrop')}
            onJumpPostItem={handleJumpPostItem}
          />
        )}
        {activeView === 'community' && <CommunityView />}
        {activeView === 'profile' && <ProfileView />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            GreenLoop Thái Hòa · Dự án Khởi nghiệp Kinh tế Tuần hoàn Học đường THPT Thái Hòa (2026–2027)
          </span>
          <button
            type="button"
            onClick={() => setActiveView('profile')}
            className="font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
          >
            {user ? 'Ví & Quản lý tài khoản' : 'Đăng nhập đồng bộ dữ liệu'}
          </button>
        </div>
      </footer>

      <OnboardingModal />
      <ToastShelf />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GreenLoopProvider>
        <AppShell />
      </GreenLoopProvider>
    </ErrorBoundary>
  );
}
