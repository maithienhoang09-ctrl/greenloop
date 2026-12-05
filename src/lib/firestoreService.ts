import {
  collection,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  calculateEcoDrop,
  generateVerificationCode,
  POST_BONUS_GP,
  validateItemInput,
  WASTE_RATES,
  WELCOME_BONUS_GP,
  type ItemFormInput,
  type MarketplaceItemRecord,
  type RewardOption,
  type WasteType,
} from './domain';
import {
  BASELINE_ACTIVITIES,
  BASELINE_CLASSES,
  BASELINE_ITEMS,
  BASELINE_SCHOOL_STATS,
  type SchoolStatsDoc,
} from './seedData';

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  className: string;
  email: string;
  gp: number;
  itemsPostedCount: number;
  itemsClaimedCount: number;
  wasteSubmittedKg: number;
  donatedGp: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface EcoDropDoc {
  id: string;
  userId: string;
  studentName: string;
  className: string;
  wasteType: WasteType;
  amount: number;
  weightKg: number;
  earnedGp: number;
  savedCo2: number;
  receiptCode: string;
  status: 'pending' | 'verified' | 'rejected';
  createdAtMs?: number;
}

export interface RedemptionDoc {
  id: string;
  userId: string;
  studentName: string;
  className: string;
  kind: 'reward' | 'donation';
  title: string;
  costGp: number;
  voucherCode: string;
  status: 'pending' | 'completed';
  createdAtMs?: number;
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export async function createUserProfile(params: {
  uid: string;
  displayName: string;
  className: string;
  email: string;
}): Promise<void> {
  const path = `users/${params.uid}`;
  try {
    const cleanName = params.displayName.trim().slice(0, 80) || 'Học sinh Thái Hòa';
    const cleanClass = params.className.trim().slice(0, 30) || '11A2';
    const cleanEmail = params.email.trim().slice(0, 120);
    await setDoc(doc(db, 'users', params.uid), {
      uid: params.uid,
      displayName: cleanName,
      className: cleanClass,
      email: cleanEmail,
      gp: WELCOME_BONUS_GP,
      itemsPostedCount: 0,
      itemsClaimedCount: 0,
      wasteSubmittedKg: 0,
      donatedGp: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserProfileIdentity(
  uid: string,
  displayName: string,
  className: string
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: displayName.trim().slice(0, 80),
      className: className.trim().slice(0, 30),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function postMarketplaceItem(
  profile: UserProfileDoc,
  input: ItemFormInput
): Promise<string> {
  const checked = validateItemInput(input);
  if (!checked.ok) {
    throw new Error(checked.error);
  }
  const itemId = makeDocId('item');
  const activityId = makeDocId('act');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'items', itemId), {
      title: checked.value.title,
      category: checked.value.category,
      grade: checked.value.grade,
      condition: checked.value.condition,
      gp: checked.value.gp,
      desc: checked.value.desc,
      ownerId: profile.uid,
      ownerName: profile.displayName.slice(0, 80),
      ownerClass: profile.className.slice(0, 30),
      status: 'available',
      claimedBy: '',
      claimedByName: '',
      claimedByClass: '',
      claimCode: '',
      visibility: 'school',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', profile.uid), {
      gp: Math.min(100000, profile.gp + POST_BONUS_GP),
      itemsPostedCount: profile.itemsPostedCount + 1,
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'activities', activityId), {
      text: `${profile.displayName} (${profile.className}) đăng "${checked.value.title}" lên Chợ Xanh`.slice(0, 240),
      delta: `+${POST_BONUS_GP} GP`,
      type: 'plus',
      category: 'swap',
      actorId: profile.uid,
      visibility: 'school',
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return itemId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `items/${itemId}`);
  }
}

export async function claimMarketplaceItem(
  profile: UserProfileDoc,
  item: MarketplaceItemRecord,
  currentStats: SchoolStatsDoc | null,
  hasLiveStatsDoc: boolean
): Promise<string> {
  if (item.status !== 'available') {
    throw new Error('Vật phẩm này đã được đặt đổi hoặc không còn khả dụng.');
  }
  if (item.ownerId === profile.uid) {
    throw new Error('Bạn không thể tự đặt đổi vật phẩm do chính mình đăng.');
  }
  if (profile.gp < item.gp) {
    throw new Error(`Ví của bạn còn ${profile.gp} GP, cần ${item.gp} GP. Hãy nộp thêm rác tại Trạm EcoDrop.`);
  }

  const claimCode = generateVerificationCode('GL-TH');
  const activityId = makeDocId('act');

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'items', item.id), {
      status: 'claimed',
      claimedBy: profile.uid,
      claimedByName: profile.displayName.slice(0, 80),
      claimedByClass: profile.className.slice(0, 30),
      claimCode,
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', profile.uid), {
      gp: Math.max(0, profile.gp - item.gp),
      itemsClaimedCount: profile.itemsClaimedCount + 1,
      updatedAt: serverTimestamp(),
    });

    if (hasLiveStatsDoc && currentStats) {
      batch.update(doc(db, 'schoolStats', 'overview'), {
        itemsExchanged: currentStats.itemsExchanged + 1,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'schoolStats', 'overview'), {
        itemsExchanged: 1,
        wasteKg: 0,
        co2Kg: 0,
        fundGp: 0,
        fundTargetGp: 2000,
        paperKg: 0,
        petKg: 0,
        aluKg: 0,
        batteryKg: 0,
        visibility: 'school',
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'activities', activityId), {
      text: `${profile.displayName} (${profile.className}) đặt đổi "${item.title}" (${claimCode})`.slice(0, 240),
      delta: `-${item.gp} GP`,
      type: 'minus',
      category: 'swap',
      actorId: profile.uid,
      visibility: 'school',
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return claimCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `items/${item.id}`);
  }
}

export async function releaseItemClaim(
  profile: UserProfileDoc,
  item: MarketplaceItemRecord
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'items', item.id), {
      status: 'available',
      claimedBy: '',
      claimedByName: '',
      claimedByClass: '',
      claimCode: '',
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', profile.uid), {
      gp: Math.min(100000, profile.gp + item.gp),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `items/${item.id}`);
  }
}

export async function markItemHandoverCompleted(itemId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'items', itemId), {
      status: 'completed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `items/${itemId}`);
  }
}

