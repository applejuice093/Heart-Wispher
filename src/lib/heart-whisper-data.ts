/**
 * Demo content for HeartWhisper.
 * Emotion labels, romantic prompts, and connection modes are simulated
 * for the Valentine's Day UX — not backed by real biometric models.
 */

export interface Emotion {
  name: string;
  emoji: string;
  color: string;
  description: string;
}

export interface Prompt {
  text: string;
  category: "deep" | "playful" | "romantic";
}

export interface ConnectionMode {
  id: string;
  name: string;
  emoji: string;
  description: string;
  features: string[];
}

export const emotions: Emotion[] = [
  {
    name: "Hidden Excitement",
    emoji: "💕",
    color: "#FF6B9D",
    description: "A subtle joy waiting to be shared",
  },
  {
    name: "Unspoken Affection",
    emoji: "💗",
    color: "#FF8FB1",
    description: "Warm feelings beneath the surface",
  },
  {
    name: "Suppressed Anxiety",
    emoji: "💭",
    color: "#E8B4B8",
    description: "Nervous energy seeking release",
  },
  {
    name: "Quiet Vulnerability",
    emoji: "🌸",
    color: "#FFA07A",
    description: "Openness waiting to emerge",
  },
  {
    name: "Tender Longing",
    emoji: "🌹",
    color: "#8B2252",
    description: "A deep yearning in your heart",
  },
];

export const romanticPrompts: Prompt[] = [
  {
    text: "Your heart just skipped—want to tell them what's making it race? 💓",
    category: "deep",
  },
  {
    text: "I sense something beautiful you're holding back… whisper it now? 😊",
    category: "playful",
  },
  {
    text: "The air feels heavier… ready to lighten it with what's really on your mind? 🌹",
    category: "romantic",
  },
  {
    text: "Your pulse suggests excitement… care to share the reason? ✨",
    category: "deep",
  },
  {
    text: "Words unsaid carry the most weight… shall we lift one together? 💫",
    category: "romantic",
  },
  {
    text: "I detect a flutter in your heart… is there something sweet you'd like to confess? 💌",
    category: "playful",
  },
  {
    text: "Silence can be a canvas… what emotion would you paint? 🎨",
    category: "deep",
  },
  {
    text: "Your heartbeat tells a story… want to read me a chapter? 📖",
    category: "romantic",
  },
];

/** Prompt filter chips shown on the page; "all" disables filtering. */
export const promptFilters = ["all", "deep", "playful", "romantic"] as const;
export type PromptFilter = (typeof promptFilters)[number];

/** Prompts matching a filter chip, in their original order. */
export function promptsFor(filter: PromptFilter, prompts: Prompt[] = romanticPrompts): Prompt[] {
  return filter === "all" ? prompts : prompts.filter((prompt) => prompt.category === filter);
}

export const connectionModes: ConnectionMode[] = [
  {
    id: "date-night",
    name: "Date Night Mode",
    emoji: "💑",
    description: "Syncs during dinners/walks, suggests vulnerability prompts",
    features: [
      "Ambient emotion sensing",
      "Subtle haptic feedback",
      "Perfect moment detection",
    ],
  },
  {
    id: "long-distance",
    name: "Long-Distance Mode",
    emoji: "💫",
    description: "Shares anonymized 'emotion pulses' across distance",
    features: ["Synced heartbeats", "Emotion matching", "Virtual presence feel"],
  },
  {
    id: "friendship",
    name: "Friendship Edition",
    emoji: "🤝",
    description: "Supportive, non-romantic prompts",
    features: [
      "Empathy boosters",
      "Support detection",
      "Care moment suggestions",
    ],
  },
  {
    id: "reflection",
    name: "Post-Conversation Reflection",
    emoji: "📝",
    description: "Private journal of emotions",
    features: ["Emotion timeline", "Private insights", "Growth tracking"],
  },
];

