// 기기 UUID 생성 및 관리

const DEVICE_UUID_KEY = 'church_device_uuid';
const STUDENT_ID_KEY = 'church_student_id';
const STUDENT_NAME_KEY = 'church_student_name';
const STUDENT_GRADE_KEY = 'church_student_grade';

export function getDeviceUUID() {
  return localStorage.getItem(DEVICE_UUID_KEY);
}

export function getStudentId() {
  return localStorage.getItem(STUDENT_ID_KEY);
}

export function getStudentName() {
  return localStorage.getItem(STUDENT_NAME_KEY);
}

export function getStudentGrade() {
  return localStorage.getItem(STUDENT_GRADE_KEY);
}

export function generateAndSaveUUID() {
  let uuid;
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    uuid = crypto.randomUUID();
  } else {
    // Fallback UUID v4
    uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  localStorage.setItem(DEVICE_UUID_KEY, uuid);
  return uuid;
}

export function saveStudentInfo(studentId, name, grade) {
  localStorage.setItem(STUDENT_ID_KEY, studentId);
  localStorage.setItem(STUDENT_NAME_KEY, name);
  localStorage.setItem(STUDENT_GRADE_KEY, grade);
}

export function isRegistered() {
  return !!(getDeviceUUID() && getStudentId());
}

export function clearRegistration() {
  localStorage.removeItem(DEVICE_UUID_KEY);
  localStorage.removeItem(STUDENT_ID_KEY);
  localStorage.removeItem(STUDENT_NAME_KEY);
  localStorage.removeItem(STUDENT_GRADE_KEY);
}
