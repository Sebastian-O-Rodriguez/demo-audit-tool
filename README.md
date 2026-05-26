# Business Audit Generator

Single-page Next.js app that accepts a business description and returns a Zod-validated structured audit: ranked gaps, quick wins, projected impacts, and a system recommendation.

```
text input → server action → OpenRouter GPT-4o (JSON mode) → Zod validation → banned-word post-processing → typed UI output
```

---

## Architecture

The app is a single server-action flow with no database, no auth, and no persistence.

```
┌─────────────┐     ┌──────────────────┐     ┌──────────────────┐     ┌─────────────┐
│  React form │────▶│  Server Action    │────▶│  OpenRouter API  │────▶│  Zod parse  │
│  (client)   │     │  (generate-audit) │     │  GPT-4o JSON     │     │  + sanitize │
└─────────────┘     └──────────────────┘     └──────────────────┘     └──────┬──────┘
                                                                              │
                                                                     ┌───────▼───────┐
                                                                     │  Typed UI     │
                                                                     │  (cards)      │
                                                                     └───────────────┘
```

- **Form** (`src/components/audit-form.tsx`) — 1 required field (business description), 2 optional (website URL, business type). Includes 3 preset examples for demos.
- **Server action** (`src/actions/generate-audit.ts`) — validates input with Zod, routes to mock/demo mode or live API, returns discriminated union `AuditResponse`.
- **AI provider** (`src/lib/ai/provider.ts`) — calls OpenRouter with `response_format: { type: "json_object" }`, parses response, runs banned-word sanitization, validates output against Zod schema.
- **Results** (`src/components/audit-results.tsx`) — renders `AuditOutput` as card-based sections.

---

## Output Structure

The LLM returns a JSON object validated against `auditOutputSchema` (Zod):

```typescript
interface AuditOutput {
  gaps: GapItem[]              // 1-5 items: title, description, severity, category
  quickWins: QuickWinItem[]    // 1-5 items: title, description, estimatedImpact, effort
  impacts: ImpactItem[]        // 1-5 items: area, currentState, potentialState, metric
  systemRecommendation: {      // single item: title, description, components[], timeline, priority
    title: string
    description: string
    components: string[]
    estimatedTimeline: string
    priority: "high" | "medium" | "low"
  }
  generatedAt: string          // ISO timestamp, added post-validation
}
```

Full type definitions: `src/lib/types.ts`

---

## LLM Output Handling

The system prompt enforces structured JSON output and bans common LLM filler words. Post-processing applies regex replacements as a second pass:

| Banned word | Replacement |
|-------------|-------------|
| streamline(s) | accelerates |
| leverage | use |
| optimize | improve |
| utilize | use |
| enhance | improve |
| facilitate | enable |
| comprehensive | complete |
| Integrated (prefix) | (removed) |

See `src/lib/ai/provider.ts` for the full replacement table.

---

## Validation Model

**Input validation** (`src/lib/validation.ts`):
- `businessDescription`: string, 20-2000 characters (required)
- `websiteUrl`: optional string
- `businessType`: optional string

**Output validation** (`src/lib/ai/schema.ts`):
- All string fields require `.min(1)`
- `severity`, `effort`, `priority` are constrained enums (`"high" | "medium" | "low"`)
- Array fields require 1-5 items
- `systemRecommendation.components` requires at least 1 entry

Both use Zod 4. Validation failures return structured error messages to the client.

---

## Demo / Mock Mode

Two modes bypass the LLM for testing and demos:

| Mode | Env var | Behavior |
|------|---------|----------|
| **Demo mode** | `DEMO_MODE=true` | Returns deterministic preset outputs matched by input text. Zero variance. |
| **Mock mode** | `NEXT_PUBLIC_MOCK_MODE=true` or `OPENROUTER_API_KEY` unset | Returns default mock output (agency preset). |

Both modes simulate a 1.5s delay. Three built-in presets: Digital Agency, E-commerce Brand, Home Services (`src/lib/mock.ts`).

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Next.js (App Router) | 16.2.3 |
| UI library | React | 19.2.4 |
| Language | TypeScript (strict mode) | 5.x |
| Components | shadcn/ui | 4.x |
| Styling | Tailwind CSS | 4.x |
| Validation | Zod | 4.x |
| LLM provider | OpenRouter → GPT-4o | `openai/gpt-4o` |
| Package manager | pnpm | 9.x |
| Deployment | Vercel | via GitHub Actions |

