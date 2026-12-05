export type WasteType = 'paper' | 'pet' | 'alu' | 'battery';
export type ItemCategory = 'SGK' | 'Sách tham khảo' | 'Đồng phục' | 'Dụng cụ';
export type ItemGrade = 'Khối 10' | 'Khối 11' | 'Khối 12' | 'Chung';
export type ItemCondition = 'Như mới 95%' | 'Còn tốt 85%' | 'Dùng ổn 70%';
export type ItemStatus = 'available' | 'claimed' | 'completed' | 'cancelled';

export interface WasteRate {
  type: WasteType;
  label: string;
  shortLabel: string;
  unit: string;
  gpPerUnit: number;
  co2PerUnit: number;
  kgFactor: number;
  color: string;
}

export const WASTE_RATES: Record<WasteType, WasteRate> = {
  paper: {
    type: 'paper',
    label: 'Giấy vở / Sách báo cũ',
    shortLabel: 'Giấy vở cũ',
    unit: 'kg',
    gpPerUnit: 10,
    co2PerUnit: 1.5,
    kgFactor: 1,
    color: '#059669',
  },
  pet: {
    type: 'pet',
    label: 'Chai nhựa PET sạch',
    shortLabel: 'Nhựa PET sạch',
    unit: 'kg',
    gpPerUnit: 15,
    co2PerUnit: 2.2,
    kgFactor: 1,
    color: '#0D9488',
  },
  alu: {
    type: 'alu',
    label: 'Lon nhôm nước giải khát',
    shortLabel: 'Lon nhôm',
    unit: 'kg',
    gpPerUnit: 25,
    co2PerUnit: 4.5,
    kgFactor: 1,
    color: '#0284C7',
  },
  battery: {
    type: 'battery',
    label: 'Pin cũ thu gom an toàn',
    shortLabel: 'Pin cũ (quy đổi)',
    unit: 'viên',
    gpPerUnit: 5,
    co2PerUnit: 0.4,
    kgFactor: 0.03,
    color: '#D97706',
  },
};

export const CLASS_OPTIONS = [
  '10A1', '10A2', '10A3', '10A4', '10A5',
  '11A1', '11A2', '11A3', '11A4', '11A5',
  '12A1', '12A2', '12A3', '12A4', '12A5',
  'Đoàn trường / GV',
] as const;

export const CATEGORY_SUGGESTED_GP: Record<ItemCategory, number> = {
  'SGK': 45,
  'Sách tham khảo': 50,
  'Đồng phục': 65,
  'Dụng cụ': 60,
};

export const POST_BONUS_GP = 15;
export const WELCOME_BONUS_GP = 120;
export const BOOK_FUND_GP_PER_SET = 100;

export interface RewardOption {
  id: string;
  title: string;
  cost: number;
  desc: string;
  stockNote: string;
}

export const REWARDS: RewardOption[] = [
  {
    id: 'rw1',
    title: 'Sổ tay giấy tái chế Thái Hòa',
    cost: 40,
    desc: 'Bìa kraft thân thiện môi trường, 120 trang kẻ ngang.',
    stockNote: 'Nhận tại phòng Đoàn trường',
  },
  {
    id: 'rw2',
    title: 'Bút bi vỏ tre khắc tên',
    cost: 25,
    desc: 'Giảm 80% nhựa so với bút bi thông thường, ngòi 0.5mm.',
    stockNote: 'Nhận tại Trạm Xanh',
  },
  {
    id: 'rw3',
    title: 'Túi vải Canvas GreenLoop',
    cost: 80,
    desc: 'Vải dày chịu lực, đựng vừa sách vở A4 đi học thêm.',
    stockNote: 'Số lượng có hạn theo học kỳ',
  },
  {
    id: 'rw4',
    title: 'Chứng nhận Đại sứ Xanh',
    cost: 60,
    desc: 'Ghi nhận điểm rèn luyện tích cực của Đoàn trường THPT Thái Hòa.',
    stockNote: 'Xác nhận cuối học kỳ',
  },
];

