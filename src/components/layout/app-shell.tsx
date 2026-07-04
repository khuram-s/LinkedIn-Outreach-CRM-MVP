import Link from "next/link";
import { BarChart3, House, Import, LogOut, Settings, Users } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logout } from "@/app/actions";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: House },
  { href: "/prospects", label: "Prospects", icon: Users },
  { href: "/import", label: "Import", icon: Import },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({
  children,
  fullName,
}: {
  children: React.ReactNode;
  fullName?: string | null;
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#f3fbf7,_#f8fafc_40%,_#ffffff_75%)]">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-600">LinkedIn CRM</p>
          <p className="text-sm font-medium text-zinc-950">{fullName ?? "Your workspace"}</p>
        </div>
        <form action={logout}>
          <Button type="submit" variant="ghost" size="sm" aria-label="Log out" title="Log out">
            <LogOut className="size-4" aria-hidden="true" />
          </Button>
        </form>
      </header>

      <div className="mx-auto flex min-h-screen max-w-7xl gap-6 px-4 py-6 lg:px-6">
        <aside className="hidden w-72 shrink-0 rounded-3xl border border-zinc-200 bg-white/90 p-5 shadow-sm backdrop-blur lg:flex lg:flex-col">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.25em] text-emerald-600">LinkedIn CRM</p>
            <h1 className="mt-2 text-2xl font-semibold text-zinc-950">Daily command center</h1>
            <p className="mt-2 text-sm text-zinc-500">
              Focus on follow-ups, replies, and warm prospects without the spreadsheet drift.
            </p>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl bg-zinc-50 p-4">
            <p className="text-sm font-medium text-zinc-900">{fullName ?? "Your workspace"}</p>
            <p className="mt-1 text-xs text-zinc-500">Manual-first outreach ops with Supabase Auth.</p>
            <form action={logout} className="mt-4">
              <Button type="submit" variant="outline" className="w-full">
                Log out
              </Button>
            </form>
          </div>
        </aside>

        <main className="min-w-0 flex-1 pb-20 lg:pb-0">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-zinc-200 bg-white px-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] pt-1 shadow-[0_-4px_16px_rgba(0,0,0,0.05)] lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-w-0 flex-col items-center gap-1 px-1 py-2 text-[10px] font-medium text-zinc-600 hover:text-emerald-700"
            >
              <Icon className="size-5" aria-hidden="true" />
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
