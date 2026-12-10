import { test } from "node:test";
import assert from "node:assert/strict";
import { isAdminUser } from "../lib/admin.js";

test("isAdminUser grants access to configured admin email and app_metadata role", () => {
  assert.equal(isAdminUser({ email: "demurigegia0@gmail.com" }), true);
  assert.equal(isAdminUser({ email: "  DEMURIGEGIA0@GMAIL.COM " }), true);
  assert.equal(
    isAdminUser({ email: "other@example.com", app_metadata: { role: "admin" } }),
    true,
  );
});

test("isAdminUser denies guests, other users, and self-editable user_metadata role", () => {
  assert.equal(isAdminUser(null), false);
  assert.equal(isAdminUser(undefined), false);
  assert.equal(isAdminUser({ email: "user@example.com" }), false);
  assert.equal(
    isAdminUser({
      email: "user@example.com",
      user_metadata: { role: "admin" },
    }),
    false,
  );
});
