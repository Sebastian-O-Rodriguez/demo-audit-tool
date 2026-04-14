# AI Business Audit Tool

**One-line pitch:** Describe your business, get a structured AI audit in 10 seconds — gaps, quick wins, projected impact, and the system you should build next.

Demo 3 in the Guava AI portfolio series.

## What It Does

Users describe their business and get a 4-section audit:

1. **Biggest Gaps** — concrete problems costing money, ranked by severity
2. **Quick Wins** — actions you can take this week, with projected impact
3. **Projected Impact** — before/after metrics across revenue, time, and risk
4. **Suggested System** — what to build, with components and timeline

3 clickable presets (Agency, E-commerce, Home Services) demo instantly. Results end with a "Want this built?" CTA that bridges to paid work.

## Who It's For

| Audience | How It's Used |
|----------|---------------|
| **Prospects on a sales call** | Run their business through the tool live — the audit starts the conversation |
| **Portfolio visitors** | Demonstrates interactive AI UX, structured output, conversion design |
| **Upwork/Fiverr buyers** | "Here's what I built as a demo — I can build the system it recommends" |

## How It Maps to Paid Work

The audit recommends a **system** at the end (e.g. "Agency Command Center", "Shop Growth Engine"). That system IS the project you'd sell:

- Custom dashboard
- Automation workflow  
- Internal tool with AI features

The demo shows the buyer what they'd get. The CTA says "let's build it."

## Stack

| Layer | Tech |
|-------|------|
| App | Next.js 16 (App Router) |
| Language | TypeScript (strict) |
| UI | shadcn/ui + Tailwind v4 |
| AI | GPT-4o via OpenRouter |
| Deploy | Vercel |

No database. No auth. No background jobs. One page.

## Local Setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Works immediately in mock mode — no API key needed.

To enable live AI: add `OPENROUTER_API_KEY=sk-or-v1-...` to `.env.local`.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENROUTER_API_KEY` | No | OpenRouter API key. Falls back to mock mode if unset |
| `NEXT_PUBLIC_MOCK_MODE` | No | `"true"` to force mock data even with a key set |
| `DEMO_MODE` | No | `"true"` for deterministic preset outputs — zero variance |
| `NEXT_PUBLIC_APP_URL` | No | App URL for OpenRouter referrer header |

## Demo Mode vs Mock Mode vs Live

| Mode | When | Behavior |
|------|------|----------|
| **Live** | API key set, no flags | Calls GPT-4o, real-time generation |
| **Mock** | No API key or `MOCK_MODE=true` | Returns locked preset data, 1.5s delay |
| **Demo** | `DEMO_MODE=true` | Same as mock but explicitly for recordings/demos |

## Demo Presets

| Preset | System Recommended | Why It Sells |
|--------|-------------------|-------------|
| **Digital Agency** | Agency Command Center | Proposal automation + client retention — relatable for service businesses |
| **E-commerce Brand** | E-commerce Growth Engine | Repeat purchase + support deflection — every DTC founder gets it |
| **Home Services** | Service Business Command Center | Missed call capture + review automation — visceral pain for local businesses |

## 30-Second Demo Script

1. Open the app — hero says what it does in one line
2. Click "Home Services" preset — form fills instantly
3. Hit "Run My Audit" — loading skeleton appears
4. Results in ~5 seconds — 4 structured sections with numbers
5. Scroll to "Suggested System" — "This is what we'd build for you"
6. CTA at bottom: "Want this built for your business?"

## How the AI Works

- System prompt: senior consultant tone, banned generic AI language
- Output forced to JSON via `response_format: { type: "json_object" }`
- Zod schema validation before rendering — UI never breaks
- Post-process sanitizer strips "streamline", "leverage", etc.
- Each section answers a different question (no overlap)
- Vague inputs get ranges instead of fabricated precision

## Screenshot Capture List

- [ ] Hero + empty form (clean state)
- [ ] Form filled with preset (before submit)
- [ ] Loading skeleton
- [ ] Full results — all 4 sections visible
- [ ] System recommendation card (close-up)
- [ ] CTA block at bottom
- [ ] Mobile view

## Project Structure

```
src/
├── app/              Page and layout
├── actions/          Server action (audit generation + demo/mock fallback)
├── components/       Form (with presets), results (with CTA), loading skeleton
└── lib/
    ├── types.ts      Canonical data contracts
    ├── mock.ts       3 locked preset examples with sample audits
    ├── validation.ts Input validation (Zod)
    └── ai/
        ├── prompt.ts System message + prompt builder
        ├── provider.ts OpenRouter API wrapper + output sanitizer
        └── schema.ts Output schema validation (Zod)
```

## Agent System

This repo uses Gorp multiagent orchestration. See `CLAUDE.md` for the full spec.

```bash
just sprint-plan    # Plan work with Robo
just sprint-run X   # Dispatch agents in waves
just gate           # Run quality gates
just status         # Sprint status
```
