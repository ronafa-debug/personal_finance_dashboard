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
- LocalStorage 기반 데이터 유지 (v1.0, DB·로그인 없음)

### 설계 원칙

저축과 투자는 **생활 지출과 분리**합니다.  
돈이 사라지는 소비가 아니라, 자산으로 이동·형성되는 행위로 취급합니다.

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
| Data (v1.0) | Mock Data + LocalStorage |
| Deploy | Vercel 예정 |

---

## 주요 기능

### Dashboard
- 총자산 / 순자산 / 이번 달 수입·지출 요약 카드
- 자산 현황 (현금·예금 / 투자 / 부동산 / 기타)
- 월간 재무 현황 (월 전환, 저축+투자율)
- 차트
  - 월별 수입/지출 (Bar)
  - 지출 카테고리 (Donut)
  - 자산 구성 (Pie)
  - 순자산 변화 (Line)

### 거래 관리
- `+ 기록 추가`로 수입 / 지출 / 저축 / 투자 등록
- 거래 수정·삭제
- 유형별 페이지 (`/income`, `/expense`, `/savings`, `/investment`)
- 전체 거래내역 (`/transactions`)

### 자산·부채
- 자산 등록/수정/삭제 (`/assets`)
- 부채 등록/수정/삭제 (`/liabilities`)
- 변경 시 순자산 즉시 재계산

### 데이터 저장
- LocalStorage 키
  - `finance_transactions`
  - `finance_assets`
  - `finance_liabilities`
  - `finance_net_worth_history`
- 최초 방문 시 Mock Data 시드, 이후 사용자 입력 유지
- 새로고침 후에도 데이터 유지

### 반응형
- Desktop: Sidebar + Main
- Mobile: Header + Bottom Navigation (중앙 추가 버튼) + Drawer 메뉴

---

## 화면 구조

```text
/               Dashboard
/income         수입
/expense        지출
/savings        저축
/investment     투자
/assets         자산
/liabilities    부채
/transactions   전체 거래내역
```

---

## 폴더 구조

```text
app/                  # App Router 페이지
components/
  common/             # Header, Sidebar, BottomNav, Modal, Button
  dashboard/          # 요약 카드, 차트, DashboardView
  transactions/       # 거래 폼·목록
  assets/             # 자산 폼
  liabilities/        # 부채 폼
context/              # FinanceContext (상태·CRUD)
lib/
  calculations.ts     # 재무 계산 (중앙화)
  storage.ts          # LocalStorage
  mockData.ts         # 초기 Mock Data
  validators.ts       # 입력 검증
  format.ts           # 원화·날짜 포맷
types/finance.ts      # Transaction / Asset / Liability 타입
scripts/phase9-test.ts
```

---

## 재무 계산

모든 금액 계산은 `lib/calculations.ts`에서 수행합니다. UI에서 직접 합산하지 않습니다.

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

금액은 화면에서 한국 원화 형식(`1,234,567원`)으로 표시합니다.

---

## 시작하기

### 요구 사항
- Node.js 20+
- npm

### 설치 및 실행

```bash
npm install
npm run dev
```

기본 주소: [http://localhost:3000](http://localhost:3000)

특정 포트 예시:

```bash
npm run dev -- -p 5158
```

### 빌드

```bash
npm run build
npm start
```

### 로직 테스트

```bash
npx tsx scripts/phase9-test.ts
```

---

## 개발 Phase 요약 (v1.0)

1. **Phase 1** — Next.js 프로젝트 및 기본 UI
2. **Phase 2** — Mock Data 연결
3. **Phase 3** — 재무 계산 로직
4. **Phase 4** — 기록 추가
5. **Phase 5** — LocalStorage
6. **Phase 6** — 수정 / 삭제
7. **Phase 7** — Recharts 차트
8. **Phase 8** — 반응형
9. **Phase 9** — 전체 시나리오 테스트

---

## 오류 수정 및 개선 사항

개발 과정에서 확인하고 반영한 주요 이슈입니다.

### 1. FinanceProvider 미적용으로 인한 런타임 오류
- **증상**: `useFinance must be used within FinanceProvider`
- **원인**: 거래 목록 등 Context 소비 컴포넌트가 Provider 밖에서 렌더되거나, HMR 중 레이아웃/페이지 갱신 타이밍이 어긋남
- **조치**: `AppShell`에서 `FinanceProvider`로 앱 전체를 감싸고, Dashboard는 `DashboardView` 클라이언트 컴포넌트로 데이터 구독

### 2. Hot Reload 중 props 불일치 (500)
- **증상**: `breakdown` / `history` / `transactions`가 `undefined`로 들어와 TypeError
- **원인**: Phase 전환 시 컴포넌트 props 시그니처와 페이지 데이터 전달이 일시적으로 불일치
- **조치**: Mock/계산 결과 props를 페이지·DashboardView에서 일괄 전달하도록 정리, 빈 배열/로딩 상태(`ready`) 처리 추가

### 3. 금액·필수값 검증 부재
- **증상**: 빈 금액, 음수, 필수 항목 누락 시에도 저장 시도 가능
- **조치**: `lib/validators.ts`에서 공통 검증  
  - 금액 미입력 → `금액을 입력해주세요.`  
  - 음수/0 → `올바른 금액을 입력해주세요.`  
  - 필수 누락 → `필수 정보를 입력해주세요.`

### 4. 데이터 새로고침 시 소실
- **증상**: 페이지 새로고침 후 입력 데이터 유지 불가 (초기 Mock만 표시)
- **조치**: `lib/storage.ts` + LocalStorage 연결, 최초 1회 Mock 시드 후 사용자 데이터 유지

### 5. 삭제/수정 후 Dashboard 미반영
- **증상**: 거래·자산·부채 변경이 요약/차트에 즉시 반영되지 않을 수 있음
- **조치**: Context 상태 갱신 → 계산 함수 재실행 → 요약·차트·목록 동시 업데이트. 자산/부채 변경 시 당월 순자산 히스토리도 동기화

### 6. 모바일 사용성
- **증상**: 좁은 화면에서 사이드바·긴 폼 접근이 불편
- **조치**: Bottom Nav(중앙 추가 버튼), 햄버거 Drawer, 모달 `max-height` + 스크롤, `safe-area` 하단 여백

### 7. 차트 영역 placeholder
- **증상**: Phase 초기에 차트 자리가 비어 분석 불가
- **조치**: Recharts로 월별 수입/지출, 지출 카테고리, 자산 구성, 순자산 변화 연결. 데이터 없을 때 빈 상태 문구 표시

---

## v2.0 예정 (구조만 분리)

현재 v1.0은 로컬 데이터만 사용합니다. 이후 확장을 위해 UI / 계산 / 저장 계층을 분리해 두었습니다.

- Supabase Authentication
- PostgreSQL 연동
- 로그인 기반 다중 사용자

---

## 라이선스

Private / Personal project.
