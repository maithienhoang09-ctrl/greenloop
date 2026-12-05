import React, { useState } from 'react';
import { CLASS_OPTIONS, WELCOME_BONUS_GP } from '../lib/domain';
import { createUserProfile } from '../lib/firestoreService';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import { useGreenLoop } from '../context/GreenLoopContext';

export function OnboardingModal() {
  const { user, needsOnboarding, pushToast } = useGreenLoop();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [className, setClassName] = useState<string>('11A2');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!needsOnboarding || !user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (trimmed.length < 2) {
      setError('Vui lòng nhập họ và tên tối thiểu 2 ký tự.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await createUserProfile({
        uid: user.uid,
        displayName: trimmed,
        className,
        email: user.email || '',
      });
      pushToast(`Chào mừng ${trimmed} (${className})! Bạn nhận ngay +${WELCOME_BONUS_GP} GP khởi đầu.`, 'success');
    } catch (err) {
      setError(formatFriendlyFirestoreError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-xl">
        <p className="text-xs font-medium text-emerald-700">Thiết lập tài khoản học sinh</p>
        <h2 id="onboarding-title" className="mt-1 text-xl font-bold text-slate-900">
          Chào mừng đến với GreenLoop Thái Hòa
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Chọn chi đoàn lớp của bạn để đồng bộ điểm thi đua Lớp Xanh và kích hoạt ví{' '}
          <span className="font-mono font-semibold text-emerald-700 tabular-nums">+{WELCOME_BONUS_GP} GP</span> khởi đầu.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="onboarding-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Họ và tên hiển thị
            </label>
            <input
              id="onboarding-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="VD: Nguyễn Minh Anh"
              maxLength={80}
              required
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            />
          </div>

          <div>
            <label htmlFor="onboarding-class" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Chi đoàn lớp
            </label>
            <select
              id="onboarding-class"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            >
              {CLASS_OPTIONS.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting ? 'Đang kích hoạt ví...' : 'Hoàn tất & Nhận 120 GP'}
          </button>
        </form>
      </div>
    </div>
  );
}
