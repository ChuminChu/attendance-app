// 세션 타입 정의 - 5개 고정 모임 타입

export const SESSION_TYPES = {
  saturday_practice: { label: '찬양팀 연습', auto: true, day: 6, defaultOpen: '18:00', defaultLate: '18:31', defaultClose: '21:00', configOpenKey: 'satOpenTime', configLateKey: 'satLateTime', configCloseKey: 'satCloseTime' },
  sunday_prayer:     { label: '주일 아침 기도', auto: true, day: 0, defaultOpen: '08:50', defaultLate: '09:06', defaultClose: '10:30', configOpenKey: 'sunOpenTime', configLateKey: 'sunLateTime', configCloseKey: 'sunCloseTime' },
  purify:            { label: '퓨리파이', auto: false },
  evening_praise:    { label: '저녁찬양', auto: false },
  offering_song:     { label: '헌금송', auto: false },
};

export const SESSION_TYPE_KEYS = Object.keys(SESSION_TYPES);

export function getSessionId(dateStr, sessionType) {
  return `${dateStr}_${sessionType}`;
}

export function parseSessionId(sessionId) {
  // 새 형식: "2026-02-22_saturday_practice"
  // 레거시: "2026-02-22" (날짜만)
  const match = sessionId.match(/^(\d{4}-\d{2}-\d{2})(?:_(.+))?$/);
  if (!match) return { date: sessionId, type: null };
  return { date: match[1], type: match[2] || null };
}

export function getSessionTypeLabel(sessionType) {
  if (!sessionType) return '';
  return SESSION_TYPES[sessionType]?.label || sessionType;
}

export function inferLegacySessionType(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const dow = d.getDay();
  if (dow === 0) return 'sunday_prayer';
  if (dow === 6) return 'saturday_practice';
  return null;
}
