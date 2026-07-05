"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, House, Import, Settings, Users } from "lucide-react";

import { cn } from "@/lib/utils";

const icons = {
  dashboard: House,
  prospects: Users,
  import: Import,
  analytics: BarChart3,
  settings: Settings,
} as const;

type NavLinkProps = {
  href: string;
  label: string;
  icon: keyof typeof icons;
  mobile?: boolean;
};

export function NavLink({ href, label, icon, mobile = false }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);
  const Icon = icons[icon];

  if (mobile) {
    return (
      <Link
        href={href}
        className={cn(
          "flex min-w-0 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-medium transition",
          isActive ? "bg-emerald-50 text-emerald-700" : "text-zinc-600 hover:text-emerald-700",
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
        <span className="max-w-full truncate">{label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        "group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition",
        isActive
          ? "bg-emerald-50 text-emerald-900 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.14)]"
          : "text-zinc-700 hover:bg-zinc-100",
      )}
    >
      <span
        className={cn(
          "absolute inset-y-2 left-1 w-1 rounded-full transition",
          isActive ? "bg-emerald-500" : "bg-transparent group-hover:bg-zinc-200",
        )}
      />
      <Icon className={cn("h-4 w-4", isActive ? "text-emerald-600" : "text-zinc-500")} />
      {label}
    </Link>
  );
}
