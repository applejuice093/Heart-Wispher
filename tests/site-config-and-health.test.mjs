import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_SITE_URL, resolveMetadataBase } from "../src/lib/site-config.ts";
import { buildHealthPayload } from "../src/lib/health.ts";

test("resolveMetadataBase accepts valid HTTP(S) URLs and trims whitespace", () => {
  assert.equal(
    resolveMetadataBase(" https://heartwhisper.example.com ").origin,
    "https://heartwhisper.example.com",
  );
  assert.equal(
    resolveMetadataBase("http://127.0.0.1:3000").origin,
    "http://127.0.0.1:3000",
  );
});

test("resolveMetadataBase falls back to DEFAULT_SITE_URL on empty, malformed, or non-HTTP values", () => {
  for (const input of [undefined, null, "", "   ", "localhost:3000", "not a url", "javascript:alert(1)", "ftp://example.com"]) {
    assert.equal(resolveMetadataBase(input).href, new URL(DEFAULT_SITE_URL).href, `input: ${String(input)}`);
  }
});

test("buildHealthPayload returns the expected health contract and ISO timestamp", () => {
  const fixed = new Date("2026-12-27T05:00:00.000Z");
  const payload = buildHealthPayload(fixed);
  assert.deepEqual(payload, {
    ok: true,
    service: "heart-whisper",
    message: "HeartWhisper API is running",
    timestamp: "2026-12-27T05:00:00.000Z",
  });

  const recovered = buildHealthPayload(new Date("invalid"));
  assert.equal(recovered.ok, true);
  assert.ok(!Number.isNaN(Date.parse(recovered.timestamp)));
});
