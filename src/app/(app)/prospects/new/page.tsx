import { ProspectForm } from "@/components/forms/prospect-form";
import { requireUser } from "@/lib/auth/session";
import { getLinkedInAccounts } from "@/server/queries/prospects";

export default async function NewProspectPage() {
  const { user } = await requireUser();
  const accounts = await getLinkedInAccounts(user.id);

  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-700">New prospect</p>
        <h2 className="mt-2 text-3xl font-semibold text-zinc-950">Add a new LinkedIn conversation</h2>
      </div>
      <ProspectForm accounts={accounts} />
    </div>
  );
}