export async function cancelOwnItem(itemId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'items', itemId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `items/${itemId}`);
  }
}

export async function submitEcoDrop(params: {
  profile: UserProfileDoc;
  wasteType: WasteType;
  amount: number;
  className: string;
  currentStats: SchoolStatsDoc | null;
  hasLiveStatsDoc: boolean;
}): Promise<{ receiptCode: string; earnedGp: number; savedCo2: number; weightKg: number }> {
  const { profile, wasteType, amount, className, currentStats, hasLiveStatsDoc } = params;
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100) {
    throw new Error('Số lượng / khối lượng phải lớn hơn 0 và không vượt quá 100.');
  }

  const calc = calculateEcoDrop(wasteType, amount);
  const rate = WASTE_RATES[wasteType];
  const receiptCode = generateVerificationCode('ECO-TH');
  const dropId = makeDocId('drop');
  const activityId = makeDocId('act');
  const classId = className.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 30) || '11A2';

  try {
    const classRef = doc(db, 'classes', classId);
    const classSnap = await getDoc(classRef);

    const batch = writeBatch(db);
    batch.set(doc(db, 'ecodrops', dropId), {
      userId: profile.uid,
      studentName: profile.displayName.slice(0, 80),
      className: className.slice(0, 30),
      wasteType,
      amount: Number(amount.toFixed(2)),
      weightKg: calc.weightKg,
      earnedGp: calc.earnedGp,
      savedCo2: calc.savedCo2,
      receiptCode,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'users', profile.uid), {
      gp: Math.min(100000, profile.gp + calc.earnedGp),
      wasteSubmittedKg: Number((profile.wasteSubmittedKg + calc.weightKg).toFixed(2)),
      updatedAt: serverTimestamp(),
    });

    if (classSnap.exists()) {
      const existingClass = classSnap.data();
      batch.update(classRef, {
        points: Number(existingClass.points || 0) + calc.earnedGp,
        wasteKg: Number((Number(existingClass.wasteKg || 0) + calc.weightKg).toFixed(2)),
        contributionsCount: Number(existingClass.contributionsCount || 0) + 1,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(classRef, {
        name: className.slice(0, 30),
        points: calc.earnedGp,
        wasteKg: calc.weightKg,
        contributionsCount: 1,
        visibility: 'school',
        updatedAt: serverTimestamp(),
      });
    }

    const materialField =
      wasteType === 'paper'
        ? 'paperKg'
        : wasteType === 'pet'
        ? 'petKg'
        : wasteType === 'alu'
        ? 'aluKg'
        : 'batteryKg';

    if (hasLiveStatsDoc && currentStats) {
      batch.update(doc(db, 'schoolStats', 'overview'), {
        wasteKg: Number((currentStats.wasteKg + calc.weightKg).toFixed(2)),
        co2Kg: Number((currentStats.co2Kg + calc.savedCo2).toFixed(2)),
        [materialField]: Number((currentStats[materialField] + calc.weightKg).toFixed(2)),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'schoolStats', 'overview'), {
        itemsExchanged: 0,
        wasteKg: calc.weightKg,
        co2Kg: calc.savedCo2,
        fundGp: 0,
        fundTargetGp: 2000,
        paperKg: wasteType === 'paper' ? calc.weightKg : 0,
        petKg: wasteType === 'pet' ? calc.weightKg : 0,
        aluKg: wasteType === 'alu' ? calc.weightKg : 0,
        batteryKg: wasteType === 'battery' ? calc.weightKg : 0,
        visibility: 'school',
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'activities', activityId), {
      text: `Chi đoàn ${className} nộp ${amount} ${rate.unit} ${rate.label.toLowerCase()} (${receiptCode})`.slice(0, 240),
      delta: `+${calc.earnedGp} GP`,
      type: 'plus',
      category: 'ecodrop',
      actorId: profile.uid,
      visibility: 'school',
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return {
      receiptCode,
      earnedGp: calc.earnedGp,
      savedCo2: calc.savedCo2,
      weightKg: calc.weightKg,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `ecodrops/${dropId}`);
  }
}

export async function donateToBookFund(params: {
  profile: UserProfileDoc;
  amount: number;
  currentStats: SchoolStatsDoc | null;
  hasLiveStatsDoc: boolean;
}): Promise<string> {
  const { profile, amount, currentStats, hasLiveStatsDoc } = params;
  if (amount <= 0 || amount > 500) {
    throw new Error('Mức quyên góp mỗi lần phải từ 1 đến 500 GP.');
  }
  if (profile.gp < amount) {
    throw new Error(`Số dư hiện tại (${profile.gp} GP) chưa đủ để quyên góp ${amount} GP.`);
  }

  const redemptionId = makeDocId('fund');
  const activityId = makeDocId('act');
  const voucherCode = generateVerificationCode('FUND');

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', profile.uid), {
      gp: Math.max(0, profile.gp - amount),
      donatedGp: profile.donatedGp + amount,
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'redemptions', redemptionId), {
      userId: profile.uid,
      studentName: profile.displayName.slice(0, 80),
      className: profile.className.slice(0, 30),
      kind: 'donation',
      title: `Quyên góp Quỹ Sách Tiếp Sức (${amount} GP)`,
      costGp: amount,
      voucherCode,
      status: 'completed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (hasLiveStatsDoc && currentStats) {
      batch.update(doc(db, 'schoolStats', 'overview'), {
        fundGp: currentStats.fundGp + amount,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'schoolStats', 'overview'), {
        itemsExchanged: 0,
        wasteKg: 0,
        co2Kg: 0,
        fundGp: amount,
        fundTargetGp: 2000,
        paperKg: 0,
        petKg: 0,
        aluKg: 0,
        batteryKg: 0,
        visibility: 'school',
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'activities', activityId), {
      text: `${profile.displayName} (${profile.className}) góp ${amount} GP vào Quỹ Sách Tiếp Sức`.slice(0, 240),
      delta: `+${amount} GP Quỹ`,
      type: 'plus',
      category: 'fund',
      actorId: profile.uid,
      visibility: 'school',
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return voucherCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `redemptions/${redemptionId}`);
  }
}

export async function redeemEcoReward(
  profile: UserProfileDoc,
  reward: RewardOption
): Promise<string> {
  if (profile.gp < reward.cost) {
    throw new Error(`Bạn cần ${reward.cost} GP để đổi "${reward.title}" (hiện có ${profile.gp} GP).`);
  }

  const redemptionId = makeDocId('gift');
  const activityId = makeDocId('act');
  const voucherCode = generateVerificationCode('GIFT');

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', profile.uid), {
      gp: Math.max(0, profile.gp - reward.cost),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'redemptions', redemptionId), {
      userId: profile.uid,
      studentName: profile.displayName.slice(0, 80),
      className: profile.className.slice(0, 30),
      kind: 'reward',
      title: reward.title.slice(0, 120),
      costGp: reward.cost,
      voucherCode,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'activities', activityId), {
      text: `${profile.displayName} (${profile.className}) đổi quà "${reward.title}" (${voucherCode})`.slice(0, 240),
      delta: `-${reward.cost} GP`,
      type: 'minus',
      category: 'reward',
      actorId: profile.uid,
      visibility: 'school',
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return voucherCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `redemptions/${redemptionId}`);
  }
}

export async function verifyEcoDropStatus(
  dropId: string,
  status: 'verified' | 'rejected'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'ecodrops', dropId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `ecodrops/${dropId}`);
  }
}

