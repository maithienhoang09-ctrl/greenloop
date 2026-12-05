import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEcoDrop,
  calculateBookFundProgress,
  filterMarketplaceItems,
  validateItemInput,
  matchSchoolGuide,
  buildDeterministicQrMatrix,
  sortClassLeaderboard,
  type MarketplaceItemRecord,
} from './domain';

test('calculateEcoDrop computes accurate GP, CO2, and kg equivalents', () => {
  const paper = calculateEcoDrop('paper', 4.5);
  assert.equal(paper.earnedGp, 45);
  assert.equal(paper.savedCo2, 6.75);
  assert.equal(paper.weightKg, 4.5);

  const alu = calculateEcoDrop('alu', 3);
  assert.equal(alu.earnedGp, 75);
  assert.equal(alu.savedCo2, 13.5);

  const battery = calculateEcoDrop('battery', 10);
  assert.equal(battery.earnedGp, 50);
  assert.equal(battery.savedCo2, 4);
  assert.equal(battery.weightKg, 0.3);

  const zero = calculateEcoDrop('pet', 0);
  assert.equal(zero.earnedGp, 0);
});

test('calculateBookFundProgress computes book sets and caps percent at 100', () => {
  assert.deepEqual(calculateBookFundProgress(1200, 2000), {
    booksFunded: 12,
    targetBooks: 20,
    percent: 60,
  });
  assert.deepEqual(calculateBookFundProgress(2500, 2000), {
    booksFunded: 25,
    targetBooks: 20,
    percent: 100,
  });
});

test('validateItemInput enforces blueprint bounds and rejects invalid input', () => {
  const badShort = validateItemInput({
    title: 'AB',
    category: 'SGK',
    grade: 'Khối 11',
    condition: 'Như mới 95%',
    gp: 45,
    desc: '',
  });
  assert.equal(badShort.ok, false);

  const badPrice = validateItemInput({
    title: 'SGK Toán 11',
    category: 'SGK',
    grade: 'Khối 11',
    condition: 'Như mới 95%',
    gp: 999,
    desc: '',
  });
  assert.equal(badPrice.ok, false);

  const good = validateItemInput({
    title: '  SGK Toán 11  ',
    category: 'SGK',
    grade: 'Khối 11',
    condition: 'Như mới 95%',
    gp: 50,
    desc: '',
  });
  assert.equal(good.ok, true);
  if (good.ok) {
    assert.equal(good.value.title, 'SGK Toán 11');
    assert.ok(good.value.desc.length > 0);
  }
});

test('filterMarketplaceItems filters by category, grade, query, and status', () => {
  const sample: MarketplaceItemRecord[] = [
    {
      id: '1',
      title: 'SGK Toán 11 Chân trời sáng tạo',
      category: 'SGK',
      grade: 'Khối 11',
      condition: 'Như mới 95%',
      gp: 50,
      desc: 'Sách sạch đẹp',
      ownerId: 'u1',
      ownerName: 'Minh Anh',
      ownerClass: '11A2',
      status: 'available',
      claimedBy: '',
      claimedByName: '',
      claimedByClass: '',
      claimCode: '',
      visibility: 'school',
    },
    {
      id: '2',
      title: 'Máy tính Casio fx-580VN X',
      category: 'Dụng cụ',
      grade: 'Chung',
      condition: 'Còn tốt 85%',
      gp: 110,
      desc: 'Pin mới',
      ownerId: 'u2',
      ownerName: 'Bảo Trâm',
      ownerClass: '12A3',
      status: 'claimed',
      claimedBy: 'u1',
      claimedByName: 'Minh Anh',
      claimedByClass: '11A2',
      claimCode: 'GL-TH-2041',
      visibility: 'school',
    },
  ];

  assert.equal(
    filterMarketplaceItems(sample, {
      query: 'toán',
      category: 'SGK',
      grade: 'Khối 11',
      statusFilter: 'available',
    }).length,
    1
  );

  assert.equal(
    filterMarketplaceItems(sample, {
      query: '',
      category: 'Tất cả',
      grade: 'Tất cả',
      statusFilter: 'mine',
      currentUid: 'u1',
    }).length,
    2
  );
});

test('matchSchoolGuide resolves known items and returns null for unknown', () => {
  const pin = matchSchoolGuide('pin tiểu đã hết');
  assert.equal(pin?.route, 'ecodrop');

  const foam = matchSchoolGuide('hộp xốp đựng cơm');
  assert.equal(foam?.route, 'trash');

  const unknown = matchSchoolGuide('vật thể lạ chưa có');
  assert.equal(unknown, null);
});

test('buildDeterministicQrMatrix is deterministic and includes corner finders', () => {
  const m1 = buildDeterministicQrMatrix('GL-TH-4821');
  const m2 = buildDeterministicQrMatrix('GL-TH-4821');
  assert.deepEqual(m1, m2);
  assert.ok(m1.some((c) => c.r === 0 && c.c === 0 && c.isCorner));
});

test('sortClassLeaderboard sorts descending by points then name', () => {
  const sorted = sortClassLeaderboard([
    { name: '10A1', points: 740 },
    { name: '11A2', points: 920 },
    { name: '12A1', points: 920 },
  ]);
  assert.deepEqual(
    sorted.map((c) => c.name),
    ['11A2', '12A1', '10A1']
  );
});
