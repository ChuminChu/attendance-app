import { auth } from './firebase-config.js';
import { getAdminDoc } from './db.js';

const ADMIN_CACHE_KEY = 'cachedAdminDoc';

function getCachedAdmin() {
  try {
    const cached = sessionStorage.getItem(ADMIN_CACHE_KEY);
    if (cached) return JSON.parse(cached);
  } catch {}
  return null;
}

function setCachedAdmin(doc) {
  try {
    sessionStorage.setItem(ADMIN_CACHE_KEY, JSON.stringify(doc));
  } catch {}
}

export async function loginAdmin(email, password) {
  const cred = await auth.signInWithEmailAndPassword(email, password);
  const adminDoc = await getAdminDoc(cred.user.uid);
  if (!adminDoc || !adminDoc.isActive) {
    await auth.signOut();
    throw new Error('관리자 권한이 없습니다.');
  }
  setCachedAdmin(adminDoc);
  return { user: cred.user, admin: adminDoc };
}

export async function logoutAdmin() {
  sessionStorage.removeItem(ADMIN_CACHE_KEY);
  await auth.signOut();
}

export function requireAdmin(callback) {
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      window.location.href = '/admin/login.html';
      return;
    }

    // 캐시된 admin 문서가 있으면 즉시 콜백 실행
    const cached = getCachedAdmin();
    if (cached && cached.id === user.uid && cached.isActive) {
      callback(user, cached);
      // 백그라운드에서 최신 데이터로 캐시 갱신
      getAdminDoc(user.uid).then(doc => { if (doc) setCachedAdmin(doc); });
      return;
    }

    const adminDoc = await getAdminDoc(user.uid);
    if (!adminDoc || !adminDoc.isActive) {
      sessionStorage.removeItem(ADMIN_CACHE_KEY);
      await auth.signOut();
      window.location.href = '/admin/login.html';
      return;
    }
    setCachedAdmin(adminDoc);
    callback(user, adminDoc);
  });
}

export function getCurrentUser() {
  return auth.currentUser;
}
