import { FileSpreadsheet, ShieldCheck, UserRoundPlus } from "lucide-react";

import { CsvImporter } from "@/components/import/csv-importer";

export default function ImportPage() {
  return (
    <div className="grid gap-5">
      <section className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="rounded-[28px] border border-zinc-200 bg-[linear-gradient(140deg,_#ffffff_0%,_#f5fbf7_48%,_#eefcf4_100%)] p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-700">CSV import</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">Bring in spreadsheet prospects without the mess</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-600">
            Import should be fast, predictable, and safe. Map the columns once, preview the rows, and catch bad data before it pollutes the pipeline.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          {[
            {
              label: "What you need",
              helper: "LinkedIn URL plus either full name or first and last name.",
              icon: FileSpreadsheet,
            },
            {
              label: "What is protected",
              helper: "Duplicate prevention uses LinkedIn URL before import.",
              icon: ShieldCheck,
            },
            {
              label: "Best use case",
              helper: "Move validated leads from CSV into an execution-ready list.",
              icon: UserRoundPlus,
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

      <CsvImporter />
    </div>
  );
}
