"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { createOrUpdateProspect } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { prospectPriorities, prospectStatuses } from "@/lib/constants";
import { prospectSchema, type ProspectInput } from "@/lib/validation";
import { LinkedInAccount, Prospect } from "@/types";

type ProspectFormProps = {
  prospect?: Prospect | null;
  accounts: LinkedInAccount[];
};

type ProspectFormValues = z.input<typeof prospectSchema>;

export function ProspectForm({ prospect, accounts }: ProspectFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProspectFormValues>({
    resolver: zodResolver(prospectSchema) as never,
    defaultValues: {
      full_name: [prospect?.first_name, prospect?.last_name].filter(Boolean).join(" "),
      linkedin_url: prospect?.linkedin_url ?? "",
      company: prospect?.company ?? "",
      title: prospect?.title ?? "",
      linkedin_account_id: prospect?.linkedin_account_id ?? "",
      linkedin_account_name: "",
      status: prospect?.status ?? "new",
      source: prospect?.source ?? "",
      tags: prospect?.tags ?? [],
      notes: prospect?.notes ?? "",
      last_message_date: prospect?.last_message_date ?? "",
      next_follow_up_date: prospect?.next_follow_up_date ?? "",
      priority: prospect?.priority ?? undefined,
      warmth_score: prospect?.warmth_score ?? undefined,
    },
  });

  const onSubmit = handleSubmit((data) => {
    startTransition(async () => {
      try {
        await createOrUpdateProspect(data as ProspectInput, prospect?.id);
        toast.success(prospect ? "Prospect updated." : "Prospect created.");
        router.push("/prospects");
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to save prospect.");
      }
    });
  });

  return (
    <Card className="rounded-[26px] border-zinc-200/90">
      <CardHeader className="pb-4">
        <CardTitle className="text-base">{prospect ? "Edit prospect" : "New prospect"}</CardTitle>
        <CardDescription>Capture enough context to know exactly what to do next.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
          <FormField label="Name" error={errors.full_name?.message}>
            <Input {...register("full_name")} placeholder="e.g. Sarah Chen" />
          </FormField>
          <FormField label="LinkedIn URL" error={errors.linkedin_url?.message}>
            <Input {...register("linkedin_url")} />
          </FormField>
          <FormField label="Company">
            <Input {...register("company")} />
          </FormField>
          <FormField label="Job title">
            <Input {...register("title")} />
          </FormField>
          <FormField label="LinkedIn account used">
            <Select {...register("linkedin_account_id")}>
              <option value="">No linked account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Or add new LinkedIn account by name">
            <Input
              {...register("linkedin_account_name")}
              placeholder="e.g. Founder personal profile"
            />
          </FormField>
          <FormField label="Status">
            <Select {...register("status")}>
              {prospectStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Priority">
            <Select {...register("priority")}>
              <option value="">No priority</option>
              {prospectPriorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Source">
            <Input {...register("source")} placeholder="Apollo, referral, event..." />
          </FormField>
          <FormField label="Warmth score" error={errors.warmth_score?.message}>
            <Input {...register("warmth_score")} type="number" min={0} max={100} />
          </FormField>
          <FormField label="Last message date">
            <Input {...register("last_message_date")} type="date" />
          </FormField>
          <FormField label="Next follow-up date">
            <Input {...register("next_follow_up_date")} type="date" />
          </FormField>
          <div className="md:col-span-2">
            <FormField label="Notes">
              <Textarea {...register("notes")} placeholder="Promise made, context, tone, objections..." />
            </FormField>
          </div>
          <div className="md:col-span-2">
            <FormField
              label="Tags"
              hint="Comma-separated, e.g. recruiter, hiring, Q3-pipeline"
              error={errors.tags?.message as string | undefined}
            >
              <Input
                defaultValue={prospect?.tags?.join(", ") ?? ""}
                onChange={(event) => {
                  const value = event.target.value
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter(Boolean);
                  // react-hook-form register is array-based; writing through hidden input keeps it simple.
                  const hidden = document.getElementById("prospect-tags") as HTMLInputElement | null;
                  if (hidden) hidden.value = JSON.stringify(value);
                  setValue("tags", value, { shouldValidate: true });
                }}
              />
              <input id="prospect-tags" type="hidden" {...register("tags")} />
            </FormField>
          </div>
          <div className="md:col-span-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : prospect ? "Save changes" : "Create prospect"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