export interface GreenAiGuideEntry {
  id: string;
  keywords: string[];
  title: string;
  category: string;
  route: 'ecodrop' | 'eduswap' | 'trash';
  action: string;
  estimatedGp: string;
  suggestedGpNumber: number;
  co2Impact: string;
  tip: string;
}

export const SCHOOL_GUIDE_KB: GreenAiGuideEntry[] = [
  {
    id: 'kb-milktea',
    keywords: ['trà sữa', 'ly nhựa', 'ống hút', 'cốc nhựa'],
    title: 'Ly / Chai trà sữa nhựa',
    category: 'Tái chế có điều kiện (Nhựa PP/PET)',
    route: 'ecodrop',
    action: 'Đổ bỏ phần nước thừa, tráng sạch nước lọc, bỏ riêng ống hút vào thùng rác thường; phần ly sạch nộp tại Trạm EcoDrop.',
    estimatedGp: '15 GP / kg (nhóm nhựa sạch)',
    suggestedGpNumber: 0,
    co2Impact: '~2.2 kg CO₂ / kg nhựa tái chế',
    tip: 'Mang bình cá nhân khi mua nước ở căn-tin để giảm rác nhựa dùng 1 lần.',
  },
  {
    id: 'kb-battery',
    keywords: ['pin', 'pin tiểu', 'pin cũ', 'ắc quy nhỏ'],
    title: 'Pin cũ đã qua sử dụng',
    category: 'Rác thải nguy hại – Thu gom riêng',
    route: 'ecodrop',
    action: 'TUYỆT ĐỐI không bỏ vào thùng rác lớp hay đốt. Mang tới hộp thu gom pin an toàn tại Trạm Xanh THPT Thái Hòa để chuyển đơn vị xử lý chuẩn.',
    estimatedGp: '5 GP / viên pin',
    suggestedGpNumber: 0,
    co2Impact: 'Ngăn ô nhiễm đất & nguồn nước ngầm từ kim loại nặng',
    tip: 'Ưu tiên pin sạc dùng nhiều lần cho máy tính cầm tay hoặc chuột máy tính.',
  },
  {
    id: 'kb-sgk',
    keywords: ['sgk', 'sách giáo khoa', 'sách lớp', 'chân trời sáng tạo', 'toán', 'ngữ văn'],
    title: 'Sách giáo khoa cũ còn nguyên vẹn',
    category: 'Trao đổi trên Chợ Xanh EduSwap',
    route: 'eduswap',
    action: 'Xóa ghi chú bút chì nhẹ, lau sạch bìa và đăng lên Chợ Xanh EduSwap hoặc tặng trực tiếp vào Quỹ Sách Tiếp Sức.',
    estimatedGp: '35 – 65 GP / bộ (thưởng thêm +15 GP khi đăng bài)',
    suggestedGpNumber: 50,
    co2Impact: 'Tiết kiệm ~1.8 kg CO₂ sản xuất giấy mới / bộ sách',
    tip: 'Bọc sách từ đầu năm giúp sách giữ được độ mới trên 90% cho khóa sau.',
  },
  {
    id: 'kb-foam',
    keywords: ['hộp xốp', 'xốp', 'đựng cơm'],
    title: 'Hộp xốp đựng thức ăn',
    category: 'Rác thải khó tái chế (Rác thường)',
    route: 'trash',
    action: 'Hộp xốp dính dầu mỡ không thuộc diện thu mua tái chế tại Trạm EcoDrop. Gạt sạch thức ăn thừa và bỏ vào thùng rác vô cơ.',
    estimatedGp: '0 GP (Không nhận tái chế)',
    suggestedGpNumber: 0,
    co2Impact: 'Giảm rác khó phân hủy bằng cách hạn chế sử dụng',
    tip: 'Mang hộp cơm cá nhân từ nhà giúp tiết kiệm tiền hộp và bảo vệ sức khỏe.',
  },
  {
    id: 'kb-paper',
    keywords: ['giấy', 'vở', 'đề', 'kiểm tra', 'báo', 'carton', 'bìa'],
    title: 'Giấy vở cũ, đề cương, bìa carton',
    category: 'Tái chế loại 1 (Giấy sạch)',
    route: 'ecodrop',
    action: 'Gỡ bỏ ghim bấm kim loại hoặc bìa nhựa cứng, buộc thành xấp gọn và cân tại Trạm EcoDrop giờ ra chơi.',
    estimatedGp: '10 GP / kg giấy',
    suggestedGpNumber: 0,
    co2Impact: '~1.5 kg CO₂ / kg giấy tái chế',
    tip: 'Giữ lại các tờ giấy một mặt còn trắng để làm giấy nháp ôn thi.',
  },
  {
    id: 'kb-casio',
    keywords: ['casio', 'máy tính', 'bút', 'thước', 'compa', 'dụng cụ'],
    title: 'Máy tính cầm tay & Dụng cụ học tập',
    category: 'Trao đổi Chợ Xanh EduSwap',
    route: 'eduswap',
    action: 'Kiểm tra máy tính còn lên nguồn và rõ màn hình, lau sạch rồi đăng lên EduSwap để các bạn khối dưới đổi bằng Điểm Xanh.',
    estimatedGp: '40 – 120 GP tùy tình trạng (+15 GP thưởng đăng)',
    suggestedGpNumber: 90,
    co2Impact: 'Kéo dài vòng đời thiết bị điện tử học đường',
    tip: 'Nếu máy tính hỏng hẳn, mang tới điểm thu hồi rác điện tử chứ không vứt thùng rác.',
  },
  {
    id: 'kb-uniform',
    keywords: ['đồng phục', 'áo dài', 'áo thể dục', 'quần tây', 'áo trắng'],
    title: 'Đồng phục & Áo dài học sinh',
    category: 'Trao đổi Chợ Xanh EduSwap',
    route: 'eduswap',
    action: 'Giặt sạch, ủi phẳng và ghi rõ size/chiều cao phù hợp khi đăng lên Chợ Xanh hoặc gửi Ban Chấp hành Đoàn trường.',
    estimatedGp: '45 – 80 GP / bộ (+15 GP thưởng đăng)',
    suggestedGpNumber: 60,
    co2Impact: 'Tiết kiệm ~3.5 kg CO₂ dệt may / bộ đồ',
    tip: 'Cuối năm học lớp 12 là thời điểm lý tưởng nhất để tặng lại đồng phục cho khóa lớp 10.',
  },
  {
    id: 'kb-can',
    keywords: ['lon', 'nhôm', 'nước ngọt', 'chai pet', 'chai nhựa', 'suối'],
    title: 'Chai nhựa PET & Lon nhôm nước giải khát',
    category: 'Tái chế giá trị cao',
    route: 'ecodrop',
    action: 'Đổ hết nước, súc nhẹ và bóp dẹp chai/lon để tiết kiệm thể tích trước khi bỏ vào túi mang đến Trạm EcoDrop.',
    estimatedGp: '15 GP/kg (nhựa PET) · 25 GP/kg (lon nhôm)',
    suggestedGpNumber: 0,
    co2Impact: '2.2 – 4.5 kg CO₂ / kg vật liệu',
    tip: 'Tích lũy chung cả tổ/lớp để cuối tuần nộp một lần sẽ tăng điểm Chi đoàn rất nhanh.',
  },
];

