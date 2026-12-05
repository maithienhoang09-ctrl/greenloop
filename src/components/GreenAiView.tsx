import React, { useRef, useState } from 'react';
import { Camera, Search, Sparkles, ArrowRight, X, BookOpen } from 'lucide-react';
import { SCHOOL_GUIDE_KB, matchSchoolGuide, type GreenAiGuideEntry } from '../lib/domain';

interface GreenAiResult {
  title: string;
  category: string;
  route: 'ecodrop' | 'eduswap' | 'trash';
  action: string;
  estimatedGp: string;
  suggestedGpNumber: number;
  co2Impact: string;
  tip: string;
  source: 'gemini' | 'guide';
}

interface GreenAiViewProps {
  onJumpEcoDrop: () => void;
  onJumpPostItem: (title: string, suggestedGp: number) => void;
}

const QUICK_PROMPTS = [
  { label: 'Ly / chai trà sữa', query: 'chai trà sữa' },
  { label: 'Pin tiểu đã hết', query: 'pin tiểu' },
  { label: 'SGK lớp 11 cũ', query: 'SGK lớp 11' },
  { label: 'Hộp xốp đựng cơm', query: 'hộp xốp' },
  { label: 'Giấy vở / đề cũ', query: 'giấy kiểm tra' },
  { label: 'Máy tính Casio cũ', query: 'casio' },
  { label: 'Đồng phục cũ', query: 'đồng phục' },
];

