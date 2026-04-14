import type { AuditInput, AuditOutput } from "./types";

export interface PresetExample {
  label: string;
  why: string;
  input: AuditInput;
  output: AuditOutput;
}

const agencyOutput: AuditOutput = {
  gaps: [
    {
      title: "No lead scoring or routing",
      description:
        "Every inbound lead gets the same treatment regardless of deal size — your closers waste time on $2K projects while $50K opportunities sit in a shared inbox.",
      severity: "high",
      category: "Sales",
    },
    {
      title: "Manual project scoping",
      description:
        "Proposals take 3-5 days because each one is built from scratch — no templates, no reuse, no automated pricing based on project type.",
      severity: "high",
      category: "Operations",
    },
    {
      title: "Invisible client health signals",
      description:
        "No system tracks response times, revision counts, or payment delays — churn risks surface only when the client sends a cancellation email.",
      severity: "medium",
      category: "Retention",
    },
  ],
  quickWins: [
    {
      title: "Auto-route leads by deal size",
      description:
        "Add a budget field to your intake form and auto-assign leads above $10K to senior strategists, below to junior reps.",
      estimatedImpact: "40% faster response on high-value leads",
      effort: "low",
    },
    {
      title: "Build 3 proposal templates",
      description:
        "Create reusable templates for your top 3 project types with pre-filled scope, pricing tiers, and timelines.",
      estimatedImpact: "Cut proposal time from 5 days to 1 day",
      effort: "low",
    },
    {
      title: "Set up automated check-ins",
      description:
        "Trigger a satisfaction pulse email at project milestones (kickoff, midpoint, delivery) to catch issues early.",
      estimatedImpact: "25% fewer surprise cancellations",
      effort: "medium",
    },
  ],
  impacts: [
    {
      area: "Revenue",
      currentState: "3-5 day proposal turnaround",
      potentialState: "Same-day proposals on 80% of projects",
      metric: "Projected 30% increase in close rate",
    },
    {
      area: "Utilization",
      currentState: "15 hrs/week on admin and scoping",
      potentialState: "3 hrs/week with templates + automation",
      metric: "12 billable hours recovered per week",
    },
    {
      area: "Retention",
      currentState: "18% annual client churn (unmonitored)",
      potentialState: "Early warning system on at-risk accounts",
      metric: "Target reduction to 10% churn",
    },
  ],
  systemRecommendation: {
    title: "Agency Command Center",
    description:
      "A unified intake-to-delivery system that scores leads, generates proposals, and monitors client health — replacing your spreadsheet-and-email workflow with a single source of truth.",
    components: [
      "AI Lead Scorer & Router",
      "Proposal Generator with Pricing Engine",
      "Client Health Dashboard",
      "Automated Milestone Check-ins",
    ],
    estimatedTimeline: "4-5 weeks",
    priority: "high",
  },
  generatedAt: new Date().toISOString(),
};

const ecommerceOutput: AuditOutput = {
  gaps: [
    {
      title: "No post-purchase follow-up",
      description:
        "Customers buy once and never hear from you again — 68% of your revenue comes from first-time buyers with no retention mechanism.",
      severity: "high",
      category: "Retention",
    },
    {
      title: "Manual inventory decisions",
      description:
        "Restock decisions are made by gut feel and spreadsheet — last quarter you had $12K in dead stock and 3 stockouts on your best sellers.",
      severity: "high",
      category: "Operations",
    },
    {
      title: "Support eating into margins",
      description:
        "Your 2-person support team spends 60% of their time answering \"where is my order\" — a question your shipping API already knows the answer to.",
      severity: "medium",
      category: "Support",
    },
  ],
  quickWins: [
    {
      title: "Launch a post-purchase email flow",
      description:
        "Set up a 3-email sequence: order confirmation with cross-sell, delivery follow-up with review request, 30-day reorder nudge.",
      estimatedImpact: "15-20% increase in repeat purchase rate",
      effort: "low",
    },
    {
      title: "Add self-serve order tracking",
      description:
        "Embed a tracking page that pulls from your shipping API — redirect support tickets there automatically.",
      estimatedImpact: "50% reduction in WISMO tickets",
      effort: "low",
    },
    {
      title: "Set restock alerts on top 20 SKUs",
      description:
        "Configure automated alerts when your 20 best-selling products hit 2-week supply threshold.",
      estimatedImpact: "Eliminate stockouts on core products",
      effort: "low",
    },
  ],
  impacts: [
    {
      area: "Customer Lifetime Value",
      currentState: "1.2 orders per customer average",
      potentialState: "1.8+ orders with retention flows",
      metric: "Projected 50% increase in LTV",
    },
    {
      area: "Support Cost",
      currentState: "$8K/month on 2 FTEs, 60% WISMO",
      potentialState: "Self-serve handles 80% of WISMO",
      metric: "Save $4K/month in support labor",
    },
    {
      area: "Inventory Efficiency",
      currentState: "$12K dead stock last quarter",
      potentialState: "Data-driven restocking on top SKUs",
      metric: "Reduce dead stock by 70%",
    },
  ],
  systemRecommendation: {
    title: "E-commerce Growth Engine",
    description:
      "An integrated retention and operations layer that sits on top of your store — automating post-purchase communication, surfacing restock signals, and deflecting support tickets before they reach a human.",
    components: [
      "Post-Purchase Email Automation",
      "Self-Serve Order Tracking Portal",
      "Inventory Alert & Restock System",
      "Customer Segmentation Engine",
    ],
    estimatedTimeline: "3-4 weeks",
    priority: "high",
  },
  generatedAt: new Date().toISOString(),
};

