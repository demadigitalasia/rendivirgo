import assert from "node:assert/strict";
import { test } from "node:test";
import { INTERNAL_TOKEN_HEADER, isInternalRequest } from "./internal-aware-throttler.guard";

const secret = "s".repeat(40);
const req = (value?: unknown) => ({ headers: value === undefined ? {} : { [INTERNAL_TOKEN_HEADER]: value } });

test("matching token is internal", () => {
  assert.equal(isInternalRequest(req(secret), secret), true);
});

test("missing, wrong or differently sized token is not internal", () => {
  assert.equal(isInternalRequest(req(), secret), false);
  assert.equal(isInternalRequest(req("x".repeat(40)), secret), false);
  assert.equal(isInternalRequest(req(secret + "x"), secret), false);
  assert.equal(isInternalRequest(req([secret]), secret), false);
});

test("nothing is skipped when the secret is unset or too short", () => {
  assert.equal(isInternalRequest(req(""), ""), false);
  assert.equal(isInternalRequest(req(undefined), undefined), false);
  assert.equal(isInternalRequest(req("short"), "short"), false);
});
