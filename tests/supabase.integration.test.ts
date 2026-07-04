import assert from "node:assert/strict";
import test from "node:test";

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const testEmail = process.env.TEST_USER_EMAIL;
const testPassword = process.env.TEST_USER_PASSWORD;
const hasIntegrationConfig = Boolean(supabaseUrl && anonKey && testEmail && testPassword);

test(
  "authenticated CRUD, canonical duplicates, task updates, and anonymous RLS",
  { skip: hasIntegrationConfig ? false : "Set Supabase and TEST_USER_* environment variables." },
  async () => {
    assert.ok(supabaseUrl);
    assert.ok(anonKey);
    assert.ok(testEmail);
    assert.ok(testPassword);

    const authenticated = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const anonymous = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const uniqueSlug = `codex-integration-${Date.now()}`;
    const canonicalUrl = `https://linkedin.com/in/${uniqueSlug}`;
    let prospectId: string | null = null;

    const { data: authData, error: authError } = await authenticated.auth.signInWithPassword({
      email: testEmail,
      password: testPassword,
    });

    assert.ifError(authError);
    assert.ok(authData.user);

    try {
      const { data: created, error: createError } = await authenticated
        .from("prospects")
        .insert({
          user_id: authData.user.id,
          first_name: "Codex",
          last_name: "Integration",
          linkedin_url: `http://www.linkedin.com/in/${uniqueSlug}/?trk=test#about`,
          status: "new",
          tags: [],
        })
        .select("id, linkedin_url")
        .single();

      assert.ifError(createError);
      assert.ok(created);
      prospectId = created.id;
      assert.equal(created.linkedin_url, canonicalUrl);

      const { error: duplicateError } = await authenticated.from("prospects").insert({
        user_id: authData.user.id,
        first_name: "Duplicate",
        last_name: "Variant",
        linkedin_url: `${canonicalUrl}/`,
        status: "new",
        tags: [],
      });

      assert.ok(duplicateError, "Canonical duplicate should be rejected by the database.");

      const { data: updated, error: updateError } = await authenticated
        .from("prospects")
        .update({ company: "Integration Test Co" })
        .eq("id", prospectId)
        .select("company")
        .single();

      assert.ifError(updateError);
      assert.equal(updated?.company, "Integration Test Co");

      const { data: task, error: taskCreateError } = await authenticated
        .from("tasks")
        .insert({
          user_id: authData.user.id,
          prospect_id: prospectId,
          title: "Next follow-up",
          task_type: "next_follow_up",
          due_date: "2099-01-01",
          status: "open",
        })
        .select("id")
        .single();

      assert.ifError(taskCreateError);
      assert.ok(task);

      const { error: duplicateOpenFollowUpError } = await authenticated.from("tasks").insert({
        user_id: authData.user.id,
        prospect_id: prospectId,
        title: "Next follow-up",
        task_type: "next_follow_up",
        due_date: "2099-01-02",
        status: "open",
      });

      assert.ok(
        duplicateOpenFollowUpError,
        "A second open Next follow-up task for the same prospect should be rejected by the database.",
      );

      const { data: completedTask, error: taskUpdateError } = await authenticated
        .from("tasks")
        .update({ status: "done" })
        .eq("id", task.id)
        .select("status")
        .single();

      assert.ifError(taskUpdateError);
      assert.equal(completedTask?.status, "done");

      const { data: reopenedTask, error: replacementTaskError } = await authenticated
        .from("tasks")
        .insert({
          user_id: authData.user.id,
          prospect_id: prospectId,
          title: "Next follow-up",
          task_type: "next_follow_up",
          due_date: "2099-01-03",
          status: "open",
        })
        .select("id")
        .single();

      assert.ifError(replacementTaskError);
      assert.ok(reopenedTask);

      const { data: anonymousRows, error: anonymousReadError } = await anonymous
        .from("prospects")
        .select("id")
        .eq("id", prospectId);

      assert.ifError(anonymousReadError);
      assert.deepEqual(anonymousRows, []);

      const { error: anonymousWriteError } = await anonymous.from("prospects").insert({
        user_id: authData.user.id,
        first_name: "Anonymous",
        last_name: "Blocked",
        linkedin_url: `https://linkedin.com/in/${uniqueSlug}-anonymous`,
        status: "new",
        tags: [],
      });

      assert.ok(anonymousWriteError, "Anonymous inserts should be rejected by RLS.");
    } finally {
      if (prospectId) {
        await authenticated.from("prospects").delete().eq("id", prospectId);
      }
      await authenticated.auth.signOut();
    }
  },
);
