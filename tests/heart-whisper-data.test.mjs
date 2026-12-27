// Unit tests for the pure helpers in src/lib/heart-whisper-data.ts.
// Node imports the TypeScript file directly via built-in type stripping
// (Node 22.18+ / 23.6+, or 22.6+ with --experimental-strip-types).
// Run: npm test
import test from "node:test";
import assert from "node:assert/strict";
import {
  BASELINE_HEART_RATE,
  DEFAULT_DETECTION_ACCURACY,
  PROMPT_STYLES,
  clampUnitRandom,
  formatPromptForStyle,
  getConnectionModeById,
  getFloatingHeartsLayout,
  getHeartRateZone,
  connectionModes,
  emotions,
  formatSessionTime,
  generateECGData,
  generateVoiceData,
  nextDetectionAccuracy,
  nextHeartRate,
  pickDifferent,
  promptFilters,
  promptsFor,
  romanticPrompts,
  steadyRandom,
} from "../src/lib/heart-whisper-data.ts";

test("formatSessionTime formats MM:SS and clamps bad input", () => {
  const cases = [
    [0, "00:00"],
    [5, "00:05"],
    [65, "01:05"],
    [600, "10:00"],
    [3599, "59:59"],
    [-3, "00:00"],
    [90.9, "01:30"],
    [Number.NaN, "00:00"],
    [Number.POSITIVE_INFINITY, "00:00"],
  ];
  for (const [input, expected] of cases) {
    assert.equal(formatSessionTime(input), expected, `formatSessionTime(${input})`);
  }
});

test("generateECGData is deterministic with steadyRandom", () => {
  const a = generateECGData(steadyRandom);
  const b = generateECGData(steadyRandom);
  assert.equal(a.length, 50);
  assert.deepEqual(a, b);
  // steadyRandom adds zero noise, so the R peak is exactly 1.
  assert.equal(a[3].value, 1);
  assert.equal(a[13].value, 1);
});

test("generateECGData noise stays within ±0.05", () => {
  const low = generateECGData(() => 0);
  const high = generateECGData(() => 0.999999);
  assert.ok(Math.abs(low[3].value - 0.95) < 1e-9);
  assert.ok(high[3].value < 1.05);
});

test("generateVoiceData returns 20 points in plausible ranges", () => {
  const data = generateVoiceData(steadyRandom);
  assert.equal(data.length, 20);
  for (const point of data) {
    assert.ok(point.pitch >= 120 && point.pitch <= 200, `pitch ${point.pitch}`);
    assert.ok(point.tone >= 0.2 && point.tone <= 0.9, `tone ${point.tone}`);
    assert.ok(point.rate >= 100 && point.rate <= 150, `rate ${point.rate}`);
  }
  assert.deepEqual(data, generateVoiceData(steadyRandom));
});

test("nextHeartRate drifts at most 5 bpm and stays within 60-120", () => {
  assert.equal(nextHeartRate(72, steadyRandom), 72);
  assert.equal(nextHeartRate(72, () => 0), 67);
  assert.equal(nextHeartRate(118, () => 0.999999), 120);
  assert.equal(nextHeartRate(61, () => 0), 60);
  assert.equal(nextHeartRate(200, steadyRandom), 120);
});

test("nextHeartRate recovers from a non-finite previous value", () => {
  assert.equal(nextHeartRate(Number.NaN, steadyRandom), BASELINE_HEART_RATE);
  assert.equal(nextHeartRate(Number.POSITIVE_INFINITY, steadyRandom), BASELINE_HEART_RATE);
});

