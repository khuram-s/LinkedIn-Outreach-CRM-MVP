"use client";

import Papa from "papaparse";
import { FileCheck2, Map, Upload } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";

import { importProspects } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const fieldOptions = [
  "ignore",
  "full_name",
  "first_name",
  "last_name",
  "linkedin_url",
  "company",
  "title",
  "status",
  "notes",
  "next_follow_up_date",
  "linkedin_account",
] as const;

type ParsedCsvRow = Record<string, string>;
type ImportField = (typeof fieldOptions)[number];

const headerAliases: Record<string, ImportField> = {
  fullname: "full_name",
  full_name: "full_name",
  name: "full_name",
  firstname: "first_name",
  first_name: "first_name",
  lastname: "last_name",
  last_name: "last_name",
  linkedinurl: "linkedin_url",
  linkedin_url: "linkedin_url",
  linkedinprofile: "linkedin_url",
  linkedin_profile: "linkedin_url",
  profileurl: "linkedin_url",
  profile_url: "linkedin_url",
  company: "company",
  organization: "company",
  title: "title",
  jobtitle: "title",
  job_title: "title",
  status: "status",
  notes: "notes",
  note: "notes",
  nextfollowupdate: "next_follow_up_date",
  next_follow_up_date: "next_follow_up_date",
  followupdate: "next_follow_up_date",
  follow_up_date: "next_follow_up_date",
  linkedinaccount: "linkedin_account",
  linkedin_account: "linkedin_account",
  linkedinaccountused: "linkedin_account",
  linkedin_account_used: "linkedin_account",
};

function guessFieldForHeader(header: string): ImportField {
  const trimmed = header.trim();

  if (fieldOptions.includes(trimmed as ImportField)) {
    return trimmed as ImportField;
  }

  const normalized = trimmed.toLowerCase().replaceAll(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  const compact = normalized.replaceAll("_", "");

  return headerAliases[normalized] ?? headerAliases[compact] ?? "ignore";
}

export function CsvImporter() {
  const [rows, setRows] = useState<ParsedCsvRow[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    imported: string[];
    skipped: Array<{ row: string; reason: string }>;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const previewRows = useMemo(() => rows.slice(0, 5), [rows]);
  const mappedValues = Object.values(mapping);
  const hasRequiredMappings =
    (mappedValues.includes("full_name") || (mappedValues.includes("first_name") && mappedValues.includes("last_name"))) &&
    mappedValues.includes("linkedin_url");

  function handleFile(file: File) {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data, meta }: { data: ParsedCsvRow[]; meta: { fields?: string[] } }) => {
        const parsedHeaders = meta.fields ?? [];
        setRows(data);
        setHeaders(parsedHeaders);
        setResult(null);
        setMapping(Object.fromEntries(parsedHeaders.map((header: string) => [header, guessFieldForHeader(header)])));
      },
    });
  }

  async function submitImport() {
    if (!hasRequiredMappings) {
      toast.error("Map linkedin_url plus either full_name or first_name and last_name before importing.");
      return;
    }

    const normalizedRows = rows.map((row) =>
      Object.fromEntries(
        Object.entries(mapping)
          .filter(([, value]) => value !== "ignore")
          .map(([header, field]) => [field, row[header] ?? ""]),
      ),
    );

    startTransition(async () => {
      try {
        const importResult = await importProspects(normalizedRows);
        setResult(importResult);
        if (importResult.imported.length > 0) {
          toast.success(`Imported ${importResult.imported.length} prospects.`);
        } else {
          toast.error("No prospects were imported. Check the skipped rows below.");
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Import failed.");
      }
    });
  }

  return (
    <div className="grid gap-5">
      <section className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="rounded-[26px] border-zinc-200/90">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Import flow</CardTitle>
            <CardDescription>Use the same sequence every time to keep the pipeline clean.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {[
              {
                label: "1. Upload CSV",
                helper: "Choose a file with headers so the importer can map fields automatically.",
                icon: Upload,
              },
              {
                label: "2. Review mapping",
                helper: "Confirm LinkedIn URL and name fields before importing.",
                icon: Map,
              },
              {
                label: "3. Validate result",
                helper: "Check imported and skipped rows so bad records do not slip in.",
                icon: FileCheck2,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label} className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-white p-2 text-emerald-600 shadow-sm">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">{item.label}</p>
                      <p className="mt-1 text-sm leading-5 text-zinc-500">{item.helper}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="rounded-[26px] border-zinc-200/90">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Upload and map</CardTitle>
            <CardDescription>
              Required fields are LinkedIn URL plus either one full-name column or separate first and last name columns.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <Input
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) handleFile(file);
              }}
            />

            {headers.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-2">
                {headers.map((header) => (
                  <label key={header} className="grid gap-2 text-sm text-zinc-700">
                    <span className="font-medium text-zinc-600">{header}</span>
                    <Select
                      value={mapping[header] ?? "ignore"}
                      onChange={(event) =>
                        setMapping((current) => ({
                          ...current,
                          [header]: event.target.value,
                        }))
                      }
                    >
                      {fieldOptions.map((field) => (
                        <option key={field} value={field}>
                          {field}
                        </option>
                      ))}
                    </Select>
                  </label>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-sm leading-6 text-zinc-500">
                Upload a CSV to see the field mapping workspace.
              </div>
            )}

            {rows.length > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-zinc-200 bg-zinc-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-zinc-900">{rows.length} parsed rows ready</p>
                  <p className="text-sm text-zinc-500">
                    {hasRequiredMappings ? "Required mapping is complete." : "Finish mapping required fields before import."}
                  </p>
                </div>
                <Button onClick={submitImport} disabled={isPending || !hasRequiredMappings}>
                  {isPending ? "Importing..." : `Import ${rows.length} prospects`}
                </Button>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </section>

      {previewRows.length > 0 ? (
        <Card className="rounded-[26px] border-zinc-200/90">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Preview</CardTitle>
            <CardDescription>First five rows after parsing so you can spot bad input early.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {previewRows.map((row, index) => (
              <pre key={index} className="overflow-x-auto rounded-3xl bg-zinc-950 p-4 text-xs text-zinc-100">
                {JSON.stringify(row, null, 2)}
              </pre>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {result ? (
        <Card className="rounded-[26px] border-zinc-200/90">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Import result</CardTitle>
            <CardDescription>Best-effort duplicate prevention is based on LinkedIn URL.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Imported</p>
                <p className="mt-2 text-3xl font-semibold text-zinc-950">{result.imported.length}</p>
              </div>
              <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Skipped</p>
                <p className="mt-2 text-3xl font-semibold text-zinc-950">{result.skipped.length}</p>
              </div>
            </div>

            {result.skipped.length > 0 ? (
              <div className="space-y-2">
                {result.skipped.slice(0, 10).map((item, index) => (
                  <div key={`${item.row}-${index}`} className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">
                    <p className="font-medium">{item.row}</p>
                    <p>{item.reason}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                Clean import. No skipped rows in this run.
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
