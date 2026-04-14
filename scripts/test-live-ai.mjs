#!/usr/bin/env node

/**
 * Live AI test runner — calls OpenRouter with 5 test cases,
 * validates outputs against schema, evaluates quality.
 *
 * Usage: node scripts/test-live-ai.mjs
 * Requires: OPENROUTER_API_KEY in .env.local
 */

import { readFileSync } from "fs";

// Load env from .env.local
const envFile = readFileSync(".env.local", "utf-8");
const env = {};
for (const line of envFile.split("\n")) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) env[match[1].trim()] = match[2].trim();
}

const API_KEY = env.OPENROUTER_API_KEY;
if (!API_KEY) {
  console.error("ERROR: OPENROUTER_API_KEY not found in .env.local");
  process.exit(1);
}

const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "openai/gpt-4o";

// --- System message + prompt builder (mirrored from src/lib/ai/prompt.ts) ---

const SYSTEM_MESSAGE = `You are a senior business operations consultant who specializes in AI and automation strategy. You deliver blunt, specific assessments — not generic advice. You write like a consultant billing $500/hr: every sentence earns its place.

You never use these phrases: "leverage", "streamline", "unlock potential", "game-changer", "cutting-edge", "best-in-class", "synergy", "holistic approach", "paradigm shift", "robust solution". Write like a human strategist, not a marketing brochure.

You always respond with valid JSON only. No markdown, no explanation, no preamble.`;

function buildPrompt(input) {
  const parts = [
    `Audit this business. Be specific to what they described — generic advice is worthless.`,
    ``,
    `BUSINESS: ${input.businessDescription}`,
  ];
  if (input.websiteUrl) parts.push(`WEBSITE: ${input.websiteUrl}`);
  if (input.businessType) parts.push(`TYPE: ${input.businessType}`);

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
    `  Each: { "title": string (max 8 words), "description": string (1 sentence, name the specific problem), "severity": "high"|"medium"|"low", "category": string (e.g. "Sales", "Ops", "Support") }`,
    `  - Title should name the broken thing, not the fix.`,
    `  - Description should state the business cost of inaction.`,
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
    ``,
    `systemRecommendation = "What should they build?" — the system that solves the gaps.`,
    `  { "title": string (name it like a product), "description": string (2 sentences max: what it does + why it matters for this business), "components": string[] (4 specific modules/tools), "estimatedTimeline": string (realistic, e.g. "3-4 weeks"), "priority": "high"|"medium"|"low" }`,
    `  - Components should map back to the gaps identified above.`,
    ``,
    `QUALITY BAR:`,
    `- If you could swap in any other business name and the advice still works, it's too generic. Rewrite.`,
    `- No filler words. No "consider" or "potentially". State what IS and what SHOULD BE.`,
    `- Every metric should have a number. "Improved efficiency" is not a metric.`,
    `- Return ONLY valid JSON. No markdown, no code fences, no commentary.`,
  );

  return parts.join("\n");
}

// --- Test cases ---

const TEST_CASES = [
  {
    name: "Digital Agency (preset)",
    input: {
      businessDescription:
        "We're a 12-person digital marketing agency serving mid-market B2B clients. We handle SEO, paid media, and web development. Most leads come through referrals and our website. Proposals take 3-5 days to turn around. We use a mix of spreadsheets, Slack, and Asana to manage projects. Client communication happens mostly over email with no standardized check-in process.",
      businessType: "B2B Agency",
    },
  },
  {
    name: "E-commerce Brand (preset)",
    input: {
      businessDescription:
        "We sell premium home goods direct-to-consumer through Shopify. About $80K/month in revenue with 2,000 orders. Most customers buy once — repeat purchase rate is low. We spend $3K/month on Facebook and Instagram ads. Our 2-person support team handles ~150 tickets/week, mostly order tracking questions. Inventory management is manual via spreadsheets.",
      businessType: "D2C E-commerce",
    },
  },
  {
    name: "Home Services (preset)",
    input: {
      businessDescription:
        "We're a residential HVAC and plumbing company with 8 technicians. We do about 200 jobs/month across installs, repairs, and maintenance. Most leads come from Google, Yelp, and word of mouth. We miss a lot of calls after business hours. Pricing is done by the owner based on experience. We have 23 Google reviews. Scheduling is managed through a shared calendar.",
      businessType: "Local Home Services",
    },
  },
  {
    name: "Vague Input",
    input: {
      businessDescription: "We help businesses grow with marketing and consulting services. We have a small team and want to scale.",
    },
  },
  {
    name: "Minimal Input (edge case)",
    input: {
      businessDescription: "I run a bakery with 3 employees and do catering on weekends.",
    },
  },
];

// --- Schema validation (simplified, matches Zod schema) ---