test("demo content is well formed", () => {
  assert.ok(emotions.length > 0);
  for (const emotion of emotions) {
    assert.match(emotion.color, /^#[0-9A-Fa-f]{6}$/);
  }

  const categories = new Set(romanticPrompts.map((p) => p.category));
  assert.deepEqual([...categories].sort(), ["deep", "playful", "romantic"]);

  const ids = connectionModes.map((mode) => mode.id);
  assert.equal(new Set(ids).size, ids.length, "connection mode ids must be unique");
  assert.ok(ids.includes("date-night"), "page.tsx defaults to date-night");
});

test("promptsFor filters by category and keeps every prompt for 'all'", () => {
  assert.deepEqual(promptsFor("all"), romanticPrompts);
  for (const filter of promptFilters.filter((f) => f !== "all")) {
    const subset = promptsFor(filter);
    assert.ok(subset.length > 0, `${filter} should have prompts`);
    assert.ok(subset.every((prompt) => prompt.category === filter));
  }
  const total = promptFilters
    .filter((f) => f !== "all")
    .reduce((sum, f) => sum + promptsFor(f).length, 0);
  assert.equal(total, romanticPrompts.length, "every prompt belongs to one filter");
});

test("pickDifferent never repeats the current item when it has a choice", () => {
  const items = ["a", "b", "c"];
  for (const r of [0, 0.3, 0.6, 0.999999, 1]) {
    const picked = pickDifferent(items, "b", () => r);
    assert.notEqual(picked, "b");
    assert.ok(items.includes(picked));
  }
  assert.equal(pickDifferent(["only"], "only", () => 0.5), "only");
  assert.equal(pickDifferent(items, undefined, () => 0), "a");
  assert.throws(() => pickDifferent([], undefined));
});

test("nextDetectionAccuracy stays a whole number between 80 and 94", () => {
  assert.equal(nextDetectionAccuracy(() => 0), 80);
  assert.equal(nextDetectionAccuracy(() => 0.999999), 94);
  assert.equal(nextDetectionAccuracy(() => 1), 94);
  assert.equal(nextDetectionAccuracy(() => -1), 80);
  assert.ok(Number.isInteger(nextDetectionAccuracy(steadyRandom)));
});

test("prompt texts and emotion names are unique (page.tsx uses them as React keys)", () => {
  const texts = romanticPrompts.map((prompt) => prompt.text);
  assert.equal(new Set(texts).size, texts.length);
  const names = emotions.map((emotion) => emotion.name);
  assert.equal(new Set(names).size, names.length);
});

test("clampUnitRandom normalizes NaN, Infinity, negative, and >=1 samples into [0, 1)", () => {
  assert.equal(clampUnitRandom(() => Number.NaN), 0.5);
  assert.equal(clampUnitRandom(() => Number.POSITIVE_INFINITY), 0.5);
  assert.equal(clampUnitRandom(() => -5), 0);
  assert.ok(clampUnitRandom(() => 2) < 1 && clampUnitRandom(() => 2) > 0.99);
});

test("biometric and picker helpers stay valid when given a broken random source", () => {
  const broken = () => Number.NaN;
  assert.equal(nextHeartRate(75, broken), 75);
  assert.equal(nextDetectionAccuracy(broken), 87);
  const picked = pickDifferent(["a", "b", "c"], "a", () => -10);
  assert.ok(picked === "b" || picked === "c");
  const ecg = generateECGData(broken);
  assert.ok(ecg.every((p) => Number.isFinite(p.value)));
  const voice = generateVoiceData(broken);
  assert.ok(voice.every((p) => Number.isFinite(p.pitch) && Number.isFinite(p.tone) && Number.isFinite(p.rate)));
  assert.ok(DEFAULT_DETECTION_ACCURACY >= 80 && DEFAULT_DETECTION_ACCURACY <= 94);
});

test("formatPromptForStyle formats prompts cleanly for gentle, bold, and poetic styles", () => {
  const sample = romanticPrompts[0];
  assert.equal(PROMPT_STYLES.length, 3);
  assert.equal(formatPromptForStyle(sample, "gentle"), sample.text);
  assert.equal(formatPromptForStyle(sample, "bold"), `Direct cue: ${sample.text}`);
  assert.equal(formatPromptForStyle(sample, "poetic"), `“${sample.text}”`);
});

test("getHeartRateZone classifies calm, elevated, racing and recovers from NaN", () => {
  assert.equal(getHeartRateZone(68), "calm");
  assert.equal(getHeartRateZone(79), "calm");
  assert.equal(getHeartRateZone(80), "elevated");
  assert.equal(getHeartRateZone(99), "elevated");
  assert.equal(getHeartRateZone(100), "racing");
  assert.equal(getHeartRateZone(Number.NaN), "calm");
});

test("getConnectionModeById returns the matching mode or falls back to date-night", () => {
  assert.equal(getConnectionModeById("friendship").id, "friendship");
  assert.equal(getConnectionModeById("unknown-mode").id, "date-night");
});

test("getFloatingHeartsLayout is deterministic and handles invalid counts safely", () => {
  const a = getFloatingHeartsLayout(20);
  const b = getFloatingHeartsLayout(20);
  assert.equal(a.length, 20);
  assert.deepEqual(a, b);
  assert.ok(a.every((h) => h.left >= 0 && h.left < 100 && h.opacity > 0 && h.opacity < 1));
  assert.deepEqual(getFloatingHeartsLayout(-5), []);
  assert.deepEqual(getFloatingHeartsLayout(Number.NaN), []);
});
