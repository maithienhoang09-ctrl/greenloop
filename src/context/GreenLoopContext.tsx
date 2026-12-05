import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  browserPopupRedirectResolver,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  formatFriendlyFirestoreError,
  formatGoogleAuthError,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  sortClassLeaderboard,
  type MarketplaceItemRecord,
} from '../lib/domain';
import {
  EMPTY_SCHOOL_STATS,
  type ActivityLogDoc,
  type ClassScoreDoc,
  type EcoDropDoc,
  type RedemptionDoc,
  type SchoolStatsDoc,
  type UserProfileDoc,
} from '../lib/firestoreService';

export interface ToastItem {
  id: string;
  message: string;
  kind: 'success' | 'error' | 'info';
}

export interface AuthErrorState {
  message: string;
  suggestNewTab: boolean;
}

interface GreenLoopContextValue {
  user: User | null;
  authReady: boolean;
  signingIn: boolean;
  authError: AuthErrorState | null;
  clearAuthError: () => void;
  profile: UserProfileDoc | null;
  profileLoading: boolean;
  needsOnboarding: boolean;
  isAdmin: boolean;
  dataLoading: boolean;
  hasLiveStatsDoc: boolean;
  schoolStats: SchoolStatsDoc;
  items: MarketplaceItemRecord[];
  classes: ClassScoreDoc[];
  activities: ActivityLogDoc[];
  myEcoDrops: EcoDropDoc[];
  myRedemptions: RedemptionDoc[];
  allEcoDrops: EcoDropDoc[];
  allRedemptions: RedemptionDoc[];
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  toasts: ToastItem[];
  pushToast: (message: string, kind?: ToastItem['kind']) => void;
  dismissToast: (id: string) => void;
}

const GreenLoopContext = createContext<GreenLoopContextValue | null>(null);

function tsToMs(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  return 0;
}

