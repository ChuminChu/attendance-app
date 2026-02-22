import { getSession, createSession, getSessionsByDate, getAppConfig } from './db.js';
import { getTodayDateString, isAttendanceDay, getKSTNow } from './utils.js';
import { getSessionId } from './session-types.js';

// 세션 메모리 캐시 - 동시 접속 시 같은 세션 문서 반복 읽기 방지
const sessionCache = new Map();
const SESSION_CACHE_TTL = 30000; // 30초

async function getCachedSession(sessionId) {
  const cached = sessionCache.get(sessionId);
  if (cached && Date.now() - cached.ts < SESSION_CACHE_TTL) {
    return cached.data;
  }
  const session = await getSession(sessionId);
  sessionCache.set(sessionId, { data: session, ts: Date.now() });
  return session;
}

// 자동 세션: 토요일 연습 / 주일 아침 기도
export async function getOrCreateAutoSession(sessionType, adminUid = null) {
  const today = getTodayDateString();
  const sessionId = getSessionId(today, sessionType);

  const session = await getCachedSession(sessionId);
  if (session) {
    return { exists: true, session, sessionId, date: today, sessionType };
  }

  if (adminUid) {
    const token = generateToken();
    const config = await getAppConfig();
    const day = getKSTNow().getDay();

    let openTime, lateThreshold;
    if (day === 0) {
      openTime = config.sunOpenTime || '09:00';
      lateThreshold = config.sunLateThreshold || '09:05';
    } else {
      openTime = config.satOpenTime || config.openTime || '18:00';
      lateThreshold = config.satLateThreshold || config.lateThreshold || '18:31';
    }

    await createSession(sessionId, token, adminUid, openTime, lateThreshold, sessionType);
    const newSession = await getSession(sessionId);
    sessionCache.set(sessionId, { data: newSession, ts: Date.now() });
    return { exists: true, session: newSession, sessionId, date: today, sessionType };
  }

  return { exists: false, reason: 'no_session_yet', date: today };
}

// 수동 세션: 퓨리파이, 저녁찬양, 헌금송
export async function createManualSession(adminUid, dateStr, sessionType, openTime, lateThreshold) {
  const sessionId = getSessionId(dateStr, sessionType);

  const existing = await getSession(sessionId);
  if (existing) {
    return { exists: true, session: existing, sessionId, date: dateStr, sessionType, alreadyExisted: true };
  }

  const token = generateToken();
  await createSession(sessionId, token, adminUid, openTime, lateThreshold, sessionType);
  const newSession = await getSession(sessionId);
  sessionCache.set(sessionId, { data: newSession, ts: Date.now() });
  return { exists: true, session: newSession, sessionId, date: dateStr, sessionType, alreadyExisted: false };
}

// 오늘 모든 세션 조회
export async function getTodaySessions() {
  const today = getTodayDateString();
  return await getSessionsByDate(today);
}

// 하위 호환 래퍼
export async function getOrCreateTodaySession(adminUid = null) {
  const day = getKSTNow().getDay();
  if (!isAttendanceDay()) {
    return { exists: false, reason: 'not_attendance_day', date: getTodayDateString() };
  }
  const sessionType = day === 0 ? 'sunday_prayer' : 'saturday_practice';
  return await getOrCreateAutoSession(sessionType, adminUid);
}

export async function validateToken(sessionId, token) {
  const session = await getCachedSession(sessionId);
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
