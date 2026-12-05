import { useState } from 'react';
import { Gift, HeartHandshake, Trophy } from 'lucide-react';
import {
  BOOK_FUND_GP_PER_SET,
  calculateBookFundProgress,
  REWARDS,
  type RewardOption,
} from '../lib/domain';
import { donateToBookFund, redeemEcoReward } from '../lib/firestoreService';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import { useGreenLoop } from '../context/GreenLoopContext';

export function CommunityView() {
  const {
    user,
    profile,
    classes,
    schoolStats,
    hasLiveStatsDoc,
    signInWithGoogle,
    pushToast,
  } = useGreenLoop();

  const [busyAction, setBusyAction] = useState<string | null>(null);

  const fundProgress = calculateBookFundProgress(schoolStats.fundGp, schoolStats.fundTargetGp);
  const maxPoints = Math.max(...classes.map((c) => c.points), 100);

  const handleDonate = async (amount: number) => {
    if (!user || !profile) {
      signInWithGoogle();
      return;
    }
    setBusyAction(`donate_${amount}`);
    try {
      const code = await donateToBookFund({
        profile,
        amount,
        currentStats: schoolStats,
        hasLiveStatsDoc,
      });
      pushToast(`Cảm ơn bạn đã góp ${amount} GP vào Quỹ Sách Tiếp Sức! (Mã ${code})`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : formatFriendlyFirestoreError(err);
      pushToast(msg.startsWith('{') ? formatFriendlyFirestoreError(err) : msg, 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRedeem = async (reward: RewardOption) => {
    if (!user || !profile) {
      signInWithGoogle();
      return;
    }
    setBusyAction(reward.id);
    try {
      const code = await redeemEcoReward(profile, reward);
      pushToast(`Đổi "${reward.title}" thành công! Mã nhận quà tại Đoàn trường: ${code}`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : formatFriendlyFirestoreError(err);
      pushToast(msg.startsWith('{') ? formatFriendlyFirestoreError(err) : msg, 'error');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Thi đua Lớp Xanh &amp; Quỹ Sách Tiếp Sức
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Bảng xếp hạng Chi đoàn Xanh cập nhật trực tiếp theo mỗi lần học sinh nộp rác EcoDrop và đóng góp Quỹ Sách.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Class Leaderboard */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-emerald-700" />
              <h2 className="text-base font-bold text-slate-900">Bảng xếp hạng Chi đoàn Xanh</h2>
            </div>
            <span className="text-xs text-slate-500">Học kỳ I · 2026–2027</span>
          </div>

          <div className="mt-5 space-y-3" data-testid="class-leaderboard">
            {classes.length === 0 ? (
              <div className="py-10 px-4 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/70">
                <p className="text-sm font-semibold text-slate-700">Chưa có Chi đoàn nào trên bảng xếp hạng</p>
                <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Điểm thi đua sẽ xuất hiện tự động ngay khi học sinh đăng nhập và nộp rác tái chế tại Trạm EcoDrop cho lớp của mình.
                </p>
              </div>
            ) : (
              classes.map((cls, index) => {
                const pct = Math.max(6, Math.round((cls.points / maxPoints) * 100));
                const isUserClass = profile?.className === cls.name;

                return (
                  <div
                    key={cls.id}
                    className={`p-3.5 rounded-xl border ${
                      isUserClass ? 'bg-emerald-50/60 border-emerald-300' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                            index === 0
                              ? 'bg-amber-100 text-amber-900'
                              : index === 1
                              ? 'bg-slate-200 text-slate-800'
                              : index === 2
                              ? 'bg-orange-100 text-orange-900'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate">
                            Chi đoàn {cls.name}
                            {isUserClass && <span className="text-xs font-medium text-emerald-700"> · Lớp của bạn</span>}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {cls.wasteKg.toFixed(1)} kg rác tái chế · {cls.contributionsCount} lượt nộp
                          </p>
                        </div>
                      </div>

                      <span className="font-mono text-sm font-bold text-emerald-700 tabular-nums whitespace-nowrap shrink-0">
                        {cls.points.toLocaleString('vi-VN')} điểm
                      </span>
                    </div>

                    <div className="mt-2.5 h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Book Fund & Rewards Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Book Fund */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-emerald-700" />
              <h2 className="text-base font-bold text-slate-900">Quỹ Sách Tiếp Sức</h2>
            </div>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Mỗi <strong className="font-mono text-slate-900">{BOOK_FUND_GP_PER_SET} GP</strong> quyên góp tương đương nguồn lực trao tặng <strong>1 bộ SGK hoàn chỉnh</strong> cho học sinh vượt khó đầu năm học.
            </p>

            <div className="mt-4">
              <div className="flex items-baseline justify-between text-xs font-semibold mb-1.5 tabular-nums">
                <span className="text-slate-700">
                  {schoolStats.fundGp.toLocaleString('vi-VN')} / {schoolStats.fundTargetGp.toLocaleString('vi-VN')} GP ({fundProgress.booksFunded}/{fundProgress.targetBooks} bộ)
                </span>
                <span className="font-mono text-emerald-700">{fundProgress.percent}%</span>
              </div>
              <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                  style={{ width: `${fundProgress.percent}%` }}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {[20, 50, 100].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => handleDonate(amt)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap disabled:opacity-50 ${
                    amt === 100
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-slate-100 text-slate-800 hover:bg-emerald-50 hover:text-emerald-800'
                  }`}
                >
                  {busyAction === `donate_${amt}`
                    ? 'Đang xử lý...'
                    : amt === 100
                    ? 'Góp 100 GP (1 bộ sách)'
                    : `Góp ${amt} GP`}
                </button>
              ))}
            </div>
          </section>

          {/* Eco Rewards */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-emerald-700" />
              <h2 className="text-base font-bold text-slate-900">Đổi quà Xanh &amp; Kỷ niệm chương</h2>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {REWARDS.map((rw) => (
                <div key={rw.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{rw.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">{rw.desc}</p>
                    <p className="mt-1 text-xs text-slate-500">{rw.stockNote}</p>
                  </div>
                  <div className="text-right shrink-0 space-y-1.5">
                    <p className="font-mono text-sm font-bold text-emerald-700 tabular-nums">
                      {rw.cost} GP
                    </p>
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleRedeem(rw)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-lg hover:border-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 transition-colors whitespace-nowrap disabled:opacity-50"
                    >
                      {busyAction === rw.id ? 'Đang đổi...' : 'Đổi quà'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
