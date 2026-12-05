import React, { useMemo, useState } from 'react';
import { Plus, Search, X, CheckCircle2, RotateCcw } from 'lucide-react';
import {
  CATEGORY_SUGGESTED_GP,
  filterMarketplaceItems,
  POST_BONUS_GP,
  type ItemCategory,
  type ItemCondition,
  type ItemGrade,
  type MarketplaceItemRecord,
} from '../lib/domain';
import {
  cancelOwnItem,
  claimMarketplaceItem,
  markItemHandoverCompleted,
  postMarketplaceItem,
  releaseItemClaim,
} from '../lib/firestoreService';
import { formatFriendlyFirestoreError } from '../lib/firebase';
import { useGreenLoop } from '../context/GreenLoopContext';
import { QrCodeSvg } from './QrCodeSvg';

const CATEGORIES: Array<'Tất cả' | ItemCategory> = [
  'Tất cả',
  'SGK',
  'Sách tham khảo',
  'Đồng phục',
  'Dụng cụ',
];

const GRADES: Array<'Tất cả' | ItemGrade> = ['Tất cả', 'Khối 10', 'Khối 11', 'Khối 12', 'Chung'];

interface EduSwapViewProps {
  prefillTitle?: string;
  prefillGp?: number;
  onClearPrefill?: () => void;
}

