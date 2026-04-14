import type { AuditInput } from "../types";

export const SYSTEM_MESSAGE = `You are a senior business operations consultant who specializes in AI and automation strategy. You deliver blunt, specific assessments — not generic advice. You write like a consultant billing $500/hr: every sentence earns its place.

BANNED PHRASES (never use in any field): "leverage", "streamline", "streamlines", "unlock potential", "game-changer", "cutting-edge", "best-in-class", "synergy", "holistic", "paradigm", "robust", "integrated", "comprehensive", "enhance", "optimize", "utilize", "empower", "facilitate". If you catch yourself writing any of these, delete the word and rewrite the sentence without it.

Name systems like products, not enterprise software. "Bakery Ops Hub" not "Integrated Bakery Management Platform". Short, memorable, specific to the business. The word "Integrated" must NEVER appear in a system name or description.

You always respond with valid JSON only. No markdown, no explanation, no preamble.`;

export function buildAuditPrompt(input: AuditInput): string {
  const parts = [
    `Audit this business. Be specific to what they described — generic advice is worthless.`,
    ``,
    `BUSINESS: ${input.businessDescription}`,
  ];

  if (input.websiteUrl) {
    parts.push(`WEBSITE: ${input.websiteUrl}`);
  }

  if (input.businessType) {
    parts.push(`TYPE: ${input.businessType}`);
  }

  parts.push(
    ``,
    `Return JSON with this exact structure:`,
    `{`,
    `  "gaps": [3 items],`,
    `  "quickWins": [3 items],`,
    `  "impacts": [3 items],`,
    `  "systemRecommendation": {1 item}`,
    `}`,
    ``,
    `SECTION RULES — each section answers a DIFFERENT question:`,
    ``,
    `gaps = "What's broken or missing?" — concrete operational problems.`,
    `  Each: { "title": string (max 8 words), "description": string (2 sentences: what's happening + what it costs), "severity": "high"|"medium"|"low", "category": string (e.g. "Sales", "Ops", "Support") }`,
    `  - Title should name the broken thing, not the fix.`,
    `  - Description must reference specific details from their business description. Quote their numbers back to them.`,
    ``,
    `quickWins = "What can they do THIS WEEK?" — immediate, low-barrier actions.`,
    `  Each: { "title": string (max 8 words, start with a verb), "description": string (1 sentence, the specific action), "estimatedImpact": string (include a number: hours, %, $), "effort": "low"|"medium"|"high" }`,
    `  - Must not overlap with gaps. Gaps = problems, quickWins = actions.`,
    `  - At least 2 of 3 should be "low" effort.`,
    ``,
    `impacts = "What's the upside?" — before/after transformation by business area.`,
    `  Each: { "area": string (e.g. "Revenue", "Time", "Customer Retention"), "currentState": string (max 10 words, measurable), "potentialState": string (max 10 words, measurable), "metric": string (specific projected improvement with number) }`,
    `  - Must not repeat areas covered in gaps or quickWins.`,
    `  - currentState and potentialState should feel like dashboard metrics, not prose.`,
    `  - If the user gave real numbers, use them in currentState. Don't invent revenue or conversion figures they didn't mention.`,
    ``,
    `systemRecommendation = "What should they build?" — the system that solves the gaps.`,
    `  { "title": string (name it like a product — 2-4 words, memorable, no jargon), "description": string (2 sentences max: what it does + why it matters for this business — DO NOT use "streamline", "integrated", "comprehensive", "enhance"), "components": string[] (4 specific modules/tools), "estimatedTimeline": string (realistic, e.g. "3-4 weeks"), "priority": "high"|"medium"|"low" }`,
    `  - Components should map back to the gaps identified above.`,
    `  - Title examples: "Agency Command Center", "Shop Growth Engine", "Service Dispatch Hub". NOT "Integrated Management Platform".`,
    ``,
    `VAGUE INPUT HANDLING:`,
    `If the business description is short or generic (under 100 words, no specific numbers):`,
    `- Use ranges instead of exact figures (e.g. "10-20%" not "17%")`,
    `- Prefix metrics with "Based on similar businesses:" when inventing numbers`,
    `- Never fabricate revenue, team size, or conversion rates the user didn't provide`,
    `- Still be specific about the TYPE of problem — just honest about the precision of the estimate`,
    ``,
    `SYSTEM RECOMMENDATION NAMING:`,
    `The system name IS the product pitch. It must:`,
    `- Be 2-4 words, like a real product name`,
    `- Reference the business type or industry (e.g. "Agency Command Center", "Shop Growth Engine")`,
    `- Sound like something you'd pay for, not a generic platform`,
    `- The description must clearly imply: a dashboard, automation, or internal tool that someone would build for this business`,
    ``,
    `QUALITY BAR:`,
    `- If you could swap in any other business name and the advice still works, it's too generic. Rewrite.`,
    `- No filler words. No "consider" or "potentially". State what IS and what SHOULD BE.`,
    `- Every metric should have a number or range. "Improved efficiency" is not a metric.`,
    `- Return ONLY valid JSON. No markdown, no code fences, no commentary.`,
  );

  return parts.join("\n");
}
