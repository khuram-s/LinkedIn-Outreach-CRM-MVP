import assert from "node:assert/strict";
import test from "node:test";

import {
  csvRowSchema,
  prospectSchema,
  taskStatusSchema,
} from "../src/lib/validation.ts";

test("prospect validation accepts an empty priority and canonicalizes the LinkedIn URL", () => {
  const result = prospectSchema.parse({
    full_name: "SingleName",
    linkedin_url: "www.linkedin.com/in/validation-test/?trk=test#about",
    company: "",
    title: "",
    linkedin_account_id: "",
    linkedin_account_name: "",
    status: "new",
    source: "",
    tags: [],
    notes: "",
    last_message_date: "",
    next_follow_up_date: "",
    priority: "",
    warmth_score: "",
  });

  assert.equal(result.linkedin_url, "https://linkedin.com/in/validation-test");
  assert.equal(result.priority, null);
  assert.equal(result.company, null);
});

test("prospect validation rejects follow-up urgency as a lifecycle status", () => {
  const result = prospectSchema.safeParse({
    full_name: "SingleName",
    linkedin_url: "linkedin.com/in/status-test",
    company: "",
    title: "",
    linkedin_account_id: "",
    linkedin_account_name: "",
    status: "follow_up_due",
    source: "",
    tags: [],
    notes: "",
    last_message_date: "",
    next_follow_up_date: "",
    priority: "",
    warmth_score: "",
  });

  assert.equal(result.success, false);
});

test("CSV validation accepts human-readable statuses and single-field names", () => {
  const result = csvRowSchema.parse({
    full_name: "Ada Lovelace",
    linkedin_url: "linkedin.com/in/ada-lovelace",
    status: "Warm Lead",
  });

  assert.equal(result.status, "warm_lead");
  assert.equal(result.linkedin_url, "https://linkedin.com/in/ada-lovelace");
});

test("CSV validation requires a usable name", () => {
  const result = csvRowSchema.safeParse({
    linkedin_url: "linkedin.com/in/missing-name",
    status: "new",
  });

  assert.equal(result.success, false);
});

test("task status validation rejects unsupported states", () => {
  const validIds = {
    task_id: "00000000-0000-4000-8000-000000000001",
    prospect_id: "00000000-0000-4000-8000-000000000002",
  };

  assert.equal(taskStatusSchema.safeParse({ ...validIds, status: "done" }).success, true);
  assert.equal(taskStatusSchema.safeParse({ ...validIds, status: "deleted" }).success, false);
});
