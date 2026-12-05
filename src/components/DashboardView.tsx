import { ArrowRight, BookOpen, Recycle, Sparkles, Trophy } from 'lucide-react';
import { calculateBookFundProgress, WASTE_RATES } from '../lib/domain';
import { useGreenLoop } from '../context/GreenLoopContext';

export type AppView = 'dashboard' | 'eduswap' | 'ecodrop' | 'greenai' | 'community' | 'profile';

interface DashboardViewProps {
  onNavigate: (view: AppView) => void;
}

export function DashboardView({ onNavigate }: DashboardViewProps) {
  const { schoolStats, activities, user, profile, signingIn, signInWithGoogle } = useGreenLoop();

  const fundProgress = calculateBookFundProgress(schoolStats.fundGp, schoolStats.fundTargetGp);

  const materialRows = [
    { key: 'paper', label: WASTE_RATES.paper.shortLabel, val: schoolStats.paperKg, color: WASTE_RATES.paper.color },
    { key: 'pet', label: WASTE_RATES.pet.shortLabel, val: schoolStats.petKg, color: WASTE_RATES.pet.color },
    { key: 'alu', label: WASTE_RATES.alu.shortLabel, val: schoolStats.aluKg, color: WASTE_RATES.alu.color },
    { key: 'battery', label: WASTE_RATES.battery.shortLabel, val: schoolStats.batteryKg, color: WASTE_RATES.battery.color },
  ];
  const hasAnyWaste = schoolStats.wasteKg > 0;
  const maxMaterialKg = Math.max(...materialRows.map((m) => m.val), 1);

  return (
    <div className="space-y-8">
      {/* Primary Hero Anchor */}
      <section className="rounded-2xl bg-emerald-950 text-white p-7 sm:p-9 border border-emerald-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-medium text-emerald-300">
              Trường THPT Thái Hòa · Năm học 2026–2027 · Đồng bộ thời gian thực
            </p>
            <h1 className="mt-2.5 text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight text-white max-w-2xl">
              Đổi sách cũ và rác tái chế lấy Điểm Xanh tại học đường
            </h1>
            <p className="mt-3.5 text-sm sm:text-base text-emerald-100/90 max-w-2xl leading-relaxed">
              Kết nối học sinh toàn trường trao đổi sách giáo khoa, đồng phục, dụng cụ học tập không dùng tiền mặt và ghi nhận rác tái chế tại Trạm EcoDrop giờ ra chơi — chung tay gây Quỹ Sách Tiếp Sức.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('eduswap')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-white text-emerald-950 rounded-lg hover:bg-emerald-50 transition-colors whitespace-nowrap shrink-0"
              >
                Khám phá Chợ Xanh
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('ecodrop')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-900/70 border border-emerald-700 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0"
              >
                Ghi nhận tái chế
              </button>
              {!user && (
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={signInWithGoogle}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-emerald-200 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {signingIn ? 'Đang mở đăng nhập...' : 'Đăng nhập Google để đồng bộ ví GP'}
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-emerald-800/80 pt-5 lg:pt-0 lg:pl-7">
            <p className="text-xs text-emerald-300 font-medium">
              {profile ? `Ví Điểm Xanh · ${profile.className}` : 'Quỹ Sách Tiếp Sức toàn trường'}
            </p>
            <div className="mt-1.5 font-mono text-3xl sm:text-4xl font-bold tabular-nums text-white">
              {profile ? `${profile.gp.toLocaleString('vi-VN')} GP` : `${schoolStats.fundGp.toLocaleString('vi-VN')} GP`}
            </div>
            <p className="mt-1 text-xs text-emerald-200/85">
              {profile
                ? `${profile.displayName} · Đã đăng ${profile.itemsPostedCount} món · Nộp ${profile.wasteSubmittedKg.toFixed(1)} kg`
                : 'Dữ liệu thực tế cập nhật trực tiếp từ Firestore khi học sinh tham gia'}
            </p>
            <div className="mt-4 flex items-center gap-4 text-xs text-emerald-200">
              <button
                type="button"
                onClick={() => onNavigate('greenai')}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Hỏi Trợ lý GreenAI
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('community')}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <Trophy className="w-3.5 h-3.5" />
                BXH Chi đoàn
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4-column KPI strip */}
      <section aria-label="Chỉ số tác động toàn trường" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">SGK &amp; đồ dùng đã trao đổi</p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums" data-testid="kpi-items">
            {schoolStats.itemsExchanged.toLocaleString('vi-VN')}
          </p>
          <p className="mt-1.5 text-xs text-emerald-700 font-medium">Giao dịch thực tế qua EduSwap</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Rác tái chế thu gom</p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums" data-testid="kpi-waste">
            {schoolStats.wasteKg.toFixed(1)} kg
          </p>
          <p className="mt-1.5 text-xs text-slate-600">Giấy vở · Chai PET · Lon nhôm · Pin cũ</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Lượng CO₂ giảm phát thải</p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums" data-testid="kpi-co2">
            {schoolStats.co2Kg.toFixed(1)} kg
          </p>
          <p className="mt-1.5 text-xs text-emerald-700 font-medium">
            {schoolStats.co2Kg > 0
              ? `Tương đương ~${Math.max(1, Math.round(schoolStats.co2Kg / 21))} cây xanh trưởng thành`
              : 'Tính tự động từ phiếu EcoDrop'}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Quỹ Sách Tiếp Sức</p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums" data-testid="kpi-fund">
            {fundProgress.booksFunded} bộ
          </p>
          <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
            {schoolStats.fundGp.toLocaleString('vi-VN')} / {schoolStats.fundTargetGp.toLocaleString('vi-VN')} GP ({fundProgress.percent}%)
          </p>
        </div>
      </section>

      {/* Material Breakdown + Live Activity Feed */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-base font-bold text-slate-900">
                Cơ cấu vật liệu tái chế tại Trạm Xanh
              </h2>
              <span className="text-xs text-slate-500 whitespace-nowrap">Dữ liệu thời gian thực</span>
            </div>

            <div className="mt-6 space-y-4">
              {materialRows.map((item) => {
                const widthPct = item.val > 0 ? Math.max(4, Math.round((item.val / maxMaterialKg) * 100)) : 0;
                return (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">{item.label}</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {item.val.toFixed(1)} kg
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${widthPct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {!hasAnyWaste && (
              <p className="mt-4 text-xs text-slate-500">
                Chưa có lượt nộp rác tái chế nào được ghi nhận. Hãy khai báo lần nộp đầu tiên tại Trạm EcoDrop.
              </p>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span>Trạm Xanh mở cửa giờ ra chơi Thứ 3 &amp; Thứ 6 tại sân trường</span>
            <button
              type="button"
              onClick={() => onNavigate('ecodrop')}
              className="font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              <Recycle className="w-3.5 h-3.5" />
              Khai báo nộp rác
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-base font-bold text-slate-900">Hoạt động xanh gần đây</h2>
              <button
                type="button"
                onClick={() => onNavigate('community')}
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
              >
                Xem BXH lớp
              </button>
            </div>

            {activities.length === 0 ? (
              <div className="mt-6 py-8 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/70 px-4">
                <p className="text-sm font-semibold text-slate-700">Chưa có hoạt động nào</p>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Mọi lượt đăng SGK, đổi đồ, nộp rác EcoDrop và đóng góp Quỹ Sách của học sinh sẽ hiện trực tiếp tại đây.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100" data-testid="activity-feed">
                {activities.slice(0, 6).map((act) => (
                  <li key={act.id} className="py-3 flex items-start justify-between gap-3 text-sm">
                    <span className="text-slate-700 leading-snug">{act.text}</span>
                    <span
                      className={`font-mono text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums ${
                        act.type === 'plus' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {act.delta}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Mỗi 100 GP góp quỹ = 1 bộ SGK mới</span>
            <button
              type="button"
              onClick={() => onNavigate('eduswap')}
              className="font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Chợ Xanh
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
