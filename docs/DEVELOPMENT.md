# Development guide

## Naming

- **GitHub repository**: `applejuice093/Heart-Wispher` (keep this spelling; do not rename the remote).
- **Product / UI branding**: HeartWhisper.

## Local workflow

1. Copy `.env.example` → `.env`.
2. Install with Bun (`bun install`) or npm (`npm install`). Both lockfiles currently exist; Bun is preferred in scripts (`start` uses Bun).
3. Generate Prisma client and push the SQLite schema: `bun run db:generate && bun run db:push`.
4. Run `bun run dev` and open http://localhost:3000.
5. Before opening a PR: `bun run lint`, `bun run typecheck` and `npm test`.

## Architecture notes

- `src/app/page.tsx` is a client-side demo UI. Emotion / ECG / voice data are **simulated**.
- Shared demo constants and the simulated data generators (ECG, voice, heart
  rate) live in `src/lib/heart-whisper-data.ts`. Generators take an optional
  random source; the page renders the first frame with `steadyRandom` so the
  server-rendered HTML matches client hydration.
- The page also takes its demo rules from that module instead of inlining
  magic numbers: `BASELINE_HEART_RATE` (start value, restored on Emergency
  Stop), `promptFilters` / `promptsFor` (filter chips and the prompt timer use
  the same list), `pickDifferent` (each rotation shows a new prompt/emotion)
  and `nextDetectionAccuracy` (80–94 %). Add new simulated behaviour there so
  it can be unit tested without React.
- Accessibility: toggle-style controls (prompt filters, prompt styles,
  connection-mode cards) expose `aria-pressed`; mode cards are focusable and
  respond to Enter/Space; decorative hearts and emoji are `aria-hidden`.
- Session rules in the demo: Start Session requires Mutual Consent, turning
  consent off ends the session, and Emergency Stop ends the session, revokes
  consent and unpairs devices.
- Tests in `tests/*.test.mjs` import the TypeScript module directly using
  Node's type stripping, so they need no extra test framework.
- Prisma models in `prisma/schema.prisma` are scaffolding for future persistence; the demo does not require a DB to render the landing experience.
- Additional pure helpers in `src/lib/heart-whisper-data.ts`: `clampUnitRandom`
  (guards all simulated generators against out-of-range or `NaN` random sources),
  `DEFAULT_DETECTION_ACCURACY` (restored along with steady ECG/voice charts on Emergency Stop),
  `PROMPT_STYLES` / `formatPromptForStyle`, `getHeartRateZone`, `getConnectionModeById`,
  and `getFloatingHeartsLayout`.
- Site URL safety: `src/lib/site-config.ts` exports `resolveMetadataBase` so an empty or
  malformed `NEXTAUTH_URL` falls back to `http://localhost:3000` instead of throwing during SSR.
- Health check: `GET /api` uses `buildHealthPayload` (`src/lib/health.ts`) and returns JSON
  `{ ok: true, service: "heart-whisper", message, timestamp }` with `Cache-Control: no-store`.

## Reverse proxy

`Caddyfile` listens on port 81 and proxies to `localhost:3000`, with an optional `XTransformPort` query override for ephemeral ports. The override only accepts ports 3000-3099; widen the regex deliberately if you need another range, never back to `*`.

## What not to commit

- Real `.env` files
- `*.db` / `*.db-journal`
- `.next/`, `node_modules/`, `server.log`
- GitHub Actions workflow files unless the token has `workflow` scope
