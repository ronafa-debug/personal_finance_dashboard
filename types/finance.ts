export type TransactionType = "income" | "expense" | "saving" | "investment";

export type IncomeCategory = "급여" | "사업소득" | "부수입" | "기타수입";

export type ExpenseCategory =
  | "식비"
  | "주거"
  | "교통"
  | "교육"
  | "쇼핑"
  | "통신"
  | "보험"
  | "의료"
  | "기타";

export type SavingCategory = "예금" | "적금" | "CMA" | "기타";

export type InvestmentCategory =
  | "국내주식"
  | "해외주식"
  | "ETF"
  | "채권"
  | "기타";

export type PaymentMethod =
  | "현금"
  | "신용카드"
  | "체크카드"
  | "계좌이체"
  | "기타";

export type AssetType =
  | "현금"
  | "예금"
  | "적금"
  | "국내주식"
  | "해외주식"
  | "ETF"
  | "채권"
  | "부동산"
  | "자동차"
  | "기타";

export type LiabilityType =
  | "주택담보대출"
  | "신용대출"
  | "자동차대출"
  | "카드미결제"
  | "기타";

export interface Transaction {
  id: string;
  type: TransactionType;
  date: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod?: PaymentMethod;
  currentValue?: number;
  memo?: string;
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  value: number;
  memo?: string;
}

export interface Liability {
  id: string;
  name: string;
  type: LiabilityType;
  balance: number;
  memo?: string;
}