function validateOutput(obj) {
  const errors = [];

  if (!obj || typeof obj !== "object") return ["Not an object"];

  // gaps
  if (!Array.isArray(obj.gaps)) errors.push("gaps: not an array");
  else {
    if (obj.gaps.length < 1 || obj.gaps.length > 5) errors.push(`gaps: ${obj.gaps.length} items (expected 1-5)`);
    obj.gaps.forEach((g, i) => {
      if (!g.title) errors.push(`gaps[${i}].title: missing`);
      if (!g.description) errors.push(`gaps[${i}].description: missing`);
      if (!["high", "medium", "low"].includes(g.severity)) errors.push(`gaps[${i}].severity: invalid "${g.severity}"`);
      if (!g.category) errors.push(`gaps[${i}].category: missing`);
    });
  }

  // quickWins
  if (!Array.isArray(obj.quickWins)) errors.push("quickWins: not an array");
  else {
    if (obj.quickWins.length < 1 || obj.quickWins.length > 5) errors.push(`quickWins: ${obj.quickWins.length} items`);
    obj.quickWins.forEach((w, i) => {
      if (!w.title) errors.push(`quickWins[${i}].title: missing`);
      if (!w.description) errors.push(`quickWins[${i}].description: missing`);
      if (!w.estimatedImpact) errors.push(`quickWins[${i}].estimatedImpact: missing`);
      if (!["low", "medium", "high"].includes(w.effort)) errors.push(`quickWins[${i}].effort: invalid`);
    });
  }

  // impacts
  if (!Array.isArray(obj.impacts)) errors.push("impacts: not an array");
  else {
    if (obj.impacts.length < 1 || obj.impacts.length > 5) errors.push(`impacts: ${obj.impacts.length} items`);
    obj.impacts.forEach((imp, i) => {
      if (!imp.area) errors.push(`impacts[${i}].area: missing`);
      if (!imp.currentState) errors.push(`impacts[${i}].currentState: missing`);
      if (!imp.potentialState) errors.push(`impacts[${i}].potentialState: missing`);
      if (!imp.metric) errors.push(`impacts[${i}].metric: missing`);
    });
  }

  // systemRecommendation
  const sr = obj.systemRecommendation;
  if (!sr || typeof sr !== "object") errors.push("systemRecommendation: missing");
  else {
    if (!sr.title) errors.push("systemRecommendation.title: missing");
    if (!sr.description) errors.push("systemRecommendation.description: missing");
    if (!Array.isArray(sr.components) || sr.components.length < 1) errors.push("systemRecommendation.components: missing/empty");
    if (!sr.estimatedTimeline) errors.push("systemRecommendation.estimatedTimeline: missing");
    if (!["high", "medium", "low"].includes(sr.priority)) errors.push(`systemRecommendation.priority: invalid`);
  }

  return errors;
}

// --- Quality evaluation ---

const BANNED_REPLACEMENTS = [
  [/\bstreamlines?\b/gi, "speeds up"],
  [/\bleverage\b/gi, "use"],
  [/\boptimize\b/gi, "improve"],
  [/\butilize\b/gi, "use"],
  [/\benhance\b/gi, "improve"],
  [/\bfacilitate\b/gi, "enable"],
  [/\bcomprehensive\b/gi, "complete"],
  [/\bIntegrated\s+/gi, ""],
];

function sanitizeOutput(obj) {
  let json = JSON.stringify(obj);
  for (const [pattern, replacement] of BANNED_REPLACEMENTS) {
    json = json.replace(pattern, replacement);
  }
  return JSON.parse(json);
}

const BANNED_WORDS = [
  "leverage", "streamline", "unlock", "game-changer", "cutting-edge",
  "best-in-class", "synergy", "holistic", "paradigm", "robust",
  "consider", "potentially", "optimize", "utilize", "enhance",
  "facilitate", "comprehensive", "integrated",
];

function evaluateQuality(obj, caseName) {
  const issues = [];
  const jsonStr = JSON.stringify(obj).toLowerCase();

  // Check banned words
  for (const word of BANNED_WORDS) {
    if (jsonStr.includes(word)) {
      issues.push(`BANNED WORD: "${word}" found in output`);
    }
  }

  // Check gaps name the problem, not the fix
  for (const gap of obj.gaps || []) {
    if (gap.title.toLowerCase().startsWith("implement") || gap.title.toLowerCase().startsWith("add") || gap.title.toLowerCase().startsWith("create")) {
      issues.push(`GAP TITLE names a fix, not a problem: "${gap.title}"`);
    }
  }

  // Check quick wins start with verb
  for (const win of obj.quickWins || []) {
    const firstWord = win.title.split(" ")[0];
    // Loose check — just flag if it starts with a noun-like pattern
    if (firstWord.toLowerCase() === "the" || firstWord.toLowerCase() === "a" || firstWord.toLowerCase() === "an") {
      issues.push(`QUICK WIN doesn't start with verb: "${win.title}"`);
    }
    // Check for number in estimatedImpact
    if (!/\d/.test(win.estimatedImpact)) {
      issues.push(`QUICK WIN missing number in impact: "${win.estimatedImpact}"`);
    }
  }

  // Check impact metrics have numbers
  for (const imp of obj.impacts || []) {
    if (!/\d/.test(imp.metric)) {
      issues.push(`IMPACT missing number in metric: "${imp.metric}"`);
    }
  }

  // Check system recommendation components count
  const sr = obj.systemRecommendation;
  if (sr && sr.components && sr.components.length !== 4) {
    issues.push(`SYSTEM REC: ${sr.components.length} components (expected 4)`);
  }

  return issues;
}

