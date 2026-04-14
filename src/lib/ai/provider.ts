import type { AuditOutput } from "../types";
import { buildAuditPrompt, SYSTEM_MESSAGE } from "./prompt";
import { auditOutputSchema } from "./schema";
import type { AuditInput } from "../types";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "openai/gpt-4o";

/** Words the model keeps using despite being told not to. Strip on output. */
const BANNED_REPLACEMENTS: [RegExp, string][] = [
  [/\bstreamlines?\b/gi, "accelerates"],
  [/\bleverage\b/gi, "use"],
  [/\boptimize\b/gi, "improve"],
  [/\butilize\b/gi, "use"],
  [/\benhance\b/gi, "improve"],
  [/\bfacilitate\b/gi, "enable"],
  [/\bcomprehensive\b/gi, "complete"],
  [/\bIntegrated\s+/gi, ""],
];

function sanitizeText(text: string): string {
  let result = text;
  for (const [pattern, replacement] of BANNED_REPLACEMENTS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

function sanitizeOutput(obj: Record<string, unknown>): Record<string, unknown> {
  const json = JSON.stringify(obj);
  const cleaned = sanitizeText(json);
  return JSON.parse(cleaned);
}

export async function generateAudit(input: AuditInput): Promise<AuditOutput> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const prompt = buildAuditPrompt(input);

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": "AI Business Audit Tool",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_MESSAGE },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`[provider] API ${response.status}:`, errorBody);
    throw new Error(`API error (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("No content in API response");
  }

  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch {
    throw new Error("Model returned invalid JSON");
  }

  // Post-process: strip banned words the model ignores
  const cleaned = sanitizeOutput(raw as Record<string, unknown>);

  const validated = auditOutputSchema.safeParse(cleaned);
  if (!validated.success) {
    console.error(
      "Schema validation failed:",
      validated.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
    );
    throw new Error("Model output did not match expected schema");
  }

  return {
    ...validated.data,
    generatedAt: new Date().toISOString(),
  };
}