export async function markRedemptionCompleted(redemptionId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'redemptions', redemptionId), {
      status: 'completed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `redemptions/${redemptionId}`);
  }
}

export async function seedSchoolDemoData(adminUid: string): Promise<void> {
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'schoolStats', 'overview'), {
      ...BASELINE_SCHOOL_STATS,
      updatedAt: serverTimestamp(),
    });

    for (const cls of BASELINE_CLASSES) {
      batch.set(doc(db, 'classes', cls.id), {
        name: cls.name,
        points: cls.points,
        wasteKg: cls.wasteKg,
        contributionsCount: cls.contributionsCount,
        visibility: 'school',
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of BASELINE_ITEMS) {
      batch.set(doc(db, 'items', item.id), {
        title: item.title,
        category: item.category,
        grade: item.grade,
        condition: item.condition,
        gp: item.gp,
        desc: item.desc,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        ownerClass: item.ownerClass,
        status: 'available',
        claimedBy: '',
        claimedByName: '',
        claimedByClass: '',
        claimCode: '',
        visibility: 'school',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const act of BASELINE_ACTIVITIES) {
      batch.set(doc(db, 'activities', act.id), {
        text: act.text,
        delta: act.delta,
        type: act.type,
        category: act.category,
        actorId: adminUid,
        visibility: 'school',
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'schoolStats/overview');
  }
}
