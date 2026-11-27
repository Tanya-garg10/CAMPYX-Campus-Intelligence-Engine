import type { IAnalyticsService } from '@/src/services/interfaces';
import type {
  CampusHealthMetrics,
  Complaint,
  ComplaintCategory,
  Department,
  DepartmentPerformanceMetric,
  FactorContribution,
  PredictIQRiskAssessment,
  RiskLevel,
  WeeklyTrendPoint,
} from '@/src/types/campyx';

const MS_PER_HOUR = 60 * 60 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;

const DEFAULT_REFERENCE_DATE = new Date('2026-11-27T12:00:00.000Z');

function getResolutionHours(c: Complaint): number | null {
  if (!c.resolvedAt) return null;
  const diff = new Date(c.resolvedAt).getTime() - new Date(c.createdAt).getTime();
  return Math.max(0.5, diff / MS_PER_HOUR);
}

function getEffectiveAgeOrResolutionHours(c: Complaint, refMs: number): number {
  if (c.resolvedAt) {
    return Math.max(0.5, (new Date(c.resolvedAt).getTime() - new Date(c.createdAt).getTime()) / MS_PER_HOUR);
  }
  const openHours = (refMs - new Date(c.createdAt).getTime()) / MS_PER_HOUR;
  return Math.max(1, Math.min(96, openHours));
}

function getIsoWeekBucket(isoString: string): string {
  const d = new Date(isoString);
  const startOfYear = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const dayOfYear = Math.floor((d.getTime() - startOfYear.getTime()) / MS_PER_DAY);
  const weekNum = Math.floor(dayOfYear / 7);
  return `${d.getUTCFullYear()}-W${weekNum}`;
}

function classifyRiskLevel(score: number): RiskLevel {
  if (score >= 75) return 'Critical';
  if (score >= 50) return 'High';
  if (score >= 25) return 'Moderate';
  return 'Low';
}

function buildInspectionRecommendation(
  building: string,
  category: ComplaintCategory,
  riskLevel: RiskLevel
): { recommendation: string; horizonDays: number } {
  const horizonDays =
    riskLevel === 'Critical' ? 1 : riskLevel === 'High' ? 3 : riskLevel === 'Moderate' ? 7 : 21;

  const map: Record<ComplaintCategory, string> = {
    Water: `Inspect main pressure regulators, float valves, and sediment traps serving ${building}; test peak-hour line pressure across upper floors.`,
    'Wi-Fi': `Audit ceiling PoE switch uplinks, DHCP lease pools, and 5GHz channel overlap across ${building} access points during peak study hours.`,
    Electricity: `Perform thermal imaging on distribution sub-panels, verify neutral busbar torque, and check HVAC VFD fault logs in ${building}.`,
    Cleanliness: `Rebalance mid-day custodial sweep schedules, verify floor drain P-trap clearance, and restock high-traffic dispensers in ${building}.`,
    Maintenance: `Conduct structural & hardware walkthrough of ${building} focusing on door maglocks, stairwell anchors, and moisture seepage points.`,
  };

  return { recommendation: map[category], horizonDays };
}

export class PredictIQEngine implements IAnalyticsService {
  computeCampusHealth(complaints: Complaint[], departments: Department[]): CampusHealthMetrics {
    const totalComplaints = complaints.length;
    const resolved = complaints.filter((c) => c.status === 'Resolved');
    const escalated = complaints.filter((c) => c.status === 'Escalated');
    const inProgress = complaints.filter((c) => c.status === 'In Progress');
    const open = complaints.filter((c) => c.status !== 'Resolved');

    const resolutionHoursList = resolved
      .map(getResolutionHours)
      .filter((v): v is number => v !== null);

    const avgResolutionHours =
      resolutionHoursList.length > 0
        ? Number(
            (
              resolutionHoursList.reduce((acc, v) => acc + v, 0) / resolutionHoursList.length
            ).toFixed(1)
          )
        : 0;

    // SLA check against department target (fallback 16h if unassigned)
    let slaMetCount = 0;
    for (const c of resolved) {
      const hours = getResolutionHours(c) ?? 0;
      const dept = departments.find((d) => d.id === c.assignedDepartmentId);
      const target = dept?.slaTargetHours ?? 16;
      if (hours <= target) slaMetCount += 1;
    }
    const slaCompliancePercent =
      resolved.length > 0 ? Math.round((slaMetCount / resolved.length) * 100) : 100;

    const unresolvedRatio = totalComplaints > 0 ? open.length / totalComplaints : 0;
    const escalatedRatio = totalComplaints > 0 ? escalated.length / totalComplaints : 0;

    // Transparent Campus Health Score (0-100): starts at 100, penalized by open backlog, escalations, and SLA misses
    const rawHealth =
      100 -
      unresolvedRatio * 42 -
      escalatedRatio * 28 -
      (100 - slaCompliancePercent) * 0.25;

    const campusHealthScore = Math.max(12, Math.min(99, Math.round(rawHealth)));

    const healthStatusLabel: CampusHealthMetrics['healthStatusLabel'] =
      campusHealthScore >= 85
        ? 'Optimal'
        : campusHealthScore >= 70
          ? 'Stable'
          : campusHealthScore >= 50
            ? 'Watch'
            : 'Strained';

    return {
      totalComplaints,
      openIssues: open.length,
      inProgressIssues: inProgress.length,
      escalatedIssues: escalated.length,
      resolvedIssues: resolved.length,
      avgResolutionHours,
      slaCompliancePercent,
      campusHealthScore,
      healthStatusLabel,
      isIllustrativeDemo: true,
    };
  }