export interface EcoDropCalculation {
  earnedGp: number;
  savedCo2: number;
  weightKg: number;
  unit: string;
}

export function calculateEcoDrop(type: WasteType, rawAmount: number): EcoDropCalculation {
  const rate = WASTE_RATES[type];
  const amount = Number.isFinite(rawAmount) ? Math.max(0, Math.min(500, rawAmount)) : 0;
  const earnedGp = amount > 0 ? Math.max(1, Math.round(amount * rate.gpPerUnit)) : 0;
  const savedCo2 = Number((amount * rate.co2PerUnit).toFixed(2));
  const weightKg = Number((amount * rate.kgFactor).toFixed(2));
  return {
    earnedGp,
    savedCo2,
    weightKg,
    unit: rate.unit,
  };
}

export function calculateBookFundProgress(fundGp: number, targetGp: number) {
  const safeFund = Math.max(0, fundGp);
  const safeTarget = Math.max(1, targetGp);
  const booksFunded = Math.floor(safeFund / BOOK_FUND_GP_PER_SET);
  const targetBooks = Math.floor(safeTarget / BOOK_FUND_GP_PER_SET);
  const percent = Math.min(100, Math.round((safeFund / safeTarget) * 100));
  return { booksFunded, targetBooks, percent };
}

export function matchSchoolGuide(queryText: string): GreenAiGuideEntry | null {
  const normalized = queryText.trim().toLowerCase();
  if (!normalized) return null;
  return (
    SCHOOL_GUIDE_KB.find((entry) =>
      entry.keywords.some((kw) => normalized.includes(kw) || kw.includes(normalized))
    ) ?? null
  );
}