export function GreenLoopProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorState | null>(null);
  const signingInRef = useRef(false);

  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);

  const [liveStats, setLiveStats] = useState<SchoolStatsDoc | null>(null);
  const [liveItems, setLiveItems] = useState<MarketplaceItemRecord[]>([]);
  const [liveClasses, setLiveClasses] = useState<ClassScoreDoc[]>([]);
  const [liveActivities, setLiveActivities] = useState<ActivityLogDoc[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const [myEcoDrops, setMyEcoDrops] = useState<EcoDropDoc[]>([]);
  const [myRedemptions, setMyRedemptions] = useState<RedemptionDoc[]>([]);
  const [allEcoDrops, setAllEcoDrops] = useState<EcoDropDoc[]>([]);
  const [allRedemptions, setAllRedemptions] = useState<RedemptionDoc[]>([]);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, kind: ToastItem['kind'] = 'success') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setAuthError(null);
      }
    });
    return unsub;
  }, []);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL || isAdminDoc)
  );

  // Check optional /admins/{uid} document when signed in
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) {
      setIsAdminDoc(false);
      return;
    }
    let cancelled = false;
    getDoc(doc(db, 'admins', uid))
      .then((snap) => {
        if (!cancelled) setIsAdminDoc(snap.exists());
      })
      .catch(() => {
        if (!cancelled) setIsAdminDoc(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, uid]);

  // Realtime User Profile listener
  useEffect(() => {
    if (!authReady || !uid) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    const unsub = onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfileDoc);
        } else {
          setProfile(null);
        }
        setProfileLoading(false);
      },
      (error) => {
        setProfileLoading(false);
        pushToast(formatFriendlyFirestoreError(error), 'error');
        try {
          handleFirestoreError(error, OperationType.GET, `users/${uid}`);
        } catch {
          // logged by handleFirestoreError
        }
      }
    );
    return unsub;
  }, [authReady, uid, pushToast]);

  // Realtime Public School Catalog listeners (100% live Firestore, zero mock data)
  useEffect(() => {
    const unsubStats = onSnapshot(
      doc(db, 'schoolStats', 'overview'),
      (snap) => {
        setDataLoading(false);
        if (snap.exists()) {
          setLiveStats(snap.data() as SchoolStatsDoc);
        } else {
          setLiveStats(null);
        }
      },
      (error) => {
        setDataLoading(false);
        console.warn('schoolStats listener warning:', error.message);
      }
    );

    const itemsQuery = query(
      collection(db, 'items'),
      where('visibility', '==', 'school'),
      limit(50)
    );
    const unsubItems = onSnapshot(
      itemsQuery,
      (snap) => {
        setDataLoading(false);
        const rows = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: data.title,
              category: data.category,
              grade: data.grade,
              condition: data.condition,
              gp: data.gp,
              desc: data.desc,
              ownerId: data.ownerId,
              ownerName: data.ownerName,
              ownerClass: data.ownerClass,
              status: data.status,
              claimedBy: data.claimedBy,
              claimedByName: data.claimedByName,
              claimedByClass: data.claimedByClass,
              claimCode: data.claimCode,
              visibility: 'school' as const,
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setLiveItems(rows);
      },
      (error) => {
        setDataLoading(false);
        console.warn('items listener warning:', error.message);
      }
    );

    const classesQuery = query(
      collection(db, 'classes'),
      where('visibility', '==', 'school'),
      limit(30)
    );
    const unsubClasses = onSnapshot(
      classesQuery,
      (snap) => {
        const rows: ClassScoreDoc[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: data.name,
            points: Number(data.points || 0),
            wasteKg: Number(data.wasteKg || 0),
            contributionsCount: Number(data.contributionsCount || 0),
            visibility: 'school',
          };
        });
        setLiveClasses(sortClassLeaderboard(rows));
      },
      (error) => {
        console.warn('classes listener warning:', error.message);
      }
    );

    const activitiesQuery = query(
      collection(db, 'activities'),
      where('visibility', '==', 'school'),
      limit(40)
    );
    const unsubActivities = onSnapshot(
      activitiesQuery,
      (snap) => {
        const rows: ActivityLogDoc[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              text: data.text,
              delta: data.delta,
              type: data.type,
              category: data.category,
              actorId: data.actorId,
              visibility: 'school' as const,
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setLiveActivities(rows);
      },
      (error) => {
        console.warn('activities listener warning:', error.message);
      }
    );

    return () => {
      unsubStats();
      unsubItems();
      unsubClasses();
      unsubActivities();
    };
  }, []);

  // Realtime Personal EcoDrops & Redemptions when authenticated
  useEffect(() => {
    if (!authReady || !uid) {
      setMyEcoDrops([]);
      setMyRedemptions([]);
      return;
    }

    const dropsQ = query(
      collection(db, 'ecodrops'),
      where('userId', '==', uid),
      limit(30)
    );
    const unsubDrops = onSnapshot(
      dropsQ,
      (snap) => {
        const rows: EcoDropDoc[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: data.userId,
              studentName: data.studentName,
              className: data.className,
              wasteType: data.wasteType,
              amount: Number(data.amount || 0),
              weightKg: Number(data.weightKg || 0),
              earnedGp: Number(data.earnedGp || 0),
              savedCo2: Number(data.savedCo2 || 0),
              receiptCode: data.receiptCode,
              status: data.status,
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setMyEcoDrops(rows);
      },
      (error) => {
        console.warn('myEcoDrops listener warning:', error.message);
      }
    );

    const redemptionsQ = query(
      collection(db, 'redemptions'),
      where('userId', '==', uid),
      limit(30)
    );
    const unsubRedemptions = onSnapshot(
      redemptionsQ,
      (snap) => {
        const rows: RedemptionDoc[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: data.userId,
              studentName: data.studentName,
              className: data.className,
              kind: data.kind,
              title: data.title,
              costGp: Number(data.costGp || 0),
              voucherCode: data.voucherCode,
              status: data.status,
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setMyRedemptions(rows);
      },
      (error) => {
        console.warn('myRedemptions listener warning:', error.message);
      }
    );

    return () => {
      unsubDrops();
      unsubRedemptions();
    };
  }, [authReady, uid]);

  // Realtime Admin Station Listeners (only active for verified admins)
  useEffect(() => {
    if (!authReady || !uid || !isAdmin) {
      setAllEcoDrops([]);
      setAllRedemptions([]);
      return;
    }

    const allDropsQ = query(collection(db, 'ecodrops'), limit(50));
    const unsubAllDrops = onSnapshot(
      allDropsQ,
      (snap) => {
        const rows: EcoDropDoc[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: data.userId,
              studentName: data.studentName,
              className: data.className,
              wasteType: data.wasteType,
              amount: Number(data.amount || 0),
              weightKg: Number(data.weightKg || 0),
              earnedGp: Number(data.earnedGp || 0),
              savedCo2: Number(data.savedCo2 || 0),
              receiptCode: data.receiptCode,
              status: data.status,
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setAllEcoDrops(rows);
      },
      (error) => {
        console.warn('admin ecodrops listener warning:', error.message);
      }
    );

    const allRedemptionsQ = query(collection(db, 'redemptions'), limit(50));
    const unsubAllRedemptions = onSnapshot(
      allRedemptionsQ,
      (snap) => {
        const rows: RedemptionDoc[] = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: data.userId,
              studentName: data.studentName,
              className: data.className,
              kind: data.kind,
              title: data.title,
              costGp: Number(data.costGp || 0),
              voucherCode: data.voucherCode,
              status: data.status,
              createdAtMs: tsToMs(data.createdAt),
            };
          })
          .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setAllRedemptions(rows);
      },
      (error) => {
        console.warn('admin redemptions listener warning:', error.message);
      }
    );

    return () => {
      unsubAllDrops();
      unsubAllRedemptions();
    };
  }, [authReady, uid, isAdmin]);

  const signInWithGoogle = useCallback(async () => {
    if (signingInRef.current) return;
    signingInRef.current = true;
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
      pushToast('Đăng nhập thành công! Dữ liệu đang được đồng bộ thời gian thực.', 'success');
    } catch (error) {
      const parsed = formatGoogleAuthError(error);
      if (!parsed.ignored) {
        setAuthError({ message: parsed.message, suggestNewTab: parsed.suggestNewTab });
        pushToast(parsed.message, 'error');
      }
    } finally {
      signingInRef.current = false;
      setSigningIn(false);
    }
  }, [pushToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    pushToast('Đã đăng xuất khỏi tài khoản.', 'info');
  }, [pushToast]);

  const value = useMemo<GreenLoopContextValue>(
    () => ({
      user,
      authReady,
      signingIn,
      authError,
      clearAuthError,
      profile,
      profileLoading,
      needsOnboarding: Boolean(authReady && user && !profileLoading && !profile),
      isAdmin,
      dataLoading,
      hasLiveStatsDoc: Boolean(liveStats),
      schoolStats: liveStats ?? EMPTY_SCHOOL_STATS,
      items: liveItems,
      classes: liveClasses,
      activities: liveActivities,
      myEcoDrops,
      myRedemptions,
      allEcoDrops,
      allRedemptions,
      signInWithGoogle,
      logout,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      user,
      authReady,
      signingIn,
      authError,
      clearAuthError,
      profile,
      profileLoading,
      isAdmin,
      dataLoading,
      liveStats,
      liveItems,
      liveClasses,
      liveActivities,
      myEcoDrops,
      myRedemptions,
      allEcoDrops,
      allRedemptions,
      signInWithGoogle,
      logout,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return <GreenLoopContext.Provider value={value}>{children}</GreenLoopContext.Provider>;
}

export function useGreenLoop() {
  const ctx = useContext(GreenLoopContext);
  if (!ctx) throw new Error('useGreenLoop must be used inside GreenLoopProvider');
  return ctx;
}
