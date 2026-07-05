import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { logout } from "@/app/actions";
import { NavLink } from "@/components/layout/nav-link";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/prospects", label: "Prospects", icon: "prospects" },
  { href: "/import", label: "Import", icon: "import" },
  { href: "/analytics", label: "Analytics", icon: "analytics" },
  { href: "/settings", label: "Settings", icon: "settings" },
] as const;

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

      <div className="mx-auto flex min-h-screen max-w-[1440px] gap-5 px-4 py-5 lg:px-6">
        <aside className="hidden w-72 shrink-0 rounded-[28px] border border-zinc-200/80 bg-white/92 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur lg:flex lg:flex-col">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.25em] text-emerald-600">LinkedIn CRM</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">Daily command center</h1>
            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Clear today&apos;s queue, recover overdue follow-ups, and move warm conversations forward.
            </p>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              return <NavLink key={item.href} {...item} />;
            })}
          </nav>

          <div className="mt-auto rounded-3xl border border-emerald-100 bg-[linear-gradient(180deg,_#f4fbf7_0%,_#ffffff_100%)] p-4">
            <p className="text-sm font-medium text-zinc-900">{fullName ?? "Your workspace"}</p>
            <p className="mt-1 text-xs leading-5 text-zinc-500">Manual-first outreach ops with clearer priorities and cleaner follow-through.</p>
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
        {navItems.map((item) => (
          <NavLink key={item.href} {...item} mobile />
        ))}
      </nav>
    </div>
  );
}
