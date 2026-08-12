import type { TransactionType } from "@/types/finance";

interface PageHeaderProps {
  title: string;
  description: string;
  accent?: TransactionType | "asset" | "liability";
}

const accentMap = {
  income: "text-income",
  expense: "text-expense",
  saving: "text-saving",
  investment: "text-investment",
  asset: "text-asset",
  liability: "text-liability",
};

export default function PageHeader({
  title,
  description,
  accent = "asset",
}: PageHeaderProps) {
  return (
    <div className="mb-6">
      <h2 className={`text-2xl font-bold ${accentMap[accent]}`}>{title}</h2>
      <p className="mt-1 text-sm text-muted">{description}</p>
    </div>
  );
}
