export type UserRole = 'student' | 'admin';

export type ComplaintCategory =
  | 'Wi-Fi'
  | 'Water'
  | 'Electricity'
  | 'Cleanliness'
  | 'Maintenance';

export type ComplaintPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export type ComplaintStatus =
  | 'Submitted'
  | 'Acknowledged'
  | 'In Progress'
  | 'Resolved'
  | 'Escalated';

export type DepartmentId =
  | 'network-it'
  | 'plumbing-water'
  | 'electrical-hvac'
  | 'custodial-sanitation'
  | 'civil-maintenance';

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export type AppPage =
  | 'landing'
  | 'login'
  | 'student-dashboard'
  | 'report-issue'
  | 'my-complaints'
  | 'admin-dashboard'
  | 'complaint-management'
  | 'predictiq'
  | 'departments'
  | 'profile';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentOrProgram: string;
  primaryBuilding: string;
  studentOrStaffId: string;
  avatarUrl: string;
  notificationsEnabled: boolean;
  digestFrequency: 'realtime' | 'daily' | 'weekly';
}

export interface Department {
  id: DepartmentId;
  name: string;
  leadName: string;
  contactEmail: string;
  slaTargetHours: number;
  categories: ComplaintCategory[];
}

export interface ComplaintNote {
  id: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  createdAt: string;
  statusSnapshot: ComplaintStatus;
}

export interface Complaint {
  id: string;
  ticketCode: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  building: string;
  location: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  studentId: string;
  studentName: string;
  assignedDepartmentId: DepartmentId | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  notes: ComplaintNote[];
}

export interface CreateComplaintInput {
  title: string;
  description: string;
  category: ComplaintCategory;
  building: string;
  location: string;
  priority: ComplaintPriority;
  imageUrl: string | null;
  studentId: string;
  studentName: string;
}

export interface UpdateComplaintInput {
  status?: ComplaintStatus;
  assignedDepartmentId?: DepartmentId | null;
  priority?: ComplaintPriority;
  noteMessage?: string;
  actorName: string;
  actorRole: UserRole;
}

export interface ComplaintFilterQuery {
  search?: string;
  category?: ComplaintCategory | 'All';
  status?: ComplaintStatus | 'All';
  priority?: ComplaintPriority | 'All';
  building?: string | 'All';
  departmentId?: DepartmentId | 'All' | 'Unassigned';
  studentId?: string;
}

export interface FactorContribution {
  key: 'frequency' | 'recurrence' | 'deterioration' | 'unresolvedRatio';
  label: string;
  weightPercent: number;
  rawScore: number;
  weightedContribution: number;
  detail: string;
}

export interface PredictIQRiskAssessment {
  zoneId: string;
  building: string;
  category: ComplaintCategory;
  riskScore: number;
  riskLevel: RiskLevel;
  totalComplaints: number;
  recentComplaints21d: number;
  unresolvedCount: number;
  avgResolutionHoursRecent: number | null;
  avgResolutionHoursBaseline: number | null;
  factors: FactorContribution[];
  explanationSummary: string;
  recommendedInspection: string;
  inspectionHorizonDays: number;
  isIllustrativeDemo: true;
}

export interface WeeklyTrendPoint {
  weekLabel: string;
  weekStartIso: string;
  submitted: number;
  resolved: number;
  unresolvedCarryover: number;
  avgResolutionHours: number;
}

export interface CampusHealthMetrics {
  totalComplaints: number;
  openIssues: number;
  inProgressIssues: number;
  escalatedIssues: number;
  resolvedIssues: number;
  avgResolutionHours: number;
  slaCompliancePercent: number;
  campusHealthScore: number;
  healthStatusLabel: 'Optimal' | 'Stable' | 'Watch' | 'Strained';
  isIllustrativeDemo: true;
}

export interface DepartmentPerformanceMetric {
  department: Department;
  totalAssigned: number;
  openCount: number;
  resolvedCount: number;
  escalatedCount: number;
  avgResolutionHours: number;
  slaAdherencePercent: number;
  recentTrend: 'Improving' | 'Steady' | 'Slowing';
}

export interface ServiceReadinessStatus {
  providerMode: 'local-demo' | 'aws-amplify';
  awsConfigured: boolean;
  environmentLabel: string;
  services: {
    auth: { provider: string; targetAwsService: string; configured: boolean; statusText: string };
    database: { provider: string; targetAwsService: string; configured: boolean; statusText: string };
    storage: { provider: string; targetAwsService: string; configured: boolean; statusText: string };
    analytics: { provider: string; targetAwsService: string; configured: boolean; statusText: string };
  };
}
