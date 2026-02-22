// KST (Korean Standard Time) 유틸리티

export function getKSTNow() {
  const now = new Date();
  // KST = UTC + 9
  const kstOffset = 9 * 60;
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  return new Date(utc + (kstOffset * 60000));
}

export function getTodayDateString() {
  const kst = getKSTNow();
  const y = kst.getFullYear();
  const m = String(kst.getMonth() + 1).padStart(2, '0');
  const d = String(kst.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isSaturday() {
  return getKSTNow().getDay() === 6;
}

export function isSunday() {
  return getKSTNow().getDay() === 0;
}

export function isAttendanceDay() {
  const day = getKSTNow().getDay();
  return day === 6 || day === 0; // 토요일 또는 일요일
}

// 요일별 출석 설정 반환
export function getTodayAttendanceConfig() {
  const day = getKSTNow().getDay();
  if (day === 0) { // 일요일
    return { openTime: '09:00', lateThreshold: '09:05', label: '일요일 예배' };
  }
  // 토요일 (기본)
  return { openTime: '18:00', lateThreshold: '18:31', label: '토요일 모임' };
}

export function getAttendanceStatus(openTime, closeTime = '23:59', lateThreshold = null) {
  const kst = getKSTNow();
  const hour = kst.getHours();
  const minute = kst.getMinutes();
  const now = hour * 60 + minute;

  const [openH, openM] = openTime.split(':').map(Number);
  const [closeH, closeM] = closeTime.split(':').map(Number);

  if (now < openH * 60 + openM) return 'early';
  if (now >= closeH * 60 + closeM) return 'closed';
  if (lateThreshold) {
    const [lateH, lateM] = lateThreshold.split(':').map(Number);
    if (now >= lateH * 60 + lateM) return 'late';
  }
  return 'present';
}

export function isAttendanceOpen(openTime = "18:00") {
  const kst = getKSTNow();
  const hour = kst.getHours();
  const minute = kst.getMinutes();
  const [openHour, openMin] = openTime.split(':').map(Number);

  return hour > openHour || (hour === openHour && minute >= openMin);
}

export function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const dayNames = ['일', '월', '화', '수', '목', '금', '토'];
  const dayName = dayNames[d.getDay()];
  return `${month}월 ${day}일 (${dayName})`;
}

export function formatTime(timestamp) {
  if (!timestamp) return '';
  const d = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const kstOffset = 9 * 60;
  const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
  const kst = new Date(utc + (kstOffset * 60000));
  const h = String(kst.getHours()).padStart(2, '0');
  const m = String(kst.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function getStatusLabel(status) {
  const labels = {
    present: '출석',
    late: '지각',
    absent: '결석',
    excused: '사유결석'
  };
  return labels[status] || status;
}

export function getStatusColor(status) {
  const colors = {
    present: 'bg-green-100 text-green-800',
    late: 'bg-yellow-100 text-yellow-800',
    absent: 'bg-red-100 text-red-800',
    excused: 'bg-blue-100 text-blue-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export function getStatusDot(status) {
  const dots = {
    present: 'bg-green-500',
    late: 'bg-yellow-500',
    absent: 'bg-red-500',
    excused: 'bg-blue-500'
  };
  return dots[status] || 'bg-gray-300';
}

// 최근 N주간의 출석일(토+일) 날짜 배열 반환
export function getRecentAttendanceDays(weeks = 52) {
  const days = [];
  const kst = getKSTNow();
  const today = new Date(kst.getFullYear(), kst.getMonth(), kst.getDate());

  // 오늘부터 거슬러 올라가며 토/일 수집
  for (let i = 0; i <= weeks * 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dow = d.getDay();
    if (dow === 6 || dow === 0) { // 토요일 또는 일요일
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      days.push(`${y}-${m}-${dd}`);
    }
  }
  return days;
}

// 하위 호환용
export function getRecentSaturdays(weeks = 52) {
  return getRecentAttendanceDays(weeks);
}
