import { z } from "zod";

import {
  prospectPriorities,
  prospectStatuses,
  taskStatuses,
  timelineChannels,
  timelineEntryTypes,
} from "./constants.ts";
import { normalizeLinkedInUrl } from "./linkedin-url.ts";

const optionalStringField = z.preprocess(
  (value) => (value === null ? undefined : value),
  z.string().trim().optional(),
);

const dateField = optionalStringField.transform((value) => value || null);
const linkedinUrlField = z.preprocess(
  (value) => (typeof value === "string" ? normalizeLinkedInUrl(value) : value),
  z.url("LinkedIn URL must be valid."),
);
const csvStatusField = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;
    const normalized = value.trim().toLowerCase().replaceAll(" ", "_").replaceAll("-", "_");
    return normalized.length > 0 ? normalized : "new";
  },
  z.enum(prospectStatuses).optional().default("new"),
);

export const prospectSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required."),
  linkedin_url: linkedinUrlField,
  company: optionalStringField.transform((value) => value || null),
  title: optionalStringField.transform((value) => value || null),
  linkedin_account_id: optionalStringField.transform((value) => value || null),
  linkedin_account_name: optionalStringField.transform((value) => value || null),
  status: z.enum(prospectStatuses),
  source: optionalStringField.transform((value) => value || null),
  tags: z.preprocess((value) => {
    if (Array.isArray(value)) return value;
    if (typeof value === "string" && value.length > 0) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        return value
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean);
      }
    }
    return [];
  }, z.array(z.string())).default([]),
  notes: optionalStringField.transform((value) => value || null),
  last_message_date: dateField,
  next_follow_up_date: dateField,
  priority: z.preprocess(
    (value) => (value === null || value === "" ? undefined : value),
    z
      .enum(prospectPriorities)
      .optional()
      .transform((value) => value || null),
  ),
  warmth_score: z.preprocess(
    (value) => (value === null || value === "" ? undefined : value),
    z.coerce
      .number()
      .min(0, "Warmth score cannot be negative.")
      .max(100, "Warmth score cannot exceed 100.")
      .optional()
      .transform((value) => (Number.isFinite(value) ? value : null)),
  ),
});

export const quickActionSchema = z.object({
  prospect_id: z.string().uuid(),
  status: z.enum(prospectStatuses),
  next_follow_up_date: dateField,
  note: optionalStringField.transform((value) => value || null),
});

export const dashboardFollowUpSchema = z.object({
  prospect_id: z.string().uuid(),
  action: z.enum(["complete", "reschedule", "snooze_3_days"]),
  next_follow_up_date: dateField,
  note: optionalStringField.transform((value) => value || null),
});

export const timelineEntrySchema = z.object({
  prospect_id: z.string().uuid(),
  type: z.enum(timelineEntryTypes),
  channel: z.enum(timelineChannels),
  content: optionalStringField.transform((value) => value || null),
  event_date: z.string().trim().min(1, "Event date is required."),
});

export const taskStatusSchema = z.object({
  task_id: z.string().uuid(),
  prospect_id: z.string().uuid(),
  status: z.enum(taskStatuses),
});

export const settingsSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required."),
  default_account_name: z.string().trim().min(1, "Account name is required."),
  default_account_url: optionalStringField.transform((value) => value || null),
});

export const csvRowSchema = z.object({
  full_name: optionalStringField.transform((value) => value || null),
  first_name: optionalStringField.transform((value) => value || null),
  last_name: optionalStringField.transform((value) => value || null),
  linkedin_url: linkedinUrlField,
  company: optionalStringField.transform((value) => value || null),
  title: optionalStringField.transform((value) => value || null),
  status: csvStatusField,
  notes: optionalStringField.transform((value) => value || null),
  next_follow_up_date: optionalStringField.transform((value) => value || null),
  linkedin_account: optionalStringField.transform((value) => value || null),
}).superRefine((value, ctx) => {
  const hasFullName = Boolean(value.full_name);
  const hasSplitName = Boolean(value.first_name && value.last_name);

  if (!hasFullName && !hasSplitName) {
    ctx.addIssue({
      code: "custom",
      message: "Provide either full_name or both first_name and last_name.",
      path: ["full_name"],
    });
  }
});

export type ProspectInput = z.infer<typeof prospectSchema>;
export type QuickActionInput = z.infer<typeof quickActionSchema>;
export type DashboardFollowUpInput = z.infer<typeof dashboardFollowUpSchema>;
export type TimelineEntryInput = z.infer<typeof timelineEntrySchema>;
export type TaskStatusInput = z.infer<typeof taskStatusSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type CsvRowInput = z.infer<typeof csvRowSchema>;
