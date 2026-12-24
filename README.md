# 오해 — 의료 오진 사례 아카이브 (Frontend)

> 실제 논문에 보고된 **의료 오진 사례**를 모아 검색·학습할 수 있게 만든 웹 서비스입니다.
> 2025 학술제 출품작입니다.

이 저장소는 **프론트엔드(Next.js)** 입니다. 백엔드(Spring Boot)는 [SGpA/demo](https://github.com/SGpA/demo)에 있습니다.

---

## 프로젝트 소개

### 목적
오진(misdiagnosis)은 환자 안전과 직결되지만, 실제 사례는 여러 논문에 흩어져 있어서 한곳에서 찾아보기 어렵습니다.
이 프로젝트는 PubMed(미국 국립보건원 NIH의 의학 논문 데이터베이스)에서 오진 관련 논문을 자동으로 수집합니다.
수집한 사례를 **검색하고, 저장하고, 질문할 수 있는** 형태로 제공해서 오진 사례로 학습할 수 있는 환경을 만드는 것이 목표입니다.

### 대상
- **의대생·간호학과 등 보건의료 계열 학생**: 실제 오진 사례로 감별 진단을 학습
- **의료계 종사자**: 비슷한 증례와 오진 패턴을 빠르게 찾아보기
- **관리자**: 사례 데이터 수집·수정과 회원 관리

### 주요 기능

| 기능 | 설명 |
|---|---|
| 사례 수집 | 관리자가 버튼을 누르면 PubMed API에서 오진 관련 논문을 가져와 저장 (중복 제외, 진행 중 중지 가능) |
| 사례 검색 | 키워드 검색(제목·초록·초기 진단·정확한 진단·태그·저자), 태그 다중 필터, 정렬, **페이지네이션(20건씩)** |
| 사례 상세 | 초록, 초기 진단과 정확한 진단 비교(관리자가 입력), 저자·발행일·키워드, 원문 링크 |
| 북마크 | 로그인한 사용자가 사례를 저장하고 마이페이지에서 모아 보기 |
| 커뮤니티 | 회원끼리 사례에 대한 의견을 나누는 게시판. 글에 사례를 최대 3개 첨부하면 읽는 사람이 팝업으로 요약을 바로 확인. 댓글, 사례 상세에서 [이 사례로 글쓰기] |
| AI 챗봇 | Google Gemini 기반 질의응답 (화면 우측 하단 버튼) |
| 회원 | 회원가입·로그인(세션 방식), 비밀번호 변경, 이메일로 비밀번호 재설정 |
| 관리자 | 회원 목록·권한 변경·삭제, 사례 수정·삭제, 데이터 가져오기 |

### 기술 스택

| 구분 | 사용 기술 |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, Tailwind CSS 4, shadcn/ui (Radix UI), lucide-react |
| Backend | Spring Boot 3.5, Java 17, Spring Security (세션 인증), Spring Data MongoDB, Spring Mail, Lombok |
| Database | MongoDB |
| 외부 API | NCBI E-utilities (PubMed 논문 검색·조회), Google Gemini API (`gemini-2.5-flash`, 챗봇) |
| 빌드·도구 | npm, Gradle, Git / GitHub |

### 시스템 구성

```
[브라우저] ──▶ Next.js (localhost:3000)
                  │  fetch (쿠키 세션, credentials: include)
                  ▼
            Spring Boot (localhost:8080/api) ──▶ MongoDB (misdiagnosisDB)
                  │
                  ├──▶ PubMed E-utilities  (사례 수집)
                  ├──▶ Google Gemini API   (챗봇)
                  └──▶ Gmail SMTP          (비밀번호 재설정 메일)
```

---

## 성능 개선: 페이지네이션

사례가 많아졌을 때를 가정해, 검색 화면을 **20건씩 페이지로 나눠 불러오는 방식**과 **전체를 한 번에 불러오는 방식**의 로딩 시간을 비교했습니다.

**측정 조건**
- DB 사례 30,000건 (실제 수집 791건 + 더미 29,209건, 측정용 별도 DB 사용)
- 로컬 PC, Chrome(헤드리스), 운영 빌드(`next build`)
- 적용 5회, 미적용 3회의 중앙값

| 항목 | 페이지네이션 적용 (20건) | 미적용 (30,000건 한 번에) |
|---|---:|---:|
| 페이지 진입 → 화면 표시 | **약 0.11초** | **약 43.6초** (회차별 40.8~56.1초) |
| 화면 요소(DOM) 수 | 약 900개 | 약 111만 개 |
| API 응답 크기 | 약 18 KB | 약 46 MB |

서버 응답만 비교하면 0.03초 대 0.58초로 차이가 크지 않았습니다.
진짜 병목은 **브라우저가 카드 30,000개를 그리는 렌더링 단계**였습니다.
미적용 방식에서는 화면이 다 나온 뒤에도 한동안 페이지가 클릭이나 스크롤에 반응하지 않았습니다.

같은 측정 과정에서 다음 두 가지도 함께 개선했습니다.
- **GET 요청마다 CORS 사전 요청(OPTIONS)이 붙던 문제**: 본문이 없는 요청에는 `Content-Type`을 붙이지 않도록 바꿔서, 요청당 왕복이 한 번 줄었습니다.
- **검색 조건이 바뀔 때 이전 요청 처리**: `AbortController`로 이전 요청을 취소해서, 늦게 도착한 옛 응답이 최신 결과를 덮어쓰지 않게 했습니다.

---

## 실행 방법

### 사전 준비
- Node.js 18.17 이상
- 백엔드 서버 실행 ([SGpA/demo](https://github.com/SGpA/demo) README 참고)

### 설치 및 실행

```bash
npm install
npm run dev        # http://localhost:3000
```

운영 빌드로 실행할 때:

```bash
npm run build
npm run start
```

### 환경 변수 (선택)

백엔드 주소는 기본값 `http://localhost:8080/api`를 씁니다. 다른 주소를 쓰려면 프로젝트 루트에 `.env.local`을 만드세요.

```bash
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

> 프론트엔드 주소가 `http://localhost:3000`이 아니면, 백엔드의 CORS 허용 주소(`app.cors.allowed-origins`)에도 그 주소를 추가해야 합니다.

---

## 화면 구성

| 경로 | 화면 |
|---|---|
| `/` | 메인 (검색창, 최근 등록된 사례) |
| `/search` | 사례 검색 (키워드·태그 필터·정렬·페이지네이션) |
| `/cases/[id]` | 사례 상세 (진단 비교, 요약, 북마크, 공유) |
| `/community` | 커뮤니티 글 목록 (20건씩) |
| `/community/new` | 글쓰기 (`?caseId=` 로 들어오면 해당 사례가 첨부된 상태로 시작) |
| `/community/[id]` | 글 상세 (첨부 사례 요약 팝업, 댓글) |
| `/community/[id]/edit` | 글 수정 (작성자 본인) |
| `/my-page` | 마이페이지 (프로필, 북마크 목록, 설정) |
| `/auth/login`, `/auth/register` | 로그인, 회원가입 |
| `/auth/forgot-password`, `/auth/change-password` | 비밀번호 찾기·재설정 |
| `/admin` | 관리자 (회원 관리, 사례 관리, 데이터 가져오기) |
| `/admin/cases/[id]/modify` | 관리자 사례 수정 |

## 폴더 구조

```
medical-case-archive/
├── app/                # 페이지 (Next.js App Router)
│   ├── search/         #   사례 검색
│   ├── cases/[id]/     #   사례 상세
│   ├── community/      #   커뮤니티 게시판 (목록·글쓰기·상세·수정)
│   ├── my-page/        #   마이페이지
│   ├── auth/           #   로그인·회원가입·비밀번호
│   └── admin/          #   관리자
├── components/         # 공통 컴포넌트 (case-card, header, Chatbot 등)
│   ├── community/      #   글 작성 폼, 사례 첨부·요약 팝업
│   └── ui/             #   shadcn/ui 기본 컴포넌트
├── context/            # 로그인 사용자 상태 (UserProvider)
├── hooks/              # 커스텀 훅 (toast 등)
├── lib/api.js          # 백엔드 API 클라이언트
├── public/             # 정적 파일 (이미지, 파비콘)
└── styles/
```