export interface MarketplaceItemRecord {
  id: string;
  title: string;
  category: ItemCategory;
  grade: ItemGrade;
  condition: ItemCondition;
  gp: number;
  desc: string;
  ownerId: string;
  ownerName: string;
  ownerClass: string;
  status: ItemStatus;
  claimedBy: string;
  claimedByName: string;
  claimedByClass: string;
  claimCode: string;
  visibility: 'school';
  createdAtMs?: number;
}

export interface MarketplaceFilterOptions {
  query: string;
  category: 'Tất cả' | ItemCategory;
  grade: 'Tất cả' | ItemGrade;
  statusFilter: 'all' | 'available' | 'mine';
  currentUid?: string | null;
}

export function filterMarketplaceItems(
  items: MarketplaceItemRecord[],
  opts: MarketplaceFilterOptions
): MarketplaceItemRecord[] {
  const q = opts.query.trim().toLowerCase();
  return items.filter((item) => {
    if (item.status === 'cancelled') return false;
    if (opts.statusFilter === 'available' && item.status !== 'available') return false;
    if (opts.statusFilter === 'mine') {
      if (!opts.currentUid) return false;
      if (item.ownerId !== opts.currentUid && item.claimedBy !== opts.currentUid) return false;
    }
    if (opts.category !== 'Tất cả' && item.category !== opts.category) return false;
    if (opts.grade !== 'Tất cả' && item.grade !== opts.grade) return false;
    if (q) {
      const hay = `${item.title} ${item.desc} ${item.category} ${item.ownerName} ${item.ownerClass} ${item.claimCode}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface ItemFormInput {
  title: string;
  category: ItemCategory;
  grade: ItemGrade;
  condition: ItemCondition;
  gp: number;
  desc: string;
}

export function validateItemInput(input: ItemFormInput): { ok: true; value: ItemFormInput } | { ok: false; error: string } {
  const title = input.title.trim().slice(0, 120);
  const desc = input.desc.trim().slice(0, 400);
  if (title.length < 3) {
    return { ok: false, error: 'Tên vật phẩm cần tối thiểu 3 ký tự.' };
  }
  if (!Number.isFinite(input.gp) || input.gp < 10 || input.gp > 500) {
    return { ok: false, error: 'Điểm Xanh đề xuất phải từ 10 đến 500 GP.' };
  }
  return {
    ok: true,
    value: {
      ...input,
      title,
      desc: desc || 'Đồ dùng học tập sạch đẹp, sẵn sàng trao đổi tại Trạm Xanh THPT Thái Hòa.',
      gp: Math.round(input.gp),
    },
  };
}

export function generateVerificationCode(prefix: 'GL-TH' | 'ECO-TH' | 'GIFT' | 'FUND'): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

export interface QrMatrixCell {
  r: number;
  c: number;
  isCorner: boolean;
}

export function buildDeterministicQrMatrix(seedText: string, size = 9): QrMatrixCell[] {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const cells: QrMatrixCell[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isCorner =
        (r < 3 && c < 3) ||
        (r < 3 && c >= size - 3) ||
        (r >= size - 3 && c < 3);
      const bit = ((hash >>> ((r * size + c) % 28)) & 1) === 1;
      if (isCorner || bit) {
        cells.push({ r, c, isCorner });
      }
    }
  }
  return cells;
}

export function sortClassLeaderboard<T extends { points: number; name: string }>(classes: T[]): T[] {
  return [...classes].sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
}
