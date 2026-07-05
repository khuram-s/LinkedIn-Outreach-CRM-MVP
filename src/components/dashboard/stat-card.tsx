import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  helper,
}: {
  label: string;
  value: number;
  helper: string;
}) {
  return (
    <Card className="rounded-[24px] border-zinc-200/90">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">{label}</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-[2rem] font-semibold leading-none text-zinc-950">{value}</p>
        <p className="mt-2 text-sm leading-5 text-zinc-500">{helper}</p>
      </CardContent>
    </Card>
  );
}
