"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "홈", icon: HomeIcon },
  { href: "/transactions", label: "내역", icon: ListIcon },
  { href: "__add__", label: "추가", icon: AddIcon, isAction: true },
  { href: "/assets", label: "자산", icon: WalletIcon },
  { href: "/liabilities", label: "부채", icon: CardIcon },
];

interface BottomNavProps {
  onAddClick?: () => void;
}

export default function BottomNav({ onAddClick }: BottomNavProps) {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid grid-cols-5">
        {items.map((item) => {
          if (item.isAction) {
            return (
              <li key={item.href} className="relative">
                <button
                  type="button"
                  onClick={onAddClick}
                  className="-mt-4 flex w-full flex-col items-center gap-1 text-xs font-medium text-sidebar"
                  aria-label="기록 추가"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sidebar text-white shadow-lg">
                    <AddIcon active />
                  </span>
                  {item.label}
                </button>
              </li>
            );
          }

          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex flex-col items-center gap-1 py-2.5 text-xs font-medium ${
                  active ? "text-sidebar" : "text-muted"
                }`}
              >
                <Icon active={active} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function HomeIcon({ active }: { active?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
      <path d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1v-9.5z" />
    </svg>
  );
}

function ListIcon({ active }: { active?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={active ? "opacity-100" : "opacity-80"}>
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

function AddIcon({ active }: { active?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={active ? "" : ""}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function WalletIcon({ active }: { active?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={active ? "opacity-100" : "opacity-80"}>
      <path d="M3 7h18v12a1 1 0 01-1 1H4a1 1 0 01-1-1V7z" />
      <path d="M3 7l2.5-3h13L21 7" />
      <circle cx="17" cy="13" r="1" fill="currentColor" />
    </svg>
  );
}

function CardIcon({ active }: { active?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={active ? "opacity-100" : "opacity-80"}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  );
}
