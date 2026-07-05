import { BadgeCheck, IdCard, UserRound } from "lucide-react";

import { SettingsForm } from "@/components/settings/settings-form";
import { requireUser } from "@/lib/auth/session";

export default async function SettingsPage() {
  const { supabase, user } = await requireUser();
  const [{ data: profile }, { data: account }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("linkedin_accounts")
      .select("name, profile_url")
      .eq("user_id", user.id)
      .eq("is_default", true)
      .maybeSingle(),
  ]);

  return (
    <div className="grid gap-5">
      <section className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="rounded-[28px] border border-zinc-200 bg-[linear-gradient(140deg,_#ffffff_0%,_#f5fbf7_48%,_#eefcf4_100%)] p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-700">Settings</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Keep the workspace accurate and ready to send</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600">
            These defaults shape how the product feels every day. Keep your name clear, your sending profile current, and the workspace ready for clean prospect creation.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          {[
            {
              label: "Workspace identity",
              helper: "Used in the shell and settings context.",
              icon: UserRound,
            },
            {
              label: "Default sending profile",
              helper: "Applied when creating and organizing prospects.",
              icon: IdCard,
            },
            {
              label: "Operational hygiene",
              helper: "Small settings accuracy prevents messy records later.",
              icon: BadgeCheck,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.label} className="rounded-[24px] border border-zinc-200 bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-zinc-500">{item.label}</p>
                  <Icon className="size-4 text-emerald-600" />
                </div>
                <p className="mt-3 text-sm leading-6 text-zinc-600">{item.helper}</p>
              </div>
            );
          })}
        </div>
      </section>

      <SettingsForm
        fullName={profile?.full_name ?? user.email}
        defaultAccountName={account?.name}
        defaultAccountUrl={account?.profile_url}
      />
    </div>
  );
}
