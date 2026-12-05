import type { MarketplaceItemRecord } from './domain';

export interface SchoolStatsDoc {
  itemsExchanged: number;
  wasteKg: number;
  co2Kg: number;
  fundGp: number;
  fundTargetGp: number;
  paperKg: number;
  petKg: number;
  aluKg: number;
  batteryKg: number;
  visibility: 'school';
}

export interface ClassScoreDoc {
  id: string;
  name: string;
  points: number;
  wasteKg: number;
  contributionsCount: number;
  visibility: 'school';
}

export interface ActivityLogDoc {
  id: string;
  text: string;
  delta: string;
  type: 'plus' | 'minus';
  category: 'swap' | 'ecodrop' | 'fund' | 'reward';
  actorId: string;
  visibility: 'school';
  createdAtMs?: number;
}

export const BASELINE_SCHOOL_STATS: SchoolStatsDoc = {
  itemsExchanged: 48,
  wasteKg: 126.5,
  co2Kg: 218.4,
  fundGp: 1200,
  fundTargetGp: 2000,
  paperKg: 68.5,
  petKg: 36.0,
  aluKg: 14.5,
  batteryKg: 7.5,
  visibility: 'school',
};

export const BASELINE_CLASSES: ClassScoreDoc[] = [
  { id: '11A2', name: '11A2', points: 920, wasteKg: 34.5, contributionsCount: 18, visibility: 'school' },
  { id: '12A1', name: '12A1', points: 865, wasteKg: 30.0, contributionsCount: 15, visibility: 'school' },
  { id: '10A1', name: '10A1', points: 740, wasteKg: 24.5, contributionsCount: 14, visibility: 'school' },
  { id: '11A5', name: '11A5', points: 650, wasteKg: 18.0, contributionsCount: 11, visibility: 'school' },
  { id: '10A4', name: '10A4', points: 590, wasteKg: 11.5, contributionsCount: 9, visibility: 'school' },
  { id: '12A3', name: '12A3', points: 515, wasteKg: 8.0, contributionsCount: 7, visibility: 'school' },
];

