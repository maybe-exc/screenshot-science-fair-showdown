import type { RiskLevel } from "@/lib/simulation";

const badgeClasses: Record<RiskLevel, string> = {
  Low: "border-risk-low/20 bg-risk-low/10 text-risk-low",
  Moderate: "border-risk-moderate/20 bg-risk-moderate/10 text-risk-moderate",
  High: "border-risk-high/20 bg-risk-high/10 text-risk-high",
  Critical: "border-risk-critical/20 bg-risk-critical/10 text-risk-critical",
};

const dotClasses: Record<RiskLevel, string> = {
  Low: "bg-risk-low",
  Moderate: "bg-risk-moderate",
  High: "bg-risk-high",
  Critical: "bg-risk-critical",
};

export function riskBadgeClass(risk: RiskLevel) {
  return badgeClasses[risk];
}

export function riskDotClass(risk: RiskLevel) {
  return dotClasses[risk];
}