// --- Main ---

async function callAPI(input) {
  const prompt = buildPrompt(input);
  const startTime = Date.now();

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
      "HTTP-Referer": "http://localhost:3000",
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

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  if (!response.ok) {
    const body = await response.text();
    return { error: `API ${response.status}: ${body}`, elapsed };
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) return { error: "No content in response", elapsed };

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch {
    return { error: "Invalid JSON from model", raw: content, elapsed };
  }

  return { parsed, raw: content, elapsed };
}

async function main() {
  console.log("=" .repeat(80));
  console.log("LIVE AI TEST — 5 CASES via OpenRouter (gpt-4o)");
  console.log("=" .repeat(80));
  console.log();

  const results = [];

  for (const testCase of TEST_CASES) {
    console.log(`\n${"─".repeat(70)}`);
    console.log(`CASE: ${testCase.name}`);
    console.log(`${"─".repeat(70)}`);
    console.log(`Input: ${testCase.input.businessDescription.slice(0, 100)}...`);

    const result = await callAPI(testCase.input);

    if (result.error) {
      console.log(`\n❌ ERROR: ${result.error}`);
      results.push({ name: testCase.name, status: "FAIL", error: result.error });
      continue;
    }

    // Post-process sanitization (mirrors provider.ts)
    result.parsed = sanitizeOutput(result.parsed);

    // Schema validation
    const schemaErrors = validateOutput(result.parsed);
    if (schemaErrors.length > 0) {
      console.log(`\n❌ SCHEMA ERRORS:`);
      schemaErrors.forEach((e) => console.log(`   - ${e}`));
      results.push({ name: testCase.name, status: "SCHEMA_FAIL", errors: schemaErrors });
      continue;
    }

    // Quality evaluation
    const qualityIssues = evaluateQuality(result.parsed, testCase.name);

    console.log(`\n✅ Schema valid | ${result.elapsed}s`);
    console.log(`\nGAPS:`);
    result.parsed.gaps.forEach((g) => console.log(`  [${g.severity}] ${g.title} — ${g.description}`));
    console.log(`\nQUICK WINS:`);
    result.parsed.quickWins.forEach((w) => console.log(`  [${w.effort}] ${w.title} → ${w.estimatedImpact}`));
    console.log(`\nIMPACTS:`);
    result.parsed.impacts.forEach((i) => console.log(`  ${i.area}: ${i.currentState} → ${i.potentialState} | ${i.metric}`));
    console.log(`\nSYSTEM: ${result.parsed.systemRecommendation.title}`);
    console.log(`  ${result.parsed.systemRecommendation.description}`);
    console.log(`  Components: ${result.parsed.systemRecommendation.components.join(", ")}`);
    console.log(`  Timeline: ${result.parsed.systemRecommendation.estimatedTimeline}`);

    if (qualityIssues.length > 0) {
      console.log(`\n⚠️  QUALITY ISSUES:`);
      qualityIssues.forEach((i) => console.log(`   - ${i}`));
    } else {
      console.log(`\n✅ Quality checks passed`);
    }

    results.push({
      name: testCase.name,
      status: qualityIssues.length > 0 ? "WARN" : "PASS",
      qualityIssues,
      output: result.parsed,
      elapsed: result.elapsed,
    });
  }

  // Summary
  console.log(`\n\n${"=".repeat(80)}`);
  console.log("SUMMARY");
  console.log(`${"=".repeat(80)}`);
  results.forEach((r) => {
    const icon = r.status === "PASS" ? "✅" : r.status === "WARN" ? "⚠️ " : "❌";
    const extra = r.qualityIssues?.length ? ` (${r.qualityIssues.length} issues)` : "";
    console.log(`  ${icon} ${r.name} — ${r.status}${extra} ${r.elapsed ? `[${r.elapsed}s]` : ""}`);
  });

  // Write raw outputs for later use
  const outputPath = "scripts/test-outputs.json";
  const { writeFileSync } = await import("fs");
  writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\nRaw outputs saved to ${outputPath}`);
}

main().catch(console.error);
