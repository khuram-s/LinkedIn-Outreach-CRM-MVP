"use client";

import Papa from "papaparse";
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

  function handleFile(file: File) {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: ({ data, meta }: { data: ParsedCsvRow[]; meta: { fields?: string[] } }) => {
        const parsedHeaders = meta.fields ?? [];
        setRows(data);
        setHeaders(parsedHeaders);
        setMapping(
          Object.fromEntries(
            parsedHeaders.map((header: string) => [header, guessFieldForHeader(header)]),
          ),
        );
      },
    });
  }

  async function submitImport() {
    const mappedValues = Object.values(mapping);
    const hasRequiredMappings =
      (mappedValues.includes("full_name") ||
        (mappedValues.includes("first_name") && mappedValues.includes("last_name"))) &&
      mappedValues.includes("linkedin_url");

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
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload CSV</CardTitle>
          <CardDescription>
            Required fields are LinkedIn URL plus either a single full name column or separate first and last name columns.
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
                  <span>{header}</span>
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
          ) : null}
          {rows.length > 0 ? (
            <Button onClick={submitImport} disabled={isPending}>
              {isPending ? "Importing..." : `Import ${rows.length} prospects`}
            </Button>
          ) : null}
        </CardContent>
      </Card>

      {previewRows.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Preview</CardTitle>
            <CardDescription>First five rows after parsing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {previewRows.map((row, index) => (
              <pre key={index} className="overflow-x-auto rounded-2xl bg-zinc-950 p-4 text-xs text-zinc-100">
                {JSON.stringify(row, null, 2)}
              </pre>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {result ? (
        <Card>
          <CardHeader>
            <CardTitle>Import result</CardTitle>
            <CardDescription>Best-effort duplicate prevention is based on LinkedIn URL.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm text-zinc-700">
            <p>Imported: {result.imported.length}</p>
            <p>Skipped: {result.skipped.length}</p>
            {result.skipped.length > 0 ? (
              <div className="mt-3 space-y-2">
                {result.skipped.slice(0, 10).map((item, index) => (
                  <div key={`${item.row}-${index}`} className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
                    <p className="font-medium">{item.row}</p>
                    <p>{item.reason}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