  computePredictIQRiskAssessments(
    complaints: Complaint[],
    referenceDate: Date = DEFAULT_REFERENCE_DATE
  ): PredictIQRiskAssessment[] {
    if (complaints.length === 0) return [];

    // Ensure reference date is at least as recent as the latest complaint creation or resolution event
    const latestEventMs = Math.max(
      ...complaints.map((c) =>
        Math.max(
          new Date(c.createdAt).getTime(),
          c.resolvedAt ? new Date(c.resolvedAt).getTime() : 0
        )
      )
    );
    const refMs = Math.max(referenceDate.getTime(), latestEventMs);
    const recentCutoffMs = refMs - 21 * MS_PER_DAY;

    // Group by (building, category) zone
    const zoneMap = new Map<string, { building: string; category: ComplaintCategory; items: Complaint[] }>();
    for (const c of complaints) {
      const key = `${c.building}::${c.category}`;
      const entry = zoneMap.get(key);
      if (entry) {
        entry.items.push(c);
      } else {
        zoneMap.set(key, { building: c.building, category: c.category, items: [c] });
      }
    }

    // Campus-wide baseline resolution average for fallback comparisons
    const allResolvedHours = complaints
      .map(getResolutionHours)
      .filter((h): h is number => h !== null);
    const campusBaselineHours =
      allResolvedHours.length > 0
        ? allResolvedHours.reduce((a, b) => a + b, 0) / allResolvedHours.length
        : 12;

    // Compute weighted complaint volume per zone for normalisation
    const zoneVolumes = Array.from(zoneMap.values()).map((z) => {
      const recentCount = z.items.filter((c) => new Date(c.createdAt).getTime() >= recentCutoffMs).length;
      const olderCount = z.items.length - recentCount;
      return recentCount + olderCount * 0.45;
    });
    const maxWeightedVolume = Math.max(...zoneVolumes, 3.5);

    const assessments: PredictIQRiskAssessment[] = [];

    for (const [zoneId, zone] of zoneMap.entries()) {
      const sorted = [...zone.items].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
      const recentItems = sorted.filter((c) => new Date(c.createdAt).getTime() >= recentCutoffMs);
      const olderItems = sorted.filter((c) => new Date(c.createdAt).getTime() < recentCutoffMs);

      // 1. Normalised Complaint Frequency (Weight 30%)
      const weightedVol = recentItems.length + olderItems.length * 0.45;
      const freqRaw = Math.min(100, Math.round((weightedVol / maxWeightedVolume) * 100));

      // 2. Location Recurrence (Weight 25%) — multi-week spread + <=7-day repeat clustering
      const distinctWeeks = new Set(sorted.map((c) => getIsoWeekBucket(c.createdAt))).size;
      let burstPairs = 0;
      for (let i = 1; i < sorted.length; i += 1) {
        const gapDays =
          (new Date(sorted[i].createdAt).getTime() - new Date(sorted[i - 1].createdAt).getTime()) /
          MS_PER_DAY;
        if (gapDays <= 7) burstPairs += 1;
      }
      const recurrenceRaw = Math.min(
        100,
        Math.round(((distinctWeeks - 1) / 3) * 65 + Math.min(35, burstPairs * 18))
      );

      // 3. Resolution-Time Deterioration (Weight 25%)
      const olderResolved = olderItems
        .map(getResolutionHours)
        .filter((h): h is number => h !== null);
      const baselineAvg =
        olderResolved.length > 0
          ? olderResolved.reduce((a, b) => a + b, 0) / olderResolved.length
          : campusBaselineHours;

      const recentDurations = recentItems.map((c) => getEffectiveAgeOrResolutionHours(c, refMs));
      const recentAvg =
        recentDurations.length > 0
          ? recentDurations.reduce((a, b) => a + b, 0) / recentDurations.length
          : null;

      let deteriorationRaw = 0;
      if (recentAvg !== null && recentAvg > baselineAvg) {
        const pctIncrease = (recentAvg - baselineAvg) / Math.max(baselineAvg, 8);
        deteriorationRaw = Math.min(100, Math.round(pctIncrease * 75));
      }

      // 4. Unresolved Complaint Ratio (Weight 20%)
      const unresolved = sorted.filter((c) => c.status !== 'Resolved');
      const unresolvedRatio = unresolved.length / sorted.length;
      const highPriorityOpenCount = unresolved.filter(
        (c) => c.priority === 'High' || c.priority === 'Critical'
      ).length;
      const escalatedOpenCount = unresolved.filter((c) => c.status === 'Escalated').length;
      const severityBoost =
        unresolved.length > 0
          ? (highPriorityOpenCount / unresolved.length) * 20 +
            (escalatedOpenCount / unresolved.length) * 15
          : 0;
      const unresolvedRaw = Math.min(100, Math.round(unresolvedRatio * 72 + severityBoost));

      // Weighted 0–100 Composite Score
      const factors: FactorContribution[] = [
        {
          key: 'frequency',
          label: 'Normalised Complaint Frequency',
          weightPercent: 30,
          rawScore: freqRaw,
          weightedContribution: Number((freqRaw * 0.3).toFixed(1)),
          detail: `${recentItems.length} reports in last 21 days (${sorted.length} total) normalised against peak campus zone volume.`,
        },
        {
          key: 'recurrence',
          label: 'Location & Multi-Week Recurrence',
          weightPercent: 25,
          rawScore: recurrenceRaw,
          weightedContribution: Number((recurrenceRaw * 0.25).toFixed(1)),
          detail: `Issues recurred across ${distinctWeeks} distinct week${distinctWeeks > 1 ? 's' : ''} with ${burstPairs} rapid repeat cluster${burstPairs === 1 ? '' : 's'} (<=7 days).`,
        },
        {
          key: 'deterioration',
          label: 'Resolution-Time Deterioration',
          weightPercent: 25,
          rawScore: deteriorationRaw,
          weightedContribution: Number((deteriorationRaw * 0.25).toFixed(1)),
          detail:
            recentAvg !== null
              ? `Recent turnaround/open age averages ${recentAvg.toFixed(1)}h vs. ${baselineAvg.toFixed(1)}h baseline.`
              : `No recent incidents in the last 21 days to indicate turnaround slowdown.`,
        },
        {
          key: 'unresolvedRatio',
          label: 'Unresolved & High-Severity Ratio',
          weightPercent: 20,
          rawScore: unresolvedRaw,
          weightedContribution: Number((unresolvedRaw * 0.2).toFixed(1)),
          detail: `${unresolved.length} of ${sorted.length} tickets remain unresolved (${highPriorityOpenCount} High/Critical priority).`,
        },
      ];

      const riskScore = Math.min(
        100,
        Math.max(
          2,
          Math.round(factors.reduce((sum, f) => sum + f.weightedContribution, 0))
        )
      );
      const riskLevel = classifyRiskLevel(riskScore);

      const topFactor = [...factors].sort(
        (a, b) => b.weightedContribution - a.weightedContribution
      )[0];

      const explanationSummary = `${zone.building} (${zone.category}) scores ${riskScore}/100 (${riskLevel}) primarily driven by ${topFactor.label.toLowerCase()} (+${topFactor.weightedContribution} pts) and ${unresolved.length} unresolved report${unresolved.length === 1 ? '' : 's'}.`;

      const { recommendation, horizonDays } = buildInspectionRecommendation(
        zone.building,
        zone.category,
        riskLevel
      );

      assessments.push({
        zoneId,
        building: zone.building,
        category: zone.category,
        riskScore,
        riskLevel,
        totalComplaints: sorted.length,
        recentComplaints21d: recentItems.length,
        unresolvedCount: unresolved.length,
        avgResolutionHoursRecent: recentAvg !== null ? Number(recentAvg.toFixed(1)) : null,
        avgResolutionHoursBaseline: Number(baselineAvg.toFixed(1)),
        factors,
        explanationSummary,
        recommendedInspection: recommendation,
        inspectionHorizonDays: horizonDays,
        isIllustrativeDemo: true,
      });
    }

    return assessments.sort((a, b) => b.riskScore - a.riskScore);
  }

