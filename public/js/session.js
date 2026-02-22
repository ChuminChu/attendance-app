import { getSession, createSession, getAppConfig } from './db.js';
import { getTodayDateString, isAttendanceDay, getKSTNow } from './utils.js';

// 세션 메모리 캐시 - 동시 접속 시 같은 세션 문서 반복 읽기 방지
const sessionCache = new Map();
const SESSION_CACHE_TTL = 30000; // 30초

async function getCachedSession(dateStr) {
  const cached = sessionCache.get(dateStr);
  if (cached && Date.now() - cached.ts < SESSION_CACHE_TTL) {
    return cached.data;
  }
  const session = await getSession(dateStr);
  sessionCache.set(dateStr, { data: session, ts: Date.now() });
  return session;
}

export async function getOrCreateTodaySession(adminUid = null) {
  const today = getTodayDateString();

  if (!isAttendanceDay()) {
    return { exists: false, reason: 'not_attendance_day', date: today };
  }

  const session = await getCachedSession(today);

  if (session) {
    return { exists: true, session, date: today };
  }

  // 관리자만 세션 생성 가능
  if (adminUid) {
    const token = generateToken();
    const config = await getAppConfig();
    const day = getKSTNow().getDay();

    let openTime, lateThreshold;
    if (day === 0) { // 일요일
      openTime = config.sunOpenTime || '09:00';
      lateThreshold = config.sunLateThreshold || '09:05';
    } else { // 토요일
      openTime = config.satOpenTime || config.openTime || '18:00';
      lateThreshold = config.satLateThreshold || config.lateThreshold || '18:31';
    }

    await createSession(today, token, adminUid, openTime, lateThreshold);
    const newSession = await getSession(today);
    sessionCache.set(today, { data: newSession, ts: Date.now() });
    return { exists: true, session: newSession, date: today };
  }

  return { exists: false, reason: 'no_session_yet', date: today };
}

export async function validateToken(sessionDate, token) {
  const session = await getCachedSession(sessionDate);
  if (!session) return { valid: false, reason: 'no_session' };
  if (!session.isActive) return { valid: false, reason: 'session_closed' };
  if (session.token !== token) return { valid: false, reason: 'invalid_token' };
  return { valid: true, session };
}

function generateToken() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxxxxxx4xxxyxxxxxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