export const BASELINE_ITEMS: MarketplaceItemRecord[] = [
  {
    id: 'seed_it1',
    title: 'Bộ SGK Chân trời sáng tạo Lớp 11 (8 cuốn)',
    category: 'SGK',
    grade: 'Khối 11',
    condition: 'Như mới 95%',
    gp: 65,
    ownerId: 'seed_student_1',
    ownerName: 'Trần Gia Huy',
    ownerClass: '12A1',
    desc: 'Đã bọc bìa nilon sạch sẽ, gần như không ghi chép vào sách.',
    status: 'available',
    claimedBy: '',
    claimedByName: '',
    claimedByClass: '',
    claimCode: '',
    visibility: 'school',
  },
  {
    id: 'seed_it2',
    title: 'Máy tính Casio fx-580VN X chính hãng',
    category: 'Dụng cụ',
    grade: 'Chung',
    condition: 'Còn tốt 85%',
    gp: 110,
    ownerId: 'seed_student_2',
    ownerName: 'Lê Bảo Trâm',
    ownerClass: '12A3',
    desc: 'Còn nguyên nắp trượt, pin mới thay, hiển thị rõ nét.',
    status: 'available',
    claimedBy: '',
    claimedByName: '',
    claimedByClass: '',
    claimCode: '',
    visibility: 'school',
  },
  {
    id: 'seed_it3',
    title: 'Đồng phục thể dục THPT Thái Hòa (Size M)',
    category: 'Đồng phục',
    grade: 'Khối 10',
    condition: 'Như mới 95%',
    gp: 50,
    ownerId: 'seed_student_3',
    ownerName: 'Phạm Quốc Khánh',
    ownerClass: '11A5',
    desc: 'Phù hợp bạn cao 1m60–1m68, mặc giữ kỹ không xù lông.',
    status: 'available',
    claimedBy: '',
    claimedByName: '',
    claimedByClass: '',
    claimCode: '',
    visibility: 'school',
  },
  {
    id: 'seed_it4',
    title: 'Bộ đề ôn thi Đánh giá năng lực ĐHQG TP.HCM',
    category: 'Sách tham khảo',
    grade: 'Khối 12',
    condition: 'Còn tốt 85%',
    gp: 55,
    ownerId: 'seed_student_4',
    ownerName: 'Võ Ngọc Hân',
    ownerClass: '12A1',
    desc: 'Kèm đáp án giải chi tiết phần Tư duy định lượng & Ngôn ngữ.',
    status: 'available',
    claimedBy: '',
    claimedByName: '',
    claimedByClass: '',
    claimCode: '',
    visibility: 'school',
  },
  {
    id: 'seed_it5',
    title: 'SGK Toán – Lý – Hóa Lớp 10 (Chân trời sáng tạo)',
    category: 'SGK',
    grade: 'Khối 10',
    condition: 'Còn tốt 85%',
    gp: 40,
    ownerId: 'seed_student_5',
    ownerName: 'Nguyễn Minh Anh',
    ownerClass: '11A2',
    desc: 'Đủ cả tập 1 và tập 2, tặng kèm 2 quyển vở mới chưa dùng.',
    status: 'available',
    claimedBy: '',
    claimedByName: '',
    claimedByClass: '',
    claimCode: '',
    visibility: 'school',
  },
  {
    id: 'seed_it6',
    title: 'Áo dài nữ sinh trắng (Size S – cao 1m55–1m62)',
    category: 'Đồng phục',
    grade: 'Chung',
    condition: 'Như mới 95%',
    gp: 70,
    ownerId: 'seed_student_6',
    ownerName: 'Đỗ Thảo Vy',
    ownerClass: '12A2',
    desc: 'Vải lụa thoáng mát, may chuẩn mẫu đồng phục trường.',
    status: 'available',
    claimedBy: '',
    claimedByName: '',
    claimedByClass: '',
    claimCode: '',
    visibility: 'school',
  },
  {
    id: 'seed_it7',
    title: 'Tuyển tập 30 đề thi thử Tốt nghiệp THPT Môn Anh',
    category: 'Sách tham khảo',
    grade: 'Khối 12',
    condition: 'Dùng ổn 70%',
    gp: 35,
    ownerId: 'seed_student_7',
    ownerName: 'Hoàng Đức Mạnh',
    ownerClass: '12A4',
    desc: 'Có highlight từ vựng trọng tâm hữu ích cho bạn thi khối D.',
    status: 'available',
    claimedBy: '',
    claimedByName: '',
    claimedByClass: '',
    claimCode: '',
    visibility: 'school',
  },
  {
    id: 'seed_it8',
    title: 'Bộ dụng cụ vẽ kỹ thuật & Compa kim loại',
    category: 'Dụng cụ',
    grade: 'Khối 10',
    condition: 'Như mới 95%',
    gp: 30,
    ownerId: 'seed_student_8',
    ownerName: 'Lý Thanh Tuấn',
    ownerClass: '11A1',
    desc: 'Đầy đủ thước ê-ke, thước đo độ, compa hộp cứng.',
    status: 'available',
    claimedBy: '',
    claimedByName: '',
    claimedByClass: '',
    claimCode: '',
    visibility: 'school',
  },
];

export const BASELINE_ACTIVITIES: ActivityLogDoc[] = [
  {
    id: 'seed_act1',
    text: 'Lớp 11A2 nộp 4.5 kg giấy vở cũ tại Trạm EcoDrop',
    delta: '+45 GP',
    type: 'plus',
    category: 'ecodrop',
    actorId: 'seed_student_5',
    visibility: 'school',
  },
  {
    id: 'seed_act2',
    text: 'Trần Gia Huy (12A1) đăng Bộ SGK Lớp 11 lên EduSwap',
    delta: '+15 GP',
    type: 'plus',
    category: 'swap',
    actorId: 'seed_student_1',
    visibility: 'school',
  },
  {
    id: 'seed_act3',
    text: 'Chi đoàn 12A1 quyên góp vào Quỹ Sách Tiếp Sức',
    delta: '+100 GP Quỹ',
    type: 'plus',
    category: 'fund',
    actorId: 'seed_student_4',
    visibility: 'school',
  },
  {
    id: 'seed_act4',
    text: 'Đổi thành công SGK Hóa 11 qua Trạm Xanh (GL-TH-1904)',
    delta: '-45 GP',
    type: 'minus',
    category: 'swap',
    actorId: 'seed_student_3',
    visibility: 'school',
  },
];
