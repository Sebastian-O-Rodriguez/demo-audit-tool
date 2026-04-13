# Code Patterns Reference

Stack-specific patterns to include in agent personas. Copy the relevant sections into your agent AGENT.md files.

---

## Next.js 15 + App Router

### Server Actions (for backend agent)
```typescript
"use server"

import { prisma } from "@/lib/db"
import { revalidatePath } from "next/cache"

// Return typed results, not raw Prisma objects
type ActionResult<T> = { success: true; data: T } | { success: false; error: string }

export async function createItem(name: string): Promise<ActionResult<{ id: string }>> {
  try {
    const item = await prisma.item.create({ data: { name } })
    revalidatePath("/")
    return { success: true, data: { id: item.id } }
  } catch {
    return { success: false, error: "Failed to create item" }
  }
}
```

### Dynamic Pages (force-dynamic for DB reads)
```typescript
export const dynamic = "force-dynamic"

export default async function Page() {
  const data = await getData()
  return <ClientComponent data={data} />
}
```

### Client Components with Server Actions
```typescript
"use client"

import { useOptimistic, useTransition } from "react"
import { toggleItem } from "@/actions/items"

export function ItemRow({ item }: { item: Item }) {
  const [isPending, startTransition] = useTransition()
  const [optimisticState, setOptimistic] = useOptimistic(item.completed)

  function handleToggle() {
    setOptimistic(!optimisticState)
    startTransition(() => toggleItem(item.id))
  }

  return (
    <button onClick={handleToggle} disabled={isPending}>
      {optimisticState ? "Done" : "Todo"}
    </button>
  )
}
```

---

## Prisma 7

### Singleton with pg Adapter (serverless-safe)
```typescript
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5, // Keep low for serverless
  })
  const adapter = new PrismaPg(pool)
  return new PrismaClient({ adapter })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()
globalForPrisma.prisma = prisma
```

### Config File (prisma.config.ts)
```typescript
import path from "node:path"
import { defineConfig } from "prisma/config"

export default defineConfig({
  schema: path.join(__dirname, "prisma", "schema.prisma"),
  datasource: { url: process.env.DATABASE_URL! },
})
```

### Vercel Build Script
```json
{
  "scripts": {
    "build": "prisma generate && next build"
  },
  "pnpm": {
    "onlyBuiltDependencies": ["prisma", "@prisma/engines", "sharp"]
  }
}
```

---

## shadcn/ui v4

### Init
```bash
npx shadcn@latest init
# Choose: base-nova style, neutral base color, CSS variables
```

### Adding Components
```bash
npx shadcn@latest add button card checkbox dialog input label
```

### Dark Theme Setup (globals.css)
```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  /* Your theme tokens */
  --color-background: oklch(0.145 0 0);
  --color-foreground: oklch(0.985 0 0);
  /* ... etc */
}
```

---

## Observable Plot (charts)

### Trend Chart Pattern
```typescript
"use client"

import * as Plot from "@observablehq/plot"
import { useEffect, useRef } from "react"

export function TrendChart({ data }: { data: { date: string; value: number }[] }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current || !data.length) return

    const chart = Plot.plot({
      style: { background: "transparent", color: "#a1a1aa" },
      marks: [
        Plot.lineY(data, { x: "date", y: "value", stroke: "#10b981", strokeWidth: 2 }),
        Plot.areaY(data, { x: "date", y: "value", fill: "#10b981", fillOpacity: 0.1 }),
      ],
    })

    ref.current.replaceChildren(chart)
    return () => chart.remove()
  }, [data])

  return <div ref={ref} />
}
```

---

## Single-User Identity (no auth)

```typescript
import { prisma } from "./db"

export async function getOrCreateUser(): Promise<string> {
  let user = await prisma.user.findFirst()
  if (!user) {
    user = await prisma.user.create({ data: {} })
  }
  return user.id
}
```

---

## Zod Validation (server action inputs)

```typescript
import { z } from "zod"

const CreateItemSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(["a", "b", "c"]),
})

export async function createItem(input: unknown) {
  const parsed = CreateItemSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: parsed.error.message }
  }
  // ... use parsed.data
}
```

---

## Vercel Deployment Gotchas

- `prisma generate` must run before `next build` (use build script)
- pnpm 9+ needs `onlyBuiltDependencies` for prisma/sharp
- Pool `max: 5` + global singleton to avoid connection exhaustion
- Use transaction pooler port (6543) for Supabase
- All DB-reading pages need `force-dynamic`
