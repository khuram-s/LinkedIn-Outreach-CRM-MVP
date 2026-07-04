import assert from "node:assert/strict";
import test from "node:test";

import { normalizeLinkedInUrl } from "../src/lib/linkedin-url.ts";

test("adds a protocol to bare LinkedIn URLs", () => {
  assert.equal(
    normalizeLinkedInUrl("linkedin.com/in/example-person"),
    "https://linkedin.com/in/example-person",
  );
});

test("canonicalizes duplicate URL variants", () => {
  const expected = "https://linkedin.com/in/example-person";

  assert.equal(normalizeLinkedInUrl("http://www.linkedin.com/in/example-person/"), expected);
  assert.equal(normalizeLinkedInUrl("https://linkedin.com/in/example-person?trk=public_profile"), expected);
  assert.equal(normalizeLinkedInUrl("https://LINKEDIN.COM/in/example-person#about"), expected);
});

test("preserves invalid input for validation to reject", () => {
  assert.equal(normalizeLinkedInUrl("not a url"), "https://not a url");
  assert.equal(normalizeLinkedInUrl(""), "");
});
