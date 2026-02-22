import { db, firebase } from './firebase-config.js';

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

export async function getSession(dateStr) {
  const doc = await db.collection('attendance_sessions').doc(dateStr).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

export async function createSession(dateStr, token, createdBy, openTime = '18:00', lateThreshold = '18:31') {
  await db.collection('attendance_sessions').doc(dateStr).set({
    date: dateStr,
    token,
    createdBy,
    isActive: true,
    openTime,
    lateThreshold,
    createdAt: serverTimestamp()
  });
}

export async function updateSession(dateStr, data) {
  await db.collection('attendance_sessions').doc(dateStr).update(data);
}

// ==================== Attendance Records ====================

export function getRecordId(sessionDate, studentId) {
  return `${sessionDate}_${studentId}`;
}

export async function getRecord(sessionDate, studentId) {
  const recordId = getRecordId(sessionDate, studentId);
  const doc = await db.collection('attendance_records').doc(recordId).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

export async function getRecordsBySession(sessionDate) {
  const snap = await db.collection('attendance_records')
    .where('sessionDate', '==', sessionDate)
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

export async function createAttendanceRecord(sessionDate, studentId, studentName, studentGrade, status, method, markedBy, reason = '') {
  const recordId = getRecordId(sessionDate, studentId);
  await db.collection('attendance_records').doc(recordId).set({
    sessionDate,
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

export async function updateReason(sessionDate, studentId, reason) {
  const recordId = getRecordId(sessionDate, studentId);
  await db.collection('attendance_records').doc(recordId).update({
    reason,
    updatedAt: serverTimestamp()
  });
}

// ==================== Real-time Listeners ====================

export function onSessionRecords(sessionDate, callback) {
  return db.collection('attendance_records')
    .where('sessionDate', '==', sessionDate)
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
