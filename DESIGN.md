# 교회 출석체크 웹앱 설계서

## Context
교회 청소년부에서 사용할 출석체크 웹앱. 개인정보 최소화(이름+학년만), 토요일 저녁 QR 기반 출석, 학생용/관리자용 분리. 향후 공지, 투표, 큐티 등 확장 예정.

## 기술 스택
- **Frontend**: HTML + Tailwind CSS(CDN) + Vanilla JS (ES Modules)
- **Backend**: Firebase (Firestore + Auth + Hosting)
- **QR 생성**: qrcode.js / **QR 스캔**: html5-qrcode
- **배포**: Firebase Hosting (무료 티어)

---

## Firestore 데이터 모델

### `students/{studentId}`
| 필드 | 타입 | 설명 |
|------|------|------|
| name | string | 학생 이름 |
| grade | string | "중1", "고2" 등 |
| deviceUUID | string/null | 등록된 기기 UUID |
| isActive | boolean | 활성 여부 (soft delete) |
| createdAt | timestamp | 생성일 |

### `attendance_sessions/{YYYY-MM-DD}`
| 필드 | 타입 | 설명 |
|------|------|------|
| date | string | 토요일 날짜 |
| token | string | 랜덤 QR 토큰 |
| createdBy | string | "system" 또는 admin UID |
| isActive | boolean | 세션 활성 여부 |
| openTime | string | "18:00" |
| lateThreshold | string | "18:31" |

### `attendance_records/{sessionDate_studentId}`
| 필드 | 타입 | 설명 |
|------|------|------|
| sessionDate | string | 세션 날짜 |
| studentId | string | 학생 ID |
| studentName | string | 비정규화 (조회 효율) |
| studentGrade | string | 비정규화 |
| status | string | "present" / "late" / "absent" / "excused" |
| markedAt | timestamp | 출석 시각 |
| markedBy | string | "self" 또는 admin UID |
| method | string | "qr_scan" / "manual" |
| reason | string | 지각/결석 사유 |
| isHidden | boolean | 관리자가 숨김 처리 |

### `admins/{uid}` - Firebase Auth UID가 문서 ID
| 필드 | 타입 | 설명 |
|------|------|------|
| email | string | 로그인 이메일 |
| displayName | string | 표시 이름 |
| role | string | "superadmin" / "teacher" |
| isActive | boolean | 활성 여부 |

### `config/app` - 전역 설정
| 필드 | 타입 | 설명 |
|------|------|------|
| churchName | string | "OO교회 청소년부" |
| attendanceDay | number | 6 (토요일) |
| openTime | string | "18:00" |
| lateThreshold | string | "18:31" |

### `posts/{postId}` - 향후 확장용
| 필드 | 타입 | 설명 |
|------|------|------|
| title | string | 제목 |
| content | string | 내용 |
| type | string | "announcement" / "vote" / "general" |
| isPublished | boolean | 공개 여부 |

---

## 핵심 플로우

### QR 출석 플로우
1. 관리자가 `/admin/qr-display.html` 열면 → 자동으로 오늘 세션 생성 + QR 표시
2. QR에는 URL 포함: `https://{domain}/student/scan.html?token=xxx&session=2026-02-21`
3. 학생이 폰 카메라로 QR 스캔 → URL 열림 → 기기 UUID 자동 매칭 → 출석 처리
4. 18:00~18:30 = 출석, 18:31~ = 지각

### 기기 등록 플로우
1. 최초 방문 → 학년 선택 → 이름 선택 → 확인
2. `crypto.randomUUID()`로 UUID 생성 → localStorage + Firestore에 저장
3. 이후 방문 시 자동 인식

### 세션 생성 방식
- **Lazy Creation**: 관리자가 QR 표시 페이지 열 때 자동 생성 (서버리스, 무료)
- 학생이 접근 시 세션이 없으면 "아직 출석이 시작되지 않았습니다" 표시

---

## 파일 구조

```
~/church-app/
├── firebase.json
├── firestore.rules
├── firestore.indexes.json
├── DESIGN.md                     # 이 파일
│
└── public/
    ├── index.html                # 랜딩 (기기 확인 → 라우팅)
    ├── css/app.css               # 커스텀 스타일
    │
    ├── js/
    │   ├── firebase-config.js    # Firebase 초기화
    │   ├── auth.js               # 관리자 인증 헬퍼
    │   ├── device.js             # UUID 생성/관리
    │   ├── db.js                 # Firestore CRUD
    │   ├── session.js            # 출석 세션 로직
    │   ├── qr-generate.js        # QR 생성 (관리자)
    │   ├── qr-scan.js            # QR 스캔 (학생)
    │   ├── utils.js              # 날짜/시간 유틸 (KST)
    │   └── ui.js                 # 토스트, 모달, 로딩
    │
    ├── student/
    │   ├── register.html         # 기기 등록 (이름 선택)
    │   ├── home.html             # 학생 메인 (오늘 출석 상태)
    │   ├── scan.html             # QR 스캔 + URL 자동 처리
    │   ├── history.html          # 내 출석 기록 (1년)
    │   └── friends.html          # 친구 출석 현황
    │
    └── admin/
        ├── login.html            # 관리자 로그인
        ├── dashboard.html        # 대시보드 (오늘 현황)
        ├── students.html         # 학생 CRUD 관리
        ├── attendance.html       # 출석 상세 + 수동 처리
        ├── qr-display.html       # QR 코드 전체화면 표시
        └── history.html          # 연간 출석 기록 + 필터
```

---

## 확장 계획 (Flutter + Spring Boot)

### 앱 전환 시
1. **Flutter** 앱에서 동일한 Firebase 프로젝트 연동
2. `device_info_plus` 패키지로 기기 UUID 관리
3. `qr_code_scanner` 패키지로 QR 스캔
4. Firebase Auth는 Flutter에서 네이티브 지원

### Spring Boot 전환 시
1. Firebase Admin SDK로 토큰 검증
2. REST API로 `db.js`의 함수들을 대체
3. JPA + PostgreSQL로 Firestore 대체
4. Spring Security로 관리자 인증

---

## Firebase 설정 가이드

### 1. Firebase 프로젝트 생성
1. https://console.firebase.google.com 접속
2. "프로젝트 추가" → 프로젝트 이름 입력
3. Google Analytics는 선택사항 (비활성화 가능)

### 2. 웹 앱 등록
1. 프로젝트 설정 → "웹 앱 추가" (</> 아이콘)
2. 앱 이름 입력 → Firebase Hosting 체크
3. 표시되는 config 값을 `js/firebase-config.js`에 복사

### 3. Firestore 활성화
1. Firestore Database → "데이터베이스 만들기"
2. 위치: asia-northeast3 (서울)
3. 보안 규칙: "프로덕션 모드로 시작" 선택 후 `firestore.rules` 배포

### 4. Authentication 활성화
1. Authentication → "시작하기"
2. "이메일/비밀번호" 제공업체 활성화
3. "사용자 추가"로 관리자 계정 생성
4. 생성된 UID를 Firestore `admins` 컬렉션에 문서로 추가

### 5. 초기 데이터 설정
Firestore에 수동으로 추가:
- `config/app` 문서: churchName, attendanceDay(6), openTime("18:00"), lateThreshold("18:31")
- `admins/{uid}` 문서: email, displayName, role("superadmin"), isActive(true)
