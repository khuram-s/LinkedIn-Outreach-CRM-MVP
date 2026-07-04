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
    <div className="grid gap-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-700">Settings</p>
        <h2 className="mt-2 text-3xl font-semibold text-zinc-950">Personalize the workspace</h2>
      </div>
      <SettingsForm
        fullName={profile?.full_name ?? user.email}
        defaultAccountName={account?.name}
        defaultAccountUrl={account?.profile_url}
      />
    </div>
  );
}
