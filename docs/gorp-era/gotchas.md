# Key Gotchas

Situational knowledge for agents working in this codebase. Populate as you discover issues.

## AI Integration

- OpenAI API returns unstructured text by default — always use JSON mode or structured outputs
- Mock mode must match exact same shape as live AI output

## Frontend

- shadcn/ui v4 uses Tailwind v4 — no tailwind.config.js needed
- App Router: server components by default, add "use client" only when needed

## Server Actions

- Server actions must be in files with "use server" directive
- Zod validation on all inputs before AI call