export function GreenAiView({ onJumpEcoDrop, onJumpPostItem }: GreenAiViewProps) {
  const [queryText, setQueryText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imagePayload, setImagePayload] = useState<{ base64: string; mimeType: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [result, setResult] = useState<GreenAiResult | null>(() => {
    const initial = matchSchoolGuide('chai trà sữa');
    return initial ? { ...initial, source: 'guide' } : null;
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setApiError('Vui lòng chọn ảnh định dạng JPG, PNG hoặc WebP.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setApiError('Ảnh vượt quá 4 MB. Vui lòng chọn ảnh dung lượng nhỏ hơn.');
      return;
    }
    setApiError('');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      setImagePreview(dataUrl);
      setImagePayload({ base64, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreview(null);
    setImagePayload(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const runGeminiAnalysis = async (textOverride?: string) => {
    const targetText = (textOverride ?? queryText).trim();
    if (!targetText && !imagePayload) {
      setApiError('Vui lòng nhập tên vật phẩm hoặc tải lên một bức ảnh để phân tích.');
      return;
    }

    setLoading(true);
    setApiError('');
    try {
      const res = await fetch('/api/greenai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: targetText,
          imageBase64: imagePayload?.base64 || undefined,
          imageMimeType: imagePayload?.mimeType || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setApiError(data?.error || 'Không thể phân tích bằng GreenAI lúc này.');
        return;
      }
      setResult({
        ...data.result,
        source: 'gemini',
      });
    } catch {
      setApiError('Lỗi mạng khi kết nối máy chủ GreenAI. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickGuide = (q: string) => {
    setQueryText(q);
    setApiError('');
    const matched = matchSchoolGuide(q);
    if (matched) {
      setResult({ ...matched, source: 'guide' });
    } else {
      runGeminiAnalysis(q);
    }
  };

  const selectGuideEntry = (entry: GreenAiGuideEntry) => {
    setQueryText(entry.title);
    setApiError('');
    setResult({ ...entry, source: 'guide' });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runGeminiAnalysis();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Trợ lý GreenAI – Phân loại &amp; Định giá Xanh
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Nhập tên đồ vật hoặc chụp ảnh sách cũ, chai nhựa, dụng cụ học tập để nhận hướng dẫn xử lý và ước tính Điểm Xanh chuẩn THPT Thái Hòa.
        </p>
      </div>

      {/* Responsible AI Note */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-600 leading-relaxed">
        <strong className="text-slate-900">Minh bạch AI có trách nhiệm:</strong> Kết quả phân tích hình ảnh và văn bản do GreenAI gợi ý dựa trên quy chuẩn Trạm Xanh THPT Thái Hòa. Quyết định cân thực tế và xác nhận Điểm Xanh luôn do học sinh và Tình nguyện viên Trạm Xanh đối soát.
      </div>

      {/* Main Search & Multimodal Input Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <form onSubmit={handleFormSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                aria-label="Nhập tên món đồ hoặc loại rác cần tra cứu"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                maxLength={400}
                placeholder="VD: hộp sữa giấy, sách ôn thi Vật lý 12, tai nghe hỏng, chai trà sữa..."
                className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600/30 focus:border-emerald-600"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
                id="greenai-photo-upload"
              />
              <label
                htmlFor="greenai-photo-upload"
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
              >
                <Camera className="w-4 h-4" />
                Ảnh vật phẩm
              </label>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                {loading ? 'Đang phân tích...' : 'Phân tích AI'}
              </button>
            </div>
          </div>

          {imagePreview && (
            <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
              <img
                src={imagePreview}
                alt="Ảnh vật phẩm tải lên để phân tích"
                className="w-16 h-16 object-cover rounded-lg border border-slate-200 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800">Đã đính kèm ảnh vật phẩm</p>
                <p className="text-xs text-slate-500">Bấm “Phân tích AI” để nhận diện loại rác hoặc ước tính Điểm Xanh.</p>
              </div>
              <button
                type="button"
                onClick={clearImage}
                aria-label="Gỡ ảnh đã chọn"
                className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-200/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </form>

        {/* Quick Lookup Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1" role="group" aria-label="Tra cứu nhanh theo quy chuẩn trường">
          {QUICK_PROMPTS.map((chip) => (
            <button
              key={chip.query}
              type="button"
              onClick={() => handleQuickGuide(chip.query)}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 rounded-md transition-colors whitespace-nowrap"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {apiError && (
          <div role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {apiError}
          </div>
        )}
      </div>

      {/* Dedicated Single-Elevation Result Card */}
      {loading ? (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4" aria-busy="true">
          <div className="h-4 w-48 bg-slate-200 rounded animate-pulse" />
          <div className="h-6 w-72 bg-slate-200 rounded animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
            <div className="h-14 bg-slate-100 rounded-lg animate-pulse" />
            <div className="h-14 bg-slate-100 rounded-lg animate-pulse" />
          </div>
        </section>
      ) : (
        result && (
          <section
            className="bg-white border border-emerald-200 rounded-xl p-6 space-y-5"
            data-testid="greenai-result"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <p className="text-xs font-medium text-emerald-800">
                  {result.source === 'gemini' ? 'Phân tích bởi GreenAI (Gemini)' : 'Sổ tay phân loại chuẩn THPT Thái Hòa'}
                  <span aria-hidden="true"> · </span>
                  {result.category}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{result.title}</h2>
              </div>

              {result.route === 'ecodrop' && (
                <button
                  type="button"
                  onClick={onJumpEcoDrop}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Khai báo tại Trạm EcoDrop
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {result.route === 'eduswap' && (
                <button
                  type="button"
                  onClick={() => onJumpPostItem(result.title, result.suggestedGpNumber || 50)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Đăng lên Chợ Xanh
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              <div>
                <p className="text-xs font-semibold text-slate-500">Hướng dẫn xử lý tại trường</p>
                <p className="mt-1 text-sm text-slate-800 leading-relaxed">{result.action}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500">Điểm Xanh ước tính</p>
                <p className="mt-1 text-sm font-bold text-emerald-700">{result.estimatedGp}</p>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500">Tác động môi trường</p>
                <p className="mt-1 text-sm text-slate-800 leading-relaxed">{result.co2Impact}</p>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs font-semibold text-slate-500">Mẹo xanh học đường</p>
                <p className="mt-1 text-sm text-slate-800 leading-relaxed">{result.tip}</p>
              </div>
            </div>
          </section>
        )
      )}

      {/* Reference Table */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-emerald-700" />
          <h2 className="text-base font-bold text-slate-900">Bảng tra cứu chuẩn Trạm Xanh THPT Thái Hòa</h2>
        </div>

        <div className="mt-4 divide-y divide-slate-100">
          {SCHOOL_GUIDE_KB.map((entry) => (
            <div key={entry.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-900">{entry.title}</p>
                <p className="text-xs text-slate-500">
                  {entry.category} · {entry.estimatedGp}
                </p>
              </div>
              <button
                type="button"
                onClick={() => selectGuideEntry(entry)}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap self-start sm:self-center"
              >
                Xem chi tiết
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