export function EduSwapView({ prefillTitle, prefillGp, onClearPrefill }: EduSwapViewProps) {
  const {
    user,
    profile,
    items,
    schoolStats,
    hasLiveStatsDoc,
    signInWithGoogle,
    pushToast,
  } = useGreenLoop();

  const [queryText, setQueryText] = useState('');
  const [category, setCategory] = useState<'Tất cả' | ItemCategory>('Tất cả');
  const [grade, setGrade] = useState<'Tất cả' | ItemGrade>('Tất cả');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'mine'>('all');

  const [postOpen, setPostOpen] = useState(Boolean(prefillTitle));
  const [titleInput, setTitleInput] = useState(prefillTitle || '');
  const [catInput, setCatInput] = useState<ItemCategory>('SGK');
  const [gradeInput, setGradeInput] = useState<ItemGrade>('Khối 11');
  const [condInput, setCondInput] = useState<ItemCondition>('Như mới 95%');
  const [gpInput, setGpInput] = useState(prefillGp && prefillGp >= 10 ? prefillGp : 45);
  const [descInput, setDescInput] = useState('');
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState('');

  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [claimSuccess, setClaimSuccess] = useState<{ title: string; code: string; gp: number } | null>(null);

  const filteredItems = useMemo(
    () =>
      filterMarketplaceItems(items, {
        query: queryText,
        category,
        grade,
        statusFilter,
        currentUid: user?.uid ?? null,
      }),
    [items, queryText, category, grade, statusFilter, user?.uid]
  );

  const openPostModal = () => {
    if (!user || !profile) {
      signInWithGoogle();
      return;
    }
    setPostError('');
    setPostOpen(true);
  };

  const closePostModal = () => {
    setPostOpen(false);
    setPostError('');
    onClearPrefill?.();
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) {
      signInWithGoogle();
      return;
    }
    setPosting(true);
    setPostError('');
    try {
      await postMarketplaceItem(profile, {
        title: titleInput,
        category: catInput,
        grade: gradeInput,
        condition: condInput,
        gp: Number(gpInput),
        desc: descInput,
      });
      pushToast(`Đăng vật phẩm thành công! Ví của bạn nhận thưởng +${POST_BONUS_GP} GP.`, 'success');
      setTitleInput('');
      setDescInput('');
      setGpInput(CATEGORY_SUGGESTED_GP[catInput]);
      closePostModal();
    } catch (err) {
      const msg = err instanceof Error ? err.message : formatFriendlyFirestoreError(err);
      setPostError(msg.startsWith('{') ? formatFriendlyFirestoreError(err) : msg);
    } finally {
      setPosting(false);
    }
  };

  const handleClaim = async (item: MarketplaceItemRecord) => {
    if (!user || !profile) {
      signInWithGoogle();
      return;
    }
    setBusyItemId(item.id);
    try {
      const code = await claimMarketplaceItem(profile, item, schoolStats, hasLiveStatsDoc);
      setClaimSuccess({ title: item.title, code, gp: item.gp });
      pushToast(`Đặt đổi "${item.title}" thành công (-${item.gp} GP).`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : formatFriendlyFirestoreError(err);
      pushToast(msg.startsWith('{') ? formatFriendlyFirestoreError(err) : msg, 'error');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleRelease = async (item: MarketplaceItemRecord) => {
    if (!profile) return;
    setBusyItemId(item.id);
    try {
      await releaseItemClaim(profile, item);
      pushToast(`Đã hủy giữ chỗ "${item.title}" và hoàn lại +${item.gp} GP vào ví.`, 'info');
    } catch (err) {
      pushToast(formatFriendlyFirestoreError(err), 'error');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleCompleteHandover = async (item: MarketplaceItemRecord) => {
    setBusyItemId(item.id);
    try {
      await markItemHandoverCompleted(item.id);
      pushToast(`Đã xác nhận bàn giao xong "${item.title}".`, 'success');
    } catch (err) {
      pushToast(formatFriendlyFirestoreError(err), 'error');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleCancelOwn = async (item: MarketplaceItemRecord) => {
    setBusyItemId(item.id);
    try {
      await cancelOwnItem(item.id);
      pushToast(`Đã gỡ tin "${item.title}" khỏi Chợ Xanh.`, 'info');
    } catch (err) {
      pushToast(formatFriendlyFirestoreError(err), 'error');
    } finally {
      setBusyItemId(null);
    }
  };

  const statusText = (item: MarketplaceItemRecord) => {
    if (item.status === 'completed') return 'Đã bàn giao';
    if (item.status === 'claimed') return `Đã giữ chỗ (${item.claimCode})`;
    return item.condition;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Chợ Xanh Học Đường (EduSwap)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Trao đổi SGK, đồng phục, dụng cụ học tập bằng Điểm Xanh (GP) — đồng bộ trực tiếp toàn trường.
          </p>
        </div>

        <button
          type="button"
          onClick={openPostModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Đăng đồ cũ (+{POST_BONUS_GP} GP)
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Tìm vật phẩm trên Chợ Xanh"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Tìm nhanh: SGK Toán 11, Casio, đồng phục, ĐGNL, mã GL-TH..."
              className="w-full pl-10 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label="Lọc theo khối lớp"
              value={grade}
              onChange={(e) => setGrade(e.target.value as 'Tất cả' | ItemGrade)}
              className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g === 'Tất cả' ? 'Tất cả khối' : g}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg" role="group" aria-label="Trạng thái tin đăng">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tất cả
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('available')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === 'available' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Còn hàng
              </button>
              {user && (
                <button
                  type="button"
                  onClick={() => setStatusFilter('mine')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    statusFilter === 'mine' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Của tôi
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto" role="tablist" aria-label="Danh mục vật phẩm">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          {items.length === 0 ? (
            <>
              <p className="text-sm font-semibold text-slate-800">Chợ Xanh chưa có vật phẩm nào</p>
              <p className="mt-1 text-sm text-slate-500">
                Đăng SGK, đồng phục hoặc dụng cụ học tập cũ đầu tiên của trường để nhận thưởng +{POST_BONUS_GP} GP.
              </p>
              <div className="mt-4 flex items-center justify-center">
                <button
                  type="button"
                  onClick={openPostModal}
                  className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                >
                  Đăng vật phẩm đầu tiên
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-slate-800">Không tìm thấy vật phẩm phù hợp bộ lọc</p>
              <p className="mt-1 text-sm text-slate-500">
                Thử đổi từ khóa tìm kiếm, chọn danh mục khác hoặc đăng đồ học tập của bạn lên Chợ Xanh.
              </p>
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setQueryText('');
                    setCategory('Tất cả');
                    setGrade('Tất cả');
                    setStatusFilter('all');
                  }}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Xóa bộ lọc
                </button>
                <button
                  type="button"
                  onClick={openPostModal}
                  className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                >
                  Đăng vật phẩm mới
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="marketplace-grid">
          {filteredItems.map((item) => {
            const isOwner = Boolean(user && item.ownerId === user.uid);
            const isClaimant = Boolean(user && item.claimedBy === user.uid);
            const isBusy = busyItemId === item.id;

            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500">
                    <span className="font-semibold text-emerald-700">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.grade}</span>
                    <span aria-hidden="true">·</span>
                    <span className={item.status === 'claimed' ? 'text-amber-700 font-medium' : item.status === 'completed' ? 'text-slate-600 font-medium' : ''}>
                      {statusText(item)}
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {item.desc}
                  </p>
                  <p className="mt-3 text-xs text-slate-500">
                    Người đăng: <span className="font-medium text-slate-700">{item.ownerName}</span> ({item.ownerClass})
                  </p>
                  {item.status === 'claimed' && item.claimedByName && (
                    <p className="mt-1 text-xs text-amber-800">
                      Người giữ chỗ: {item.claimedByName} ({item.claimedByClass})
                    </p>
                  )}
                </div>

                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="font-mono text-base font-bold text-emerald-700 tabular-nums">
                    {item.gp} GP
                  </span>

                  <div className="flex items-center gap-2">
                    {item.status === 'available' && !isOwner && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleClaim(item)}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
                      >
                        {isBusy ? 'Đang xử lý...' : 'Đổi bằng Điểm Xanh'}
                      </button>
                    )}

                    {item.status === 'available' && isOwner && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleCancelOwn(item)}
                        className="px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                      >
                        Gỡ tin của tôi
                      </button>
                    )}

                    {item.status === 'claimed' && isClaimant && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setClaimSuccess({
                              title: item.title,
                              code: item.claimCode,
                              gp: item.gp,
                            })
                          }
                          className="px-3 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap"
                        >
                          Xem mã QR
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRelease(item)}
                          aria-label={`Hủy giữ chỗ ${item.title}`}
                          className="p-2 text-slate-600 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
                          title="Hủy giữ chỗ & hoàn GP"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    {item.status === 'claimed' && isOwner && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleCompleteHandover(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đã trao đồ
                      </button>
                    )}

                    {item.status === 'claimed' && !isOwner && !isClaimant && (
                      <span className="text-xs font-medium text-slate-500">Đã có bạn giữ chỗ</span>
                    )}

                    {item.status === 'completed' && (
                      <span className="text-xs font-medium text-emerald-700">Hoàn tất trao đổi</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Post Item Modal */}
      {postOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-item-title"
        >
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4">
              <h2 id="post-item-title" className="text-lg font-bold text-slate-900">
                Đăng đồ học tập lên Chợ Xanh
              </h2>
              <button
                type="button"
                onClick={closePostModal}
                aria-label="Đóng hộp thoại đăng đồ"
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="post-title" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Tên vật phẩm
                </label>
                <input
                  id="post-title"
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder="VD: Bộ SGK Ngữ văn 11 Chân trời sáng tạo"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="post-category" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Danh mục
                  </label>
                  <select
                    id="post-category"
                    value={catInput}
                    onChange={(e) => {
                      const next = e.target.value as ItemCategory;
                      setCatInput(next);
                      setGpInput(CATEGORY_SUGGESTED_GP[next]);
                    }}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  >
                    <option value="SGK">SGK</option>
                    <option value="Sách tham khảo">Sách tham khảo</option>
                    <option value="Đồng phục">Đồng phục</option>
                    <option value="Dụng cụ">Dụng cụ</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="post-grade" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Khối lớp
                  </label>
                  <select
                    id="post-grade"
                    value={gradeInput}
                    onChange={(e) => setGradeInput(e.target.value as ItemGrade)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  >
                    <option value="Khối 10">Khối 10</option>
                    <option value="Khối 11">Khối 11</option>
                    <option value="Khối 12">Khối 12</option>
                    <option value="Chung">Dùng chung</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="post-condition" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Tình trạng
                  </label>
                  <select
                    id="post-condition"
                    value={condInput}
                    onChange={(e) => setCondInput(e.target.value as ItemCondition)}
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  >
                    <option value="Như mới 95%">Như mới 95%</option>
                    <option value="Còn tốt 85%">Còn tốt 85%</option>
                    <option value="Dùng ổn 70%">Dùng ổn 70%</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="post-gp" className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Điểm Xanh đề xuất (10–500 GP)
                  </label>
                  <input
                    id="post-gp"
                    type="number"
                    min={10}
                    max={500}
                    step={5}
                    required
                    value={gpInput}
                    onChange={(e) => setGpInput(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="post-desc" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Mô tả ngắn
                </label>
                <textarea
                  id="post-desc"
                  rows={3}
                  maxLength={400}
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  placeholder="VD: Sách đã bọc bìa sạch đẹp, không viết vẽ bậy, hẹn giao giờ ra chơi..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
                />
              </div>

              {postError && (
                <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {postError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closePostModal}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={posting}
                  className="px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors disabled:opacity-60"
                >
                  {posting ? 'Đang đăng...' : `Đăng lên Chợ Xanh (+${POST_BONUS_GP} GP)`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Claim QR Modal */}
      {claimSuccess && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="claim-modal-title"
        >
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-xl text-center">
            <div className="flex items-center justify-between">
              <h2 id="claim-modal-title" className="text-lg font-bold text-slate-900">
                Phiếu nhận đồ Trạm Xanh
              </h2>
              <button
                type="button"
                onClick={() => setClaimSuccess(null)}
                aria-label="Đóng phiếu nhận đồ"
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-900">{claimSuccess.title}</p>
            <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
              Đã trừ {claimSuccess.gp} GP từ ví Điểm Xanh
            </p>

            <div className="my-5 inline-block p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <QrCodeSvg code={claimSuccess.code} size={148} />
            </div>

            <p className="font-mono text-lg font-bold text-emerald-700 tracking-wide">
              {claimSuccess.code}
            </p>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Đưa mã này cho Tình nguyện viên tại <strong>Trạm Xanh THPT Thái Hòa</strong> (giờ ra chơi Thứ 3 &amp; Thứ 6) để đối soát và nhận vật phẩm.
            </p>

            <button
              type="button"
              onClick={() => setClaimSuccess(null)}
              className="mt-5 w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
            >
              Đã lưu mã
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
