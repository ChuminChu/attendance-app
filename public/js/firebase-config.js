// Firebase SDK (compat mode - CDN 스크립트와 함께 사용)
// 각 HTML 페이지의 <script> 태그로 Firebase SDK가 로드된 후 이 파일이 실행됩니다.

const firebaseConfig = {
  apiKey: "AIzaSyCgZTwr0TFSw4rW0SL1KTiieZJh9ecoz0s",
  authDomain: "dkdl-f7aec.firebaseapp.com",
  projectId: "dkdl-f7aec",
  storageBucket: "dkdl-f7aec.firebasestorage.app",
  messagingSenderId: "177241223871",
  appId: "1:177241223871:web:1827cd39cf9d57abf00c0a",
  measurementId: "G-PM1N7X9HMF"
};

// Initialize Firebase (compat SDK 사용)
// window.firebase는 CDN 스크립트로 로드된 전역 객체
const firebaseApp = window.firebase;
firebaseApp.initializeApp(firebaseConfig);

const db = firebaseApp.firestore();
const auth = firebaseApp.auth();

// 오프라인 캐시 활성화 - 멀티탭 동기화를 비활성화하여 탭 잠금 경합 방지
db.enablePersistence().catch(() => {});

export { db, auth, firebaseApp as firebase };