  computeWeeklyTrends(
    complaints: Complaint[],
    referenceDate: Date = DEFAULT_REFERENCE_DATE
  ): WeeklyTrendPoint[] {
    const latestMs =
      complaints.length > 0
        ? Math.max(
            ...complaints.map((c) =>
              Math.max(
                new Date(c.createdAt).getTime(),
                c.resolvedAt ? new Date(c.resolvedAt).getTime() : 0
              )
            ),
            referenceDate.getTime()
          )
        : referenceDate.getTime();

    const weeks: WeeklyTrendPoint[] = [];
    const totalWeeks = 8;

    for (let w = totalWeeks - 1; w >= 0; w -= 1) {
      const endMs = latestMs - w * 7 * MS_PER_DAY;
      const startMs = endMs - 7 * MS_PER_DAY;

      const submittedInWeek = complaints.filter((c) => {
        const t = new Date(c.createdAt).getTime();
        return t > startMs && t <= endMs;
      });

      const resolvedInWeek = complaints.filter((c) => {
        if (!c.resolvedAt) return false;
        const t = new Date(c.resolvedAt).getTime();
        return t > startMs && t <= endMs;
      });

      const unresolvedByEnd = complaints.filter((c) => {
        const created = new Date(c.createdAt).getTime();
        if (created > endMs) return false;
        if (!c.resolvedAt) return true;
        return new Date(c.resolvedAt).getTime() > endMs;
      });

      const weekResHours = resolvedInWeek
        .map(getResolutionHours)
        .filter((h): h is number => h !== null);

      const avgResolutionHours =
        weekResHours.length > 0
          ? Number((weekResHours.reduce((a, b) => a + b, 0) / weekResHours.length).toFixed(1))
          : 0;

      const labelDate = new Date(endMs);
      const weekLabel = labelDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });

