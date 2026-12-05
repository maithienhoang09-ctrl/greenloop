import React, { useEffect, useState } from 'react';
import { QrCode, CheckCircle2, Clock, XCircle } from 'lucide-react';
import {
  calculateEcoDrop,
  CLASS_OPTIONS,
  WASTE_RATES,
  type WasteType,
} from '../lib/domain';
import { submitEcoDrop } from '../lib/firestoreService';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import { useGreenLoop } from '../context/GreenLoopContext';
import { QrCodeSvg } from './QrCodeSvg';

interface LatestReceipt {
  code: string;
  label: string;
  amount: number;
  unit: string;
  className: string;
  earnedGp: number;
  savedCo2: number;
}

export function EcoDropView() {
  const {
    user,
    profile,
    schoolStats,
    hasLiveStatsDoc,
    myEcoDrops,
    signInWithGoogle,
    pushToast,
  } = useGreenLoop();

  const [wasteType, setWasteType] = useState<WasteType>('paper');
  const [amount, setAmount] = useState<number>(2);
  const [className, setClassName] = useState<string>(profile?.className || '11A2');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<LatestReceipt | null>(null);

  useEffect(() => {
    if (profile?.className) {
      setClassName(profile.className);
    }
  }, [profile?.className]);

  const rate = WASTE_RATES[wasteType];
  const preview = calculateEcoDrop(wasteType, amount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) {
      pushToast('Vui lòng đăng nhập Google để ghi nhận rác tái chế và cộng Điểm Xanh vào ví.', 'info');
      signInWithGoogle();
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 100) {
      setError('Vui lòng nhập số lượng hợp lệ từ 0.5 đến 100.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await submitEcoDrop({
        profile,
        wasteType,
        amount,
        className,
        currentStats: schoolStats,
        hasLiveStatsDoc,
      });
      setReceipt({
        code: res.receiptCode,
        label: rate.label,
        amount,
        unit: rate.unit,
        className,
        earnedGp: res.earnedGp,
        savedCo2: res.savedCo2,
      });
      pushToast(`Ghi nhận thành công +${res.earnedGp} GP cho ví của bạn và Chi đoàn ${className}!`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : formatFriendlyFirestoreError(err);
      setError(msg.startsWith('{') ? formatFriendlyFirestoreError(err) : msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Trạm Đổi Rác Tái Chế (EcoDrop)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Khai báo giấy vở, chai nhựa PET sạch, lon nhôm hoặc pin cũ để nhận phiếu QR check-in và cộng điểm thi đua Chi đoàn theo thời gian thực.
        </p>
      </div>

      {/* Material rate summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {(Object.keys(WASTE_RATES) as WasteType[]).map((key) => {
          const item = WASTE_RATES[key];
          const active = wasteType === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                setWasteType(key);
                if (key === 'battery' && amount < 1) setAmount(2);
              }}
              className={`text-left p-4 rounded-xl border transition-colors ${
                active
                  ? 'bg-emerald-50 border-emerald-600'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <p className="text-xs font-medium text-slate-500">{item.shortLabel}</p>
              <p className="mt-1 font-mono text-lg font-bold text-emerald-800 tabular-nums">
                {item.gpPerUnit} GP / {item.unit}
              </p>
              <p className="mt-0.5 text-xs text-slate-600 tabular-nums">
                Giảm {item.co2PerUnit} kg CO₂ / {item.unit}
              </p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <h2 className="text-base font-bold text-slate-900">Khai báo vật liệu nộp tại Trạm Xanh</h2>

          <div>
            <label htmlFor="ecodrop-type" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Loại vật liệu tái chế
            </label>
            <select
              id="ecodrop-type"
              value={wasteType}
              onChange={(e) => setWasteType(e.target.value as WasteType)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            >
              <option value="paper">Giấy vở / Sách báo cũ (10 GP / kg)</option>
              <option value="pet">Chai nhựa PET đã làm sạch (15 GP / kg)</option>
              <option value="alu">Lon nhôm nước giải khát (25 GP / kg)</option>
              <option value="battery">Pin cũ thu gom an toàn (5 GP / viên)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ecodrop-amount" className="block text-sm font-semibold text-slate-700 mb-1.5">
                {wasteType === 'battery' ? 'Số lượng (viên pin)' : 'Khối lượng (kg)'}
              </label>
              <input
                id="ecodrop-amount"
                type="number"
                min={wasteType === 'battery' ? 1 : 0.5}
                max={100}
                step={wasteType === 'battery' ? 1 : 0.5}
                required
                value={amount}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
              />
            </div>

            <div>
              <label htmlFor="ecodrop-class" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Cộng điểm thi đua cho Chi đoàn
              </label>
              <select
                id="ecodrop-class"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
              >
                {CLASS_OPTIONS.map((cls) => (
                  <option key={cls} value={cls}>
                    Lớp {cls}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Calculation Preview */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Điểm Xanh dự kiến nhận</p>
              <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums" data-testid="ecodrop-preview-gp">
                +{preview.earnedGp} GP
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Giảm phát thải ước tính</p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 tabular-nums" data-testid="ecodrop-preview-co2">
                {preview.savedCo2.toFixed(1)} kg CO₂
              </p>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting
              ? 'Đang ghi nhận vào cơ sở dữ liệu...'
              : user
              ? 'Xác nhận & Tạo phiếu QR check-in'
              : 'Đăng nhập Google để xác nhận nộp rác'}
          </button>
        </form>

        {/* Electronic QR Receipt */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-bold text-slate-900">Phiếu xác nhận điện tử Trạm Xanh</h2>

          {receipt ? (
            <div className="mt-5 text-center" data-testid="ecodrop-receipt">
              <p className="text-xs font-medium text-emerald-700">
                Mã giao dịch · Chi đoàn {receipt.className}
              </p>
              <p className="mt-1 font-mono text-xl font-bold text-slate-900 tracking-wide">
                {receipt.code}
              </p>

              <div className="my-5 inline-block p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <QrCodeSvg code={receipt.code} size={156} />
              </div>

              <p className="text-sm font-semibold text-slate-900">
                {receipt.label}:{' '}
                <span className="font-mono tabular-nums">
                  {receipt.amount} {receipt.unit}
                </span>
              </p>
              <p className="mt-1 text-sm font-semibold text-emerald-700 font-mono tabular-nums">
                +{receipt.earnedGp} GP · Giảm {receipt.savedCo2.toFixed(1)} kg CO₂
              </p>
              <p className="mt-3 text-xs text-slate-500 leading-relaxed">
                Xuất trình mã QR này cho Tình nguyện viên tại Trạm Xanh giờ ra chơi để xác thực cân thực tế.
              </p>
            </div>
          ) : (
            <div className="mt-6 py-10 px-4 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/70">
              <QrCode className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="mt-3 text-sm font-medium text-slate-700">Chưa có phiếu QR trong phiên này</p>
              <p className="mt-1 text-xs text-slate-500 max-w-xs mx-auto">
                Chọn loại vật liệu, nhập khối lượng bên trái và bấm Xác nhận để nhận mã QR đối soát tức thì.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Personal EcoDrop History */}
      {user && (
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-base font-bold text-slate-900">Lịch sử nộp rác của bạn</h2>
            <span className="text-xs text-slate-500 tabular-nums">{myEcoDrops.length} phiếu gần nhất</span>
          </div>

          {myEcoDrops.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Bạn chưa tạo phiếu EcoDrop nào. Hãy khai báo lần nộp đầu tiên ở biểu mẫu phía trên.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">Mã phiếu</th>
                    <th className="py-2.5 pr-4 font-semibold">Vật liệu</th>
                    <th className="py-2.5 pr-4 font-semibold">Lớp</th>
                    <th className="py-2.5 pr-4 font-semibold text-right">Số lượng</th>
                    <th className="py-2.5 pr-4 font-semibold text-right">Điểm Xanh</th>
                    <th className="py-2.5 font-semibold text-right">Trạng thái Trạm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myEcoDrops.map((drop) => {
                    const info = WASTE_RATES[drop.wasteType];
                    return (
                      <tr key={drop.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-900">
                          {drop.receiptCode}
                        </td>
                        <td className="py-3 pr-4 text-slate-700">{info.shortLabel}</td>
                        <td className="py-3 pr-4 text-slate-600">{drop.className}</td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-800">
                          {drop.amount} {info.unit}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold text-emerald-700">
                          +{drop.earnedGp} GP
                        </td>
                        <td className="py-3 text-right">
                          {drop.status === 'verified' ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Đã xác thực
                            </span>
                          ) : drop.status === 'rejected' ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                              <XCircle className="w-3.5 h-3.5" />
                              Cần kiểm tra lại
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                              <Clock className="w-3.5 h-3.5" />
                              Chờ đối soát QR
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
