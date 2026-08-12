# Personal Finance Dashboard

수입·지출·저축·투자·자산·부채를 한눈에 관리하는 **개인 자산관리 가계부** 웹앱입니다.

> Repository: [ronafa-debug/personal_finance_dashboard](https://github.com/ronafa-debug/personal_finance_dashboard)

---

## 프로젝트 목표

단순한 지출 기록장이 아니라, 전체 재무 상태를 파악할 수 있는 Dashboard를 제공합니다.

- 수입 / 지출 / 저축 / 투자 거래 기록
- 자산·부채 관리
- 순자산, 저축+투자율 등 자동 계산
- 월별·카테고리별 차트 분석
- **Supabase Auth + PostgreSQL** 계정별 저장 (v2.0)
- **회원가입 없이 체험하기** (게스트 모드 + Mock 예시 데이터)
- **Gemini 재무 챗봇** — 상담·지출 분석 + 채팅으로 가계부 기록 CRUD (v2.2)

### 설계 원칙

저축과 투자는 **생활 지출과 분리**합니다.

```text
월급 5,000,000
생활비 2,500,000  → 지출
적금   500,000  → 저축
주식 1,000,000  → 투자
```

---

## 기술 스택

| 구분 | 기술 |
|------|------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| UI | React 19, Tailwind CSS 4 |
| Charts | Recharts |
| Auth | Supabase Authentication |
| Database | Supabase PostgreSQL + RLS |
| Guest mode | LocalStorage (Mock 시드) |
| AI Chat | Google Gemini (`@google/generative-ai`, 기본 `gemini-3.5-flash`) |

---

## 주요 기능

### 인증 (v2.0)
- 회원가입 `/signup`, 로그인 `/login`, 로그아웃
- 미들웨어로 비로그인 접근 보호
- **회원가입 없이 체험하기** — 가입 없이 Dashboard 사용 가능

### 데이터 모드
| 모드 | 저장소 | 초기 데이터 |
|------|--------|-------------|
| 로그인 계정 | Supabase PostgreSQL | **빈 상태** (직접 기록) |
| 체험(게스트) | 브라우저 LocalStorage | **Mock 예시 데이터** |

### Dashboard / 거래 / 자산·부채
- 요약 카드, 월간 재무, 자산 현황
- Recharts: 월별 수입·지출, 지출 카테고리, 자산 구성, 순자산 변화
- 수입·지출·저축·투자 CRUD
- 자산·부채 CRUD, 순자산 즉시 재계산

### Gemini 재무 챗봇 (v2.1 → v2.2)
- 플로팅 채팅 UI (`components/chat/FinanceChatbot.tsx`)
- `POST /api/chat` — 서버에서 API 키로 Gemini 호출 (키는 브라우저에 노출되지 않음)
- **일반 대화**: 재무·가계부 관련 Q&A
- **지출 분석**: 현재 선택 월의 수입·지출·저축·투자·카테고리 요약을 프롬프트에 포함
- **채팅 CRUD (v2.2)**: 자연어로 수입·지출·저축·투자 **추가 / 수정 / 삭제**
  - 예: `수입 30만원 추가해줘`, `오늘 식비 12000원 기록`, `저 지출 삭제해줘`
  - Gemini가 JSON `actions`를 반환 → UI에서 **적용/취소** 확인 후 `FinanceContext`로 저장
  - 게스트(LocalStorage)·로그인(Supabase) 모두 동일 경로
  - 자산·부채는 챗봇 CRUD 미지원 (거래만)
- 대상이 애매하면 적용 없이 되물음

### 반응형
- Desktop: Sidebar + Main
- Mobile: Header + Bottom Nav(중앙 추가) + Drawer

---

## 환경 변수

`.env.example`을 복사해 `.env.local`을 만듭니다. **`.env.local`은 커밋하지 마세요.**

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Google AI Studio (https://aistudio.google.com/apikey)
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
# 선택 (기본: gemini-3.5-flash)
# GEMINI_MODEL=gemini-3.5-flash
```

키·모델 변경 후에는 **개발 서버를 재시작**해야 반영됩니다.

---

## Supabase 연결 방법

1. [Supabase Dashboard](https://supabase.com/dashboard)에서 프로젝트 생성
2. **Project Settings → API**에서 복사
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`  
     예: `https://xxxxxxxx.supabase.co`  
     ⚠️ `/rest/v1/` 는 붙이지 마세요
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. 프로젝트 루트 `.env.local` 작성 (`.env.example` 참고)
4. **SQL Editor**에서 `supabase/schema.sql` 전체 실행
5. (개발 편의) Authentication → Email → Confirm email 끄기
6. `npm run dev` 재시작 후 `/signup` 또는 **체험하기**

---

## Gemini 챗봇 설정

1. [Google AI Studio](https://aistudio.google.com/apikey)에서 API 키 발급
2. `.env.local`에 `GEMINI_API_KEY` 저장 후 서버 재시작
3. 앱 우측 하단 채팅 버튼으로 상담·지출 분석·기록 요청 사용

신규 API 키·프로젝트는 구형 Flash(`gemini-2.0-flash`, `gemini-2.5-flash`)에 접근이 제한될 수 있습니다. 기본값은 **`gemini-3.5-flash`** 입니다. 다른 모델이 필요하면 `GEMINI_MODEL`로 지정하세요.

---

## 화면 구조

```text
/login          로그인 (+ 체험하기)
/signup         회원가입 (+ 체험하기)
/               Dashboard
/income         수입
/expense        지출
/savings        저축
/investment     투자
/assets         자산
/liabilities    부채
/transactions   전체 거래내역
POST /api/chat  Gemini 채팅 API (상담 + 거래 actions)
```

---

## 폴더 구조

```text
app/                      # 페이지 (login, signup 포함)
app/api/chat/             # Gemini 채팅 API Route
components/
  chat/FinanceChatbot.tsx # 재무 챗봇 UI (적용/취소 포함)
context/
  AuthContext.tsx         # Auth + 게스트 모드
  FinanceContext.tsx      # Supabase / Guest CRUD
lib/
  calculations.ts         # 재무 계산 (중앙화)
  mockData.ts             # 체험 모드 시드용
  storage.ts              # 게스트 LocalStorage
  validators.ts
  format.ts
  gemini/
    client.ts             # Gemini 클라이언트 (모델·JSON 모드)
    financeContext.ts     # 프롬프트·월간 컨텍스트·거래 id 목록
    chatActions.ts        # create/update/delete 액션 파싱·검증
  supabase/
    client.ts / server.ts / middleware.ts / finance.ts / env.ts
middleware.ts
supabase/schema.sql       # PostgreSQL DDL + RLS
```

---

## 재무 계산

모든 금액 계산은 `lib/calculations.ts`에서 수행합니다.

| 항목 | 공식 |
|------|------|
| 총수입 | 수입 거래 합계 |
| 총지출 | 지출 거래 합계 (저축·투자 제외) |
| 총저축 | 저축 거래 합계 |
| 총투자 | 투자 거래 합계 |
| 총자산 | 보유 자산 현재가치 합계 |
| 총부채 | 부채 잔액 합계 |
| 순자산 | 총자산 − 총부채 |
| 저축+투자율 | (저축 + 투자) ÷ 수입 × 100 |

---

## 시작하기

```bash
npm install
cp .env.example .env.local   # Supabase + Gemini 값 채우기
# supabase/schema.sql 을 SQL Editor에서 실행
npm run dev
```

```bash
npm run build
npm start
npx tsx scripts/phase9-test.ts
```

---

## 오류 수정 및 개선 사항

### 1. Supabase URL 경로 오류 (`Invalid path specified in request URL`)
- **증상**: 회원가입/로그인 시 빨간 에러 메시지
- **원인**: `NEXT_PUBLIC_SUPABASE_URL`에 `/rest/v1/`가 포함됨
- **조치**: Project URL은 `https://{ref}.supabase.co`만 사용. `lib/supabase/env.ts`에서 `/rest/v1` 자동 제거

### 2. FinanceProvider / 인증 Context
- **증상**: `useFinance must be used within FinanceProvider`
- **조치**: `AppShell`에서 `AuthProvider` + `FinanceProvider`로 전체 감싸기

### 3. 신규 계정 Mock 자동 시드
- **증상**: 가입 직후 예시 데이터가 들어가 실제 기록과 혼동
- **조치**: 로그인 계정은 **빈 상태**로 시작. Mock은 **체험 모드만** 시드

### 4. 비회원 체험 불가
- **증상**: 가입 없이는 앱을 볼 수 없음
- **조치**: 게스트 쿠키 + LocalStorage 체험 모드, 헤더에「가입하고 저장」안내

### 5. 금액·필수값 검증
- 금액 미입력 / 음수·0 / 필수 누락 시 한국어 안내 (`lib/validators.ts`)

### 6. CRUD 후 Dashboard 미반영
- Context 상태 갱신 + 계산 함수 재실행으로 요약·차트 즉시 반영

### 7. 모바일 사용성
- Bottom Nav, Drawer, 모달 스크롤, safe-area 여백

### 8. Hot Reload props 불일치
- 로딩(`ready`)·빈 배열 처리로 TypeError 방지

### 9. Gemini API 키 미반영
- **증상**: 채팅 시 `GEMINI_API_KEY가 설정되지 않았습니다`
- **원인**: 에디터에만 키가 있고 `.env.local`에 저장되지 않았거나, 저장 후 서버 미재시작
- **조치**: `.env.local`에 키 저장 후 `npm run dev` 재시작. 키는 서버 Route에서만 사용

### 10. Gemini 모델 404 (`models/gemini-2.0-flash` / `gemini-2.5-flash` no longer available)
- **증상**: `[GoogleGenerativeAI Error] ... 404 Not Found` — 신규 사용자에게 해당 모델 제공 안 됨
- **원인**: 신규 API 키·프로젝트는 구형 Flash 접근이 제한됨 (Google 용량·마이그레이션 정책)
- **조치**: 기본 모델을 `gemini-3.5-flash`로 변경 (`lib/gemini/client.ts`). 필요 시 `GEMINI_MODEL`로 오버라이드

### 11. 챗봇이 가계부 기록을 수정하지 못함
- **증상**: 「수입 30만원 추가해줘」 등에도 안내 문장만 나오고 실제 미반영
- **원인**: v2.1 챗봇은 읽기 전용(상담·분석)만 지원
- **조치 (v2.2)**: JSON `actions`(create/update/delete) + 적용/취소 UI + `FinanceContext` CRUD 연동. 거래 id를 컨텍스트에 포함해 수정·삭제 대상을 지정

---

## 버전 요약

| 버전 | 내용 |
|------|------|
| v1.0 | UI, Mock, LocalStorage, 차트, 반응형 |
| v2.0 | Supabase Auth + PostgreSQL, RLS, 게스트 체험(Mock), 신규 계정 빈 시작 |
| v2.1 | Gemini 재무 챗봇(일반 대화·지출 분석), 모델 `gemini-3.5-flash` |
| v2.2 | 챗봇으로 수입·지출·저축·투자 추가/수정/삭제 (적용 확인) |

---

## 라이선스

Private / Personal project.
