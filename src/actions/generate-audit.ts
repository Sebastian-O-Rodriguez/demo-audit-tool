"use server";

import type { AuditResponse, AuditInput } from "@/lib/types";
import { auditInputSchema } from "@/lib/validation";
import { generateAudit } from "@/lib/ai";
import { presets, mockAuditOutput } from "@/lib/mock";

function findPresetMatch(input: AuditInput) {
  return presets.find(
    (p) =>
      p.input.businessDescription.trim() ===
      input.businessDescription.trim(),
  );
}

export async function generateAuditAction(
  input: AuditInput,
): Promise<AuditResponse> {
  const parsed = auditInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues.map((i) => i.message).join(". "),
    };
  }

  // Demo mode: always return locked preset outputs — zero variance
  const isDemoMode = process.env.DEMO_MODE === "true";
  const isMockMode =
    process.env.NEXT_PUBLIC_MOCK_MODE === "true" ||
    !process.env.OPENROUTER_API_KEY;

  if (isDemoMode || isMockMode) {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Match against presets for deterministic output
    const preset = findPresetMatch(parsed.data);
    const output = preset?.output ?? mockAuditOutput;

    return {
      success: true,
      data: { ...output, generatedAt: new Date().toISOString() },
    };
  }

  try {
    const result = await generateAudit(parsed.data);
    return { success: true, data: result };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown error occurred";

    console.error("Audit generation failed:", message);

    if (message.includes("API error (429)")) {
      return {
        success: false,
        error: "Rate limited — please wait a moment and try again.",
      };
    }

    if (
      message.includes("API error (401)") ||
      message.includes("API error (403)")
    ) {
      return {
        success: false,
        error: "API key issue — the audit service is temporarily unavailable.",
      };
    }

    if (
      message.includes("did not match expected schema") ||
      message.includes("invalid JSON")
    ) {
      return {
        success: false,
        error:
          "The AI returned an unexpected format. Please try again — results vary between attempts.",
      };
    }

    return {
      success: false,
      error: "Something went wrong generating your audit. Please try again.",
    };
  }
}