const localServiceOutput: AuditOutput = {
  gaps: [
    {
      title: "Leads lost after hours",
      description:
        "40% of inquiries come in after 6pm — they go to voicemail and 70% never call back. Your competitors respond in minutes via text.",
      severity: "high",
      category: "Sales",
    },
    {
      title: "No job costing visibility",
      description:
        "You price jobs by experience, not data — no system tracks actual time, materials, or margin per job type. Some jobs lose money and you don't know which.",
      severity: "high",
      category: "Profitability",
    },
    {
      title: "Zero online reviews strategy",
      description:
        "You have 23 Google reviews vs. competitors averaging 150+ — satisfied customers leave without being asked, and unhappy ones post without you knowing.",
      severity: "medium",
      category: "Marketing",
    },
  ],
  quickWins: [
    {
      title: "Set up auto-text for missed calls",
      description:
        "Configure an instant SMS reply when calls go to voicemail: 'Thanks for calling — we'll get back to you within 15 minutes.'",
      estimatedImpact: "Recapture 30% of after-hours leads",
      effort: "low",
    },
    {
      title: "Send review requests after every job",
      description:
        "Text customers a Google review link within 2 hours of job completion while satisfaction is highest.",
      estimatedImpact: "5-10 new reviews per month",
      effort: "low",
    },
    {
      title: "Track time and materials per job",
      description:
        "Start logging actual hours and material costs for each job in a simple form — even a shared spreadsheet beats nothing.",
      estimatedImpact: "Identify money-losing job types within 30 days",
      effort: "medium",
    },
  ],
  impacts: [
    {
      area: "Lead Capture",
      currentState: "Losing ~40% of after-hours inquiries",
      potentialState: "Instant response 24/7 via auto-text",
      metric: "Projected 8-12 additional jobs per month",
    },
    {
      area: "Online Reputation",
      currentState: "23 Google reviews, 4.2 stars",
      potentialState: "100+ reviews within 6 months",
      metric: "Estimated 25% more inbound from search",
    },
    {
      area: "Profit Margins",
      currentState: "Unknown margin per job type",
      potentialState: "Per-job-type P&L visibility",
      metric: "Identify and fix 15-20% margin leaks",
    },
  ],
  systemRecommendation: {
    title: "Service Business Command Center",
    description:
      "A mobile-first system that catches every lead, tracks every dollar, and builds your reputation on autopilot — designed for a team that runs the business from their truck, not a desk.",
    components: [
      "Auto-Reply & Lead Capture Bot",
      "Job Costing & Margin Tracker",
      "Automated Review Request System",
      "Simple Booking & Scheduling Page",
    ],
    estimatedTimeline: "3-4 weeks",
    priority: "high",
  },
  generatedAt: new Date().toISOString(),
};

export const presets: PresetExample[] = [
  {
    label: "Digital Agency",
    why: "Shows proposal automation + client retention — relatable for any service business buyer",
    input: {
      businessDescription:
        "We're a 12-person digital marketing agency serving mid-market B2B clients. We handle SEO, paid media, and web development. Most leads come through referrals and our website. Proposals take 3-5 days to turn around. We use a mix of spreadsheets, Slack, and Asana to manage projects. Client communication happens mostly over email with no standardized check-in process.",
      businessType: "B2B Agency",
    },
    output: agencyOutput,
  },
  {
    label: "E-commerce Brand",
    why: "Shows repeat purchase + support deflection — every DTC founder immediately gets it",
    input: {
      businessDescription:
        "We sell premium home goods direct-to-consumer through Shopify. About $80K/month in revenue with 2,000 orders. Most customers buy once — repeat purchase rate is low. We spend $3K/month on Facebook and Instagram ads. Our 2-person support team handles ~150 tickets/week, mostly order tracking questions. Inventory management is manual via spreadsheets.",
      businessType: "D2C E-commerce",
    },
    output: ecommerceOutput,
  },
  {
    label: "Home Services",
    why: "Shows missed call capture + review automation — visceral pain point for any local business",
    input: {
      businessDescription:
        "We're a residential HVAC and plumbing company with 8 technicians. We do about 200 jobs/month across installs, repairs, and maintenance. Most leads come from Google, Yelp, and word of mouth. We miss a lot of calls after business hours. Pricing is done by the owner based on experience. We have 23 Google reviews. Scheduling is managed through a shared calendar.",
      businessType: "Local Home Services",
    },
    output: localServiceOutput,
  },
];

/** Default mock output used when no preset is selected */
export const mockAuditOutput: AuditOutput = agencyOutput;
