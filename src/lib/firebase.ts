import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  initializeAuth,
  inMemoryPersistence,
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Support iframe/restricted browser storage by including inMemoryPersistence as final fallback
export const auth = initializeAuth(app, {
  persistence: [
    indexedDBLocalPersistence,
    browserLocalPersistence,
    browserSessionPersistence,
    inMemoryPersistence,
  ],
  popupRedirectResolver: browserPopupRedirectResolver,
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAPPED_ADMIN_EMAIL = 'thoang271009@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatFriendlyFirestoreError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('Quota exceeded')) {
    return 'Hệ thống đã đạt hạn mức lượt đọc/ghi miễn phí hôm nay (đặt lại vào nửa đêm theo giờ Thái Bình Dương). Vui lòng thử lại sau.';
  }
  if (raw.includes('Missing or insufficient permissions')) {
    return 'Bạn chưa có quyền thực hiện thao tác này hoặc phiên đăng nhập chưa xác thực email.';
  }
  if (raw.includes('the client is offline') || raw.includes('network-request-failed')) {
    return 'Mất kết nối mạng tới cơ sở dữ liệu. Vui lòng kiểm tra đường truyền và thử lại.';
  }
  return 'Không thể đồng bộ dữ liệu lúc này. Vui lòng thử lại.';
}

export function formatGoogleAuthError(error: unknown): {
  ignored: boolean;
  message: string;
  suggestNewTab: boolean;
} {
  const code = (error as { code?: string })?.code || 'unknown';
  const rawMessage = error instanceof Error ? error.message : String(error);
  console.error('Firebase Google Auth error:', code, rawMessage);

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return { ignored: true, message: '', suggestNewTab: false };
  }
  if (code === 'auth/popup-blocked') {
    return {
      ignored: false,
      message: 'Trình duyệt đang chặn cửa sổ đăng nhập Google (auth/popup-blocked). Hãy cho phép cửa sổ bật lên hoặc mở ứng dụng trong tab mới.',
      suggestNewTab: true,
    };
  }
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return {
      ignored: false,
      message: `Tên miền "${host}" chưa nằm trong danh sách tên miền được cấp phép của Firebase Auth (auth/unauthorized-domain).`,
      suggestNewTab: true,
    };
  }
  if (code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/web-storage-unsupported') {
    return {
      ignored: false,
      message: `Trình duyệt đang chặn bộ nhớ phiên trong khung nhúng (${code}). Vui lòng mở ứng dụng trong tab mới để đăng nhập Google.`,
      suggestNewTab: true,
    };
  }
  if (code === 'auth/network-request-failed') {
    return {
      ignored: false,
      message: 'Lỗi kết nối mạng tới máy chủ Google Auth (auth/network-request-failed). Vui lòng kiểm tra kết nối và thử lại.',
      suggestNewTab: false,
    };
  }
  return {
    ignored: false,
    message: `Đăng nhập Google không thành công (${code}). Nếu đang mở trong khung xem trước, hãy thử mở ứng dụng ở tab mới.`,
    suggestNewTab: true,
  };
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();
