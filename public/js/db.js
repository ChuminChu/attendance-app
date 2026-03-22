import { db, firebase } from './firebase-config.js';
import { parseSessionId } from './session-types.js';

const serverTimestamp = firebase.firestore.FieldValue.serverTimestamp;

// ==================== Students ====================

export async function getAllStudents(activeOnly = true) {
  let snap;
  if (activeOnly) {
    snap = await db.collection('students').where('isActive', '==', true).get();
  } else {
    snap = await db.collection('students').get();
  }
  const docs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  docs.sort((a, b) => (a.grade || '').localeCompare(b.grade || '') || (a.name || '').localeCompare(b.name || ''));
  return docs;
}

export async function getStudentsByGrade(grade) {
  const snap = await db.collection('students')
    .where('isActive', '==', true)
    .where('grade', '==', grade)
    .get();
  const docs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  docs.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  return docs;
}

export async function getStudentById(studentId) {
  const doc = await db.collection('students').doc(studentId).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

export async function getStudentByDeviceUUID(uuid) {
  const snap = await db.collection('students')
    .where('deviceUUID', '==', uuid)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { id: doc.id, ...doc.data() };
}

export async function createStudent(name, grade) {
  const docRef = await db.collection('students').add({
    name,
    grade,
    deviceUUID: null,
    isActive: true,
    createdAt: serverTimestamp()
  });
  return docRef.id;
}

export async function updateStudent(studentId, data) {
  await db.collection('students').doc(studentId).update({
    ...data,
    updatedAt: serverTimestamp()
  });
}

export async function deleteStudent(studentId) {
  await db.collection('students').doc(studentId).update({
    isActive: false,
    updatedAt: serverTimestamp()
  });
}

export async function registerDevice(studentId, uuid) {
  await db.collection('students').doc(studentId).update({
    deviceUUID: uuid,
    registeredAt: serverTimestamp()
  });
}

export async function resetDevice(studentId) {
  await db.collection('students').doc(studentId).update({
    deviceUUID: null
  });
}

// ==================== Sessions ====================

export async function getSession(sessionId) {
  const doc = await db.collection('attendance_sessions').doc(sessionId).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

export async function getSessionsByDate(dateStr) {
  const snap = await db.collection('attendance_sessions')
    .where('date', '==', dateStr)
    .get();
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function getSessionDatesInMonth(year, month) {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;
  const snap = await db.collection('attendance_sessions')
    .where('date', '>=', startDate)
    .where('date', '<=', endDate)
    .get();
  const dates = new Set();
  snap.docs.forEach(doc => dates.add(doc.data().date));
  return dates;
}

export async function createSession(sessionId, token, createdBy, openTime = '18:00', closeTime = '23:59', sessionType = null, lateThreshold = null) {
  const { date } = parseSessionId(sessionId);
  const data = {
    date,
    sessionType,
    token,
    createdBy,
    isActive: true,
    openTime,
    closeTime,
    createdAt: serverTimestamp()
  };
  if (lateThreshold) data.lateThreshold = lateThreshold;
  await db.collection('attendance_sessions').doc(sessionId).set(data);
}

export async function updateSession(sessionId, data) {
  await db.collection('attendance_sessions').doc(sessionId).update(data);
}

// ==================== Attendance Records ====================

export function getRecordId(sessionId, studentId) {
  return `${sessionId}_${studentId}`;
}

export async function getRecord(sessionId, studentId) {
  const recordId = getRecordId(sessionId, studentId);
  const doc = await db.collection('attendance_records').doc(recordId).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

// 날짜 기반 조회 (통계/하위호환용)
export async function getRecordsBySession(sessionDate) {
  const snap = await db.collection('attendance_records')
    .where('sessionDate', '==', sessionDate)
    .get();
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

// 세션ID 기반 조회
export async function getRecordsBySessionId(sessionId) {
  const snap = await db.collection('attendance_records')
    .where('sessionId', '==', sessionId)
    .get();
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function getRecordsByStudent(studentId, limitCount = 52) {
  const snap = await db.collection('attendance_records')
    .where('studentId', '==', studentId)
    .orderBy('sessionDate', 'desc')
    .limit(limitCount)
    .get();
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function getVisibleRecordsByStudent(studentId, limitCount = 52) {
  const snap = await db.collection('attendance_records')
    .where('studentId', '==', studentId)
    .where('isHidden', '==', false)
    .orderBy('sessionDate', 'desc')
    .limit(limitCount)
    .get();
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function createAttendanceRecord(sessionId, studentId, studentName, studentGrade, status, method, markedBy, reason = '') {
  const { date, type } = parseSessionId(sessionId);
  const recordId = getRecordId(sessionId, studentId);
  await db.collection('attendance_records').doc(recordId).set({
    sessionDate: date,
    sessionId,
    sessionType: type,
    studentId,
    studentName,
    studentGrade,
    status,
    markedAt: serverTimestamp(),
    markedBy,
    method,
    reason,
    isHidden: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function updateRecord(recordId, data) {
  await db.collection('attendance_records').doc(recordId).update({
    ...data,
    updatedAt: serverTimestamp()
  });
}

export async function updateReason(sessionId, studentId, reason) {
  const recordId = getRecordId(sessionId, studentId);
  await db.collection('attendance_records').doc(recordId).update({
    reason,
    updatedAt: serverTimestamp()
  });
}

// ==================== Real-time Listeners ====================

// 날짜 기반 리스너 (대시보드 - 전체 집계용)
export function onSessionRecords(sessionDate, callback) {
  return db.collection('attendance_records')
    .where('sessionDate', '==', sessionDate)
    .onSnapshot(snap => {
      const records = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(records);
    });
}

// 세션ID 기반 리스너 (QR 표시 - 특정 세션용)
export function onSessionRecordsById(sessionId, callback) {
  return db.collection('attendance_records')
    .where('sessionId', '==', sessionId)
    .onSnapshot(snap => {
      const records = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(records);
    });
}

// ==================== Config ====================

export async function getAppConfig() {
  const doc = await db.collection('config').doc('app').get();
  if (!doc.exists) {
    return {
      churchName: 'OO교회 청소년부',
      attendanceDay: 6,
      openTime: '18:00',
      lateThreshold: '18:31'
    };
  }
  return doc.data();
}

export async function updateAppConfig(data) {
  await db.collection('config').doc('app').set(data, { merge: true });
}

// ==================== Admin ====================

export async function getAdminDoc(uid) {
  const doc = await db.collection('admins').doc(uid).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}
