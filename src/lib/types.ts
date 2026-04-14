export interface AuditInput {
  businessDescription: string;
  websiteUrl?: string;
  businessType?: string;
}

export interface GapItem {
  title: string;
  description: string;
  severity: "high" | "medium" | "low";
  category: string;
}

export interface QuickWinItem {
  title: string;
  description: string;
  estimatedImpact: string;
  effort: "low" | "medium" | "high";
}

export interface ImpactItem {
  area: string;
  currentState: string;
  potentialState: string;
  metric: string;
}

export interface SystemRecommendation {
  title: string;
  description: string;
  components: string[];
  estimatedTimeline: string;
  priority: "high" | "medium" | "low";
}

export interface AuditOutput {
  gaps: GapItem[];
  quickWins: QuickWinItem[];
  impacts: ImpactItem[];
  systemRecommendation: SystemRecommendation;
  generatedAt: string;
}

export interface AuditResult {
  success: true;
  data: AuditOutput;
}

export interface AuditError {
  success: false;
  error: string;
}

export type AuditResponse = AuditResult | AuditError;