---

## Quality Gates / CI

Enforced gates on every push and PR to `main` via GitHub Actions (`.github/workflows/ci.yml`):

| Gate | Command |
|------|---------|
| Lint | `eslint . --max-warnings 0` |
| Format | `prettier --check .` |
| Type check | `tsc --noEmit` |
| Build | `pnpm build` |

CD pipeline (`.github/workflows/cd.yml`) deploys to Vercel staging, runs an HTTP smoke test against the staging URL, then promotes to production.

No unit or integration tests are enforced. The CI workflow includes a soft `pnpm test || true` step, but no `test` script is defined in `package.json` and no test files exist.

---

## Setup / Local Development

```bash
# Install dependencies
pnpm install

# Copy environment variables
cp .env.example .env.local

# Run in mock mode (no API key needed)
pnpm dev

# Run with live LLM
# Set OPENROUTER_API_KEY in .env.local, then:
pnpm dev
```

Dev server runs at `http://localhost:3000`.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENROUTER_API_KEY` | For live mode | OpenRouter API key (prefix `sk-or-v1-`) |
| `NEXT_PUBLIC_APP_URL` | No | App URL for OpenRouter referer header (default: `http://localhost:3000`) |
| `NEXT_PUBLIC_MOCK_MODE` | No | Set `true` to force mock mode |
| `DEMO_MODE` | No | Set `true` for deterministic preset outputs |
| `NODE_ENV` | No | Standard Node environment |

See `.env.example` for defaults.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Single page (hero + form + results)
│   └── globals.css             # Global styles
├── components/
│   ├── audit-form.tsx          # Input form with presets
│   ├── audit-results.tsx       # Card-based result sections
│   ├── audit-loading.tsx       # Loading state
│   └── ui/                     # shadcn/ui primitives
├── actions/
│   └── generate-audit.ts       # Server action (entry point)
└── lib/
    ├── types.ts                # AuditInput, AuditOutput, AuditResponse
    ├── validation.ts           # Zod input schema
    ├── mock.ts                 # Presets and mock data
    ├── utils.ts                # Utility functions
    └── ai/
        ├── index.ts            # AI module export
        ├── provider.ts         # OpenRouter call, sanitization, validation
        ├── prompt.ts           # System message and prompt builder
        └── schema.ts           # Zod output schema
```

---

## Technical Decisions

- **OpenRouter over direct OpenAI** — single provider abstraction, model-agnostic routing, no vendor lock-in at the API layer.
- **Server actions over API routes** — simpler call path for a single-action app, no REST overhead, built-in form integration.
- **Zod on both sides** — input validation prevents prompt injection of malformed data; output validation catches LLM schema drift before it reaches the UI.
- **Banned-word post-processing** — the system prompt bans filler words but models don't reliably comply. Regex replacement is the backstop.
- **No streaming** — the full output must be validated before display. Partial renders of invalid JSON would break the UI.
- **No database** — stateless by design. Each audit is a one-shot request/response.

---

## Limitations

- No persistence — audits are not saved and cannot be retrieved after the page is closed.
- No streaming — the user waits for the full response (~5-10s on live mode).
- No unit or integration test suite is currently implemented. The GitHub Actions workflow includes a soft `pnpm test || true` step, but there is no `test` script defined in `package.json`; current enforced quality gates are lint, format, typecheck, build, and deployment smoke checks.
- Single model — hardcoded to `openai/gpt-4o` via OpenRouter. No model selection or fallback.
- No rate limiting — relies on OpenRouter's rate limits only.
- No PDF/export — output is screen-only.

---

## Screenshots

![Input](docs/assets/screenshot-input.png)
![Output](docs/assets/screenshot-output.png)
![Recommendation](docs/assets/screenshot-recommendation.png)
![Demo](docs/assets/demo.gif)

---

## License

Source available for technical review. No open-source license is currently provided.
