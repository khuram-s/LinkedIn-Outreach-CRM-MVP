import { saveSettings } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function SettingsForm({
  fullName,
  defaultAccountName,
  defaultAccountUrl,
}: {
  fullName?: string | null;
  defaultAccountName?: string | null;
  defaultAccountUrl?: string | null;
}) {
  return (
    <Card className="rounded-[26px] border-zinc-200/90">
      <CardHeader className="pb-4">
        <CardTitle className="text-base">Workspace settings</CardTitle>
        <CardDescription>Set your display name and the default LinkedIn sending profile for new prospects.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={saveSettings} className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm text-zinc-700">
            <span>Full name</span>
            <Input name="full_name" defaultValue={fullName ?? ""} />
          </label>
          <label className="grid gap-2 text-sm text-zinc-700">
            <span>Default account name</span>
            <Input name="default_account_name" defaultValue={defaultAccountName ?? ""} />
          </label>
          <label className="grid gap-2 text-sm text-zinc-700 md:col-span-2">
            <span>Default account profile URL</span>
            <Input name="default_account_url" defaultValue={defaultAccountUrl ?? ""} />
          </label>
          <div className="md:col-span-2 flex justify-end">
            <Button type="submit">Save settings</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
