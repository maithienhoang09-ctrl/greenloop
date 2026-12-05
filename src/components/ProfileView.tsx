import React, { useState } from 'react';
import { CheckCircle2, Database, LogOut, ShieldCheck, User as UserIcon, XCircle } from 'lucide-react';
import { CLASS_OPTIONS, WASTE_RATES } from '../lib/domain';
import {
  markItemHandoverCompleted,
  markRedemptionCompleted,
  seedSchoolDemoData,
  updateUserProfileIdentity,
  verifyEcoDropStatus,
} from '../lib/firestoreService';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import { useGreenLoop } from '../context/GreenLoopContext';

export function ProfileView() {
  const {
    user,
    profile,
    isAdmin,
    items,
    myEcoDrops,
    myRedemptions,
    allEcoDrops,
    allRedemptions,
    hasLiveDatabaseData,
    signInWithGoogle,
    logout,
    pushToast,
  } = useGreenLoop();

  const [editName, setEditName] = useState(profile?.displayName || '');
  const [editClass, setEditClass] = useState(profile?.className || '11A2');
  const [savingProfile, setSavingProfile] = useState(false);

  const [adminSearch, setAdminSearch] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [busyAdminId, setBusyAdminId] = useState<string | null>(null);

  if (!user || !profile) {
    return (
      <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <UserIcon className="w-8 h-8 text-emerald-700 mx-auto" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Đăng nhập tài khoản học sinh</h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Đăng nhập bằng tài khoản Google để kích hoạt ví Điểm Xanh, đồng bộ lịch sử trao đổi SGK, phiếu QR EcoDrop và điểm thi đua Chi đoàn trên mọi thiết bị.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
        >
          Đăng nhập bằng Google
        </button>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = editName.trim();
    if (trimmed.length < 2) {
      pushToast('Họ tên cần tối thiểu 2 ký tự.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await updateUserProfileIdentity(profile.uid, trimmed, editClass);
      pushToast('Đã cập nhật thông tin tài khoản và đồng bộ thời gian thực.', 'success');
    } catch (err) {
      pushToast(formatFriendlyFirestoreError(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    try {
      await seedSchoolDemoData(user.uid);
      pushToast('Đã khởi tạo dữ liệu trường THPT Thái Hòa lên Firestore thành công!', 'success');
    } catch (err) {
      pushToast(formatFriendlyFirestoreError(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleVerifyDrop = async (dropId: string, nextStatus: 'verified' | 'rejected') => {
    setBusyAdminId(dropId);
    try {
      await verifyEcoDropStatus(dropId, nextStatus);
      pushToast(
        nextStatus === 'verified' ? 'Đã xác thực phiếu cân EcoDrop.' : 'Đã đánh dấu phiếu cần kiểm tra lại.',
        'success'
      );
    } catch (err) {
      pushToast(formatFriendlyFirestoreError(err), 'error');
    } finally {
      setBusyAdminId(null);
    }
  };

  const handleCompleteGift = async (redemptionId: string) => {
    setBusyAdminId(redemptionId);
    try {
      await markRedemptionCompleted(redemptionId);
      pushToast('Đã xác nhận trao quà Xanh thành công.', 'success');
    } catch (err) {
      pushToast(formatFriendlyFirestoreError(err), 'error');
    } finally {
      setBusyAdminId(null);
    }
  };

  const handleCompleteClaim = async (itemId: string) => {
    setBusyAdminId(itemId);
    try {
      await markItemHandoverCompleted(itemId);
      pushToast('Đã xác nhận bàn giao vật phẩm EduSwap.', 'success');
    } catch (err) {
      pushToast(formatFriendlyFirestoreError(err), 'error');
    } finally {
      setBusyAdminId(null);
    }
  };

  const q = adminSearch.trim().toLowerCase();
  const pendingClaimItems = items.filter(
    (it) =>
      it.status === 'claimed' &&
      (!q ||
        it.claimCode.toLowerCase().includes(q) ||
        it.title.toLowerCase().includes(q) ||
        it.claimedByName.toLowerCase().includes(q))
  );
  const filteredAdminDrops = allEcoDrops.filter(
    (d) =>
      !q ||
      d.receiptCode.toLowerCase().includes(q) ||
      d.studentName.toLowerCase().includes(q) ||
      d.className.toLowerCase().includes(q)
  );
  const pendingAdminGifts = allRedemptions.filter(
    (r) =>
      r.kind === 'reward' &&
      (!q ||
        r.voucherCode.toLowerCase().includes(q) ||
        r.studentName.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q))
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Ví Điểm Xanh &amp; Hồ sơ học sinh
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {profile.displayName} · Chi đoàn {profile.className} · {profile.email}
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Đăng xuất
        </button>
      </div>

      {/* Personal Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Số dư hiện tại</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {profile.gp.toLocaleString('vi-VN')} GP
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Tin đã đăng / đã đổi</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {profile.itemsPostedCount} / {profile.itemsClaimedCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Rác tái chế đã nộp</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {profile.wasteSubmittedKg.toFixed(1)} kg
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Đã góp Quỹ Sách</p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {profile.donatedGp.toLocaleString('vi-VN')} GP
          </p>
        </div>
      </div>

      {/* Edit Profile & Vouchers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900">Cập nhật thông tin học sinh</h2>
          <div>
            <label htmlFor="profile-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Họ và tên hiển thị
            </label>
            <input
              id="profile-name"
              type="text"
              required
              maxLength={80}
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            />
          </div>
          <div>
            <label htmlFor="profile-class" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Chi đoàn lớp
            </label>
            <select
              id="profile-class"
              value={editClass}
              onChange={(e) => setEditClass(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            >
              {CLASS_OPTIONS.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60"
          >
            {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </form>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-base font-bold text-slate-900">Mã đổi quà &amp; Chứng nhận đóng góp</h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {myRedemptions.length} giao dịch · {myEcoDrops.length} phiếu EcoDrop
            </span>
          </div>

          {myRedemptions.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Bạn chưa đổi quà Xanh hoặc quyên góp Quỹ Sách. Các mã nhận quà sẽ được lưu và đồng bộ tại đây.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {myRedemptions.map((rec) => (
                <li key={rec.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{rec.title}</p>
                    <p className="text-xs text-slate-500 font-mono">
                      Mã: {rec.voucherCode} · {rec.status === 'completed' ? 'Hoàn tất' : 'Chờ nhận tại Đoàn trường'}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-amber-700 tabular-nums whitespace-nowrap shrink-0">
                    -{rec.costGp} GP
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Admin / Volunteer Station Desk */}
      {isAdmin && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <h2 className="text-lg font-bold text-slate-900">Bàn Trực Trạm Xanh (Quản trị &amp; Tình nguyện viên)</h2>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Tra cứu mã QR để xác thực phiếu cân EcoDrop, bàn giao đồ EduSwap và trao quà Xanh.
              </p>
            </div>

            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedDatabase}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <Database className="w-4 h-4" />
              {seeding
                ? 'Đang khởi tạo...'
                : hasLiveDatabaseData
                ? 'Đồng bộ lại dữ liệu mẫu trường'
                : 'Khởi tạo dữ liệu mẫu trường lên Firestore'}
            </button>
          </div>

          <input
            type="search"
            aria-label="Tìm mã QR hoặc tên học sinh tại Bàn Trực"
            value={adminSearch}
            onChange={(e) => setAdminSearch(e.target.value)}
            placeholder="Nhập mã QR (ECO-TH-..., GL-TH-..., GIFT-...) hoặc tên học sinh / lớp..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Pending EcoDrops */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Phiếu cân EcoDrop ({filteredAdminDrops.length})
              </h3>
              {filteredAdminDrops.length === 0 ? (
                <p className="text-xs text-slate-500">Chưa có phiếu EcoDrop nào.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {filteredAdminDrops.slice(0, 12).map((drop) => (
                    <div key={drop.id} className="p-3 border border-slate-200 rounded-lg text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-900">{drop.receiptCode}</span>
                        <span className="font-mono font-semibold text-emerald-700">+{drop.earnedGp} GP</span>
                      </div>
                      <p className="text-slate-700">
                        {drop.studentName} ({drop.className}) · {drop.amount} {WASTE_RATES[drop.wasteType].unit}{' '}
                        {WASTE_RATES[drop.wasteType].shortLabel}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-slate-500">
                          {drop.status === 'verified'
                            ? 'Đã xác thực'
                            : drop.status === 'rejected'
                            ? 'Đã từ chối'
                            : 'Chờ xác thực'}
                        </span>
                        {drop.status === 'pending' && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busyAdminId === drop.id}
                              onClick={() => handleVerifyDrop(drop.id, 'verified')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-700 text-white font-semibold rounded-md hover:bg-emerald-800"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Duyệt
                            </button>
                            <button
                              type="button"
                              disabled={busyAdminId === drop.id}
                              onClick={() => handleVerifyDrop(drop.id, 'rejected')}
                              className="inline-flex items-center gap-1 px-2 py-1 border border-slate-300 text-slate-700 font-semibold rounded-md hover:bg-slate-50"
                            >
                              <XCircle className="w-3 h-3" />
                              Hủy
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pending EduSwap Claims */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Đơn Chợ Xanh chờ giao ({pendingClaimItems.length})
              </h3>
              {pendingClaimItems.length === 0 ? (
                <p className="text-xs text-slate-500">Không có đơn chờ bàn giao.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {pendingClaimItems.map((it) => (
                    <div key={it.id} className="p-3 border border-slate-200 rounded-lg text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-900">{it.claimCode}</span>
                        <span className="font-mono font-semibold text-emerald-700">{it.gp} GP</span>
                      </div>
                      <p className="font-semibold text-slate-800">{it.title}</p>
                      <p className="text-slate-600">
                        Nhận: {it.claimedByName} ({it.claimedByClass})
                      </p>
                      <button
                        type="button"
                        disabled={busyAdminId === it.id}
                        onClick={() => handleCompleteClaim(it.id)}
                        className="w-full py-1.5 bg-emerald-700 text-white font-semibold rounded-md hover:bg-emerald-800"
                      >
                        Xác nhận đã bàn giao
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pending Gift Vouchers */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                Phiếu đổi quà Xanh ({pendingAdminGifts.length})
              </h3>
              {pendingAdminGifts.length === 0 ? (
                <p className="text-xs text-slate-500">Chưa có phiếu đổi quà nào.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {pendingAdminGifts.slice(0, 12).map((gift) => (
                    <div key={gift.id} className="p-3 border border-slate-200 rounded-lg text-xs space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-slate-900">{gift.voucherCode}</span>
                        <span className="font-mono font-semibold text-amber-700">-{gift.costGp} GP</span>
                      </div>
                      <p className="font-semibold text-slate-800">{gift.title}</p>
                      <p className="text-slate-600">
                        {gift.studentName} ({gift.className})
                      </p>
                      {gift.status === 'pending' ? (
                        <button
                          type="button"
                          disabled={busyAdminId === gift.id}
                          onClick={() => handleCompleteGift(gift.id)}
                          className="w-full py-1.5 bg-emerald-700 text-white font-semibold rounded-md hover:bg-emerald-800"
                        >
                          Xác nhận đã trao quà
                        </button>
                      ) : (
                        <p className="text-emerald-700 font-semibold">Đã trao quà</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
