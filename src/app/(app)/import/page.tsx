import { CsvImporter } from "@/components/import/csv-importer";

export default function ImportPage() {
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-emerald-700">CSV import</p>
        <h2 className="mt-2 text-3xl font-semibold text-zinc-950">Bring in spreadsheet prospects without the mess</h2>
      </div>
      <CsvImporter />
    </div>
  );
}