/** Format a session duration in seconds as MM:SS (NaN/negative show 00:00). */
export function formatSessionTime(seconds: number): string {
  // Math.max(0, NaN) is NaN, which would render "NaN:NaN".
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

/** Returns a number in [0, 1); defaults to Math.random. Injectable for tests. */
export type RandomSource = () => number;

/**
 * No-noise random source. Used for the first render so the server-rendered
 * charts match what the client hydrates (Math.random would differ).
 */
export const steadyRandom: RandomSource = () => 0.5;

/**
 * Normalize a random source sample into [0, 1).
 * Protects callers against NaN, Infinity, or out-of-range test doubles.
 */
export function clampUnitRandom(random: RandomSource = Math.random): number {
  const sample = random();
  if (!Number.isFinite(sample)) return 0.5;
  return Math.min(Math.max(sample, 0), 0.999999);
}

export interface EcgPoint {
  time: number;
  value: number;
}

export interface VoicePoint {
  time: number;
  pitch: number;
  tone: number;
  rate: number;
}

// One simulated heartbeat (P wave, QRS complex, T wave) spread over 10 samples.
const ECG_BEAT_SHAPE = [0, 0, 0.2, 1, -0.3, 0.5, 0.1, 0, 0, 0];

/** Simulated ECG trace: five beats with ±0.05 noise. */
export function generateECGData(random: RandomSource = Math.random): EcgPoint[] {
  return Array.from({ length: 50 }, (_, i) => ({
    time: i,
    value: ECG_BEAT_SHAPE[i % ECG_BEAT_SHAPE.length] + (clampUnitRandom(random) * 0.1 - 0.05),
  }));
}

/** Simulated voice metrics: pitch (Hz), tone (0–1) and speech rate (wpm). */
export function generateVoiceData(random: RandomSource = Math.random): VoicePoint[] {
  return Array.from({ length: 20 }, (_, i) => ({
    time: i,
    pitch: 150 + Math.sin(i * 0.5) * 30 + clampUnitRandom(random) * 20,
    tone: 0.5 + Math.sin(i * 0.3) * 0.3 + clampUnitRandom(random) * 0.1,
    rate: 120 + Math.cos(i * 0.4) * 20 + clampUnitRandom(random) * 10,
  }));
}

/** Resting heart rate the demo starts from and falls back to on bad input. */
export const BASELINE_HEART_RATE = 72;

/** Initial simulated detection accuracy shown on load and restored on reset. */
export const DEFAULT_DETECTION_ACCURACY = 87;

/** Simulated heart rate drift: moves up to ±5 bpm, clamped to 60–120. */
export function nextHeartRate(previous: number, random: RandomSource = Math.random): number {
  // A NaN would otherwise stick forever, since every later step adds to it.
  const start = Number.isFinite(previous) ? previous : BASELINE_HEART_RATE;
  const change = clampUnitRandom(random) * 10 - 5;
  return Math.round(Math.max(60, Math.min(120, start + change)));
}

/**
 * Pick a random item that differs from `current` when possible, so the demo
 * visibly changes on every rotation. Returns `current` for a one-item list
 * and throws for an empty one.
 */
export function pickDifferent<T>(items: readonly T[], current: T | undefined, random: RandomSource = Math.random): T {
  if (items.length === 0) throw new Error("pickDifferent needs at least one item");
  const others = items.filter((item) => item !== current);
  const pool = others.length > 0 ? others : items;
  const index = Math.floor(clampUnitRandom(random) * pool.length);
  return pool[index];
}

/** Simulated "detection accuracy" badge value: a whole percentage in 80–94. */
export function nextDetectionAccuracy(random: RandomSource = Math.random): number {
  return 80 + Math.floor(clampUnitRandom(random) * 15);
}

export type PromptStyle = "gentle" | "bold" | "poetic";

export interface PromptStyleOption {
  id: PromptStyle;
  label: string;
  emoji: string;
}

export const PROMPT_STYLES: readonly PromptStyleOption[] = [
  { id: "gentle", label: "Gentle & Subtle", emoji: "🌸" },
  { id: "bold", label: "Bold & Direct", emoji: "💫" },
  { id: "poetic", label: "Poetic & Dreamy", emoji: "✨" },
];

/** Formats a prompt according to the user's selected delivery style. */
export function formatPromptForStyle(prompt: Prompt, style: PromptStyle): string {
  const base = prompt.text.trim();
  if (style === "bold") {
    return `Direct cue: ${base}`;
  }
  if (style === "poetic") {
    return `“${base}”`;
  }
  return base;
}

export type HeartRateZone = "calm" | "elevated" | "racing";

/** Classifies a heart rate (bpm) into a simple demo zone; recovers from non-finite values. */
export function getHeartRateZone(bpm: number): HeartRateZone {
  const safe = Number.isFinite(bpm) ? bpm : BASELINE_HEART_RATE;
  if (safe < 80) return "calm";
  if (safe < 100) return "elevated";
  return "racing";
}

/** Looks up a connection mode by id, falling back to the default Date Night mode. */
export function getConnectionModeById(id: string): ConnectionMode {
  return connectionModes.find((mode) => mode.id === id) ?? connectionModes[0];
}

export interface FloatingHeartItem {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  opacity: number;
}

/** Deterministic background heart layout so SSR and client hydration match. */
export function getFloatingHeartsLayout(count: number = 20): FloatingHeartItem[] {
  const safeCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  return Array.from({ length: safeCount }, (_, i) => {
    const seed = (i + 1) * 17;
    return {
      id: i,
      left: (seed * 7) % 100,
      delay: seed % 15,
      duration: 15 + (seed % 10),
      size: 16 + (seed % 24),
      opacity: 0.2 + (seed % 40) / 100,
    };
  });
}
