import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AuditOutput } from "@/lib/types";

interface AuditResultsProps {
  data: AuditOutput;
}

const severityColors = {
  high: "destructive",
  medium: "default",
  low: "secondary",
} as const;

const effortLabels = {
  low: "Quick",
  medium: "Moderate",
  high: "Involved",
} as const;

const effortColors = {
  low: "secondary",
  medium: "default",
  high: "destructive",
} as const;

function SectionHeader({
  number,
  title,
  subtitle,
}: {
  number: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-5">
      <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {number}
      </p>
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

export function AuditResults({ data }: AuditResultsProps) {
  return (
    <div className="space-y-12">
      {/* Summary bar */}
      <div className="rounded-lg border bg-muted/30 px-6 py-5 text-center">
        <p className="text-sm font-medium text-muted-foreground">
          Your audit is ready
        </p>
        <p className="mt-1 text-lg font-semibold">
          {data.gaps.length} gaps · {data.quickWins.length} quick wins ·{" "}
          {data.impacts.length} impact areas
        </p>
      </div>

      {/* 01 — Gaps */}
      <section>
        <SectionHeader
          number="01"
          title="Biggest Gaps"
          subtitle="What's broken or missing — concrete problems costing you money"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.gaps.map((gap, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-snug">
                    {gap.title}
                  </CardTitle>
                  <Badge
                    variant={severityColors[gap.severity]}
                    className="shrink-0 text-[11px]"
                  >
                    {gap.severity}
                  </Badge>
                </div>
                <CardDescription className="text-xs">
                  {gap.category}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {gap.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 02 — Quick Wins */}
      <section>
        <SectionHeader
          number="02"
          title="Quick Wins"
          subtitle="What you can do this week — immediate, low-barrier actions"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.quickWins.map((win, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base leading-snug">
                    {win.title}
                  </CardTitle>
                  <Badge
                    variant={effortColors[win.effort]}
                    className="shrink-0 text-[11px]"
                  >
                    {effortLabels[win.effort]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {win.description}
                </p>
                <p className="text-sm font-semibold">{win.estimatedImpact}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 03 — Impact */}
      <section>
        <SectionHeader
          number="03"
          title="Projected Impact"
          subtitle="What changes if you act — before and after, with numbers"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.impacts.map((impact, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{impact.area}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
                  <span className="font-medium text-muted-foreground">Now</span>
                  <span>{impact.currentState}</span>
                  <span className="font-medium text-muted-foreground">
                    After
                  </span>
                  <span>{impact.potentialState}</span>
                </div>
                <div className="rounded-md bg-primary/10 px-3 py-2">
                  <p className="text-sm font-semibold text-primary">
                    {impact.metric}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* 04 — System Recommendation */}
      <section>
        <SectionHeader
          number="04"
          title="Suggested System"
          subtitle="What to build — the system that closes the gaps above"
        />
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-xl">
                  {data.systemRecommendation.title}
                </CardTitle>
                <CardDescription className="mt-2 max-w-2xl leading-relaxed">
                  {data.systemRecommendation.description}
                </CardDescription>
              </div>
              <Badge
                variant={severityColors[data.systemRecommendation.priority]}
                className="shrink-0 text-[11px]"
              >
                {data.systemRecommendation.priority} priority
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Core Components
                </p>
                <ul className="space-y-2">
                  {data.systemRecommendation.components.map((component, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2.5 text-sm"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {component}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Timeline
                </p>
                <p className="text-sm font-medium">
                  {data.systemRecommendation.estimatedTimeline}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* CTA — Next Step */}
      <section className="rounded-lg border-2 border-primary/20 bg-primary/5 px-6 py-10 text-center">
        <h3 className="text-xl font-bold tracking-tight">
          Want this built for your business?
        </h3>
        <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground">
          We build the systems described above — custom internal tools,
          automation workflows, and AI-powered dashboards tailored to your
          operations.
        </p>
        <div className="mt-6">
          <a
            href="mailto:hello@guava-ai.com?subject=AI%20Audit%20Follow-Up&body=I%20just%20ran%20an%20audit%20and%20I%27d%20like%20to%20discuss%20building%20a%20custom%20system."
            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/80"
          >
            Let&apos;s Talk
          </a>
        </div>
      </section>
    </div>
  );
}