      weeks.push({
        weekLabel,
        weekStartIso: new Date(startMs).toISOString(),
        submitted: submittedInWeek.length,
        resolved: resolvedInWeek.length,
        unresolvedCarryover: unresolvedByEnd.length,
        avgResolutionHours,
      });
    }

    return weeks;
  }

  computeDepartmentPerformance(
    complaints: Complaint[],
    departments: Department[]
  ): DepartmentPerformanceMetric[] {
    return departments.map((dept) => {
      const assigned = complaints.filter((c) => c.assignedDepartmentId === dept.id);
      const resolved = assigned.filter((c) => c.status === 'Resolved');
      const open = assigned.filter((c) => c.status !== 'Resolved');
      const escalated = assigned.filter((c) => c.status === 'Escalated');

      const resHours = resolved
        .map(getResolutionHours)
        .filter((h): h is number => h !== null);

      const avgResolutionHours =
        resHours.length > 0
          ? Number((resHours.reduce((a, b) => a + b, 0) / resHours.length).toFixed(1))
          : 0;

      const slaMet = resHours.filter((h) => h <= dept.slaTargetHours).length;
      const slaAdherencePercent =
        resolved.length > 0 ? Math.round((slaMet / resolved.length) * 100) : 100;

      const recentTrend: DepartmentPerformanceMetric['recentTrend'] =
        escalated.length > 0 || (avgResolutionHours > dept.slaTargetHours * 1.25 && open.length > 1)
          ? 'Slowing'
          : slaAdherencePercent >= 80 && open.length <= 1
            ? 'Improving'
            : 'Steady';

      return {
        department: dept,
        totalAssigned: assigned.length,
        openCount: open.length,
        resolvedCount: resolved.length,
        escalatedCount: escalated.length,
        avgResolutionHours,
        slaAdherencePercent,
        recentTrend,
      };
    });
  }
}
