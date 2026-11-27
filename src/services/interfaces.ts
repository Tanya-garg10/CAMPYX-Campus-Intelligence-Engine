import type {
  CampusHealthMetrics,
  Complaint,
  ComplaintFilterQuery,
  CreateComplaintInput,
  Department,
  DepartmentPerformanceMetric,
  PredictIQRiskAssessment,
  ServiceReadinessStatus,
  UpdateComplaintInput,
  UserProfile,
  UserRole,
  WeeklyTrendPoint,
} from '@/src/types/campyx';

/**
 * Auth service contract — currently backed by LocalDemoAuthService,
 * designed for 1:1 replacement with AWS Amplify Auth / Amazon Cognito.
 */
export interface IAuthService {
  getCurrentUser(): Promise<UserProfile | null>;
  signInDemoRole(role: UserRole, customOverrides?: Partial<Pick<UserProfile, 'name' | 'email' | 'primaryBuilding'>>): Promise<UserProfile>;
  updateProfile(updates: Partial<Pick<UserProfile, 'name' | 'primaryBuilding' | 'departmentOrProgram' | 'notificationsEnabled' | 'digestFrequency'>>): Promise<UserProfile>;
  signOut(): Promise<void>;
}

/**
 * Complaint persistence contract — currently backed by LocalStorageComplaintService,
 * designed for replacement with AWS AppSync / API Gateway + Amazon DynamoDB.
 */
export interface IComplaintService {
  listComplaints(filter?: ComplaintFilterQuery): Promise<Complaint[]>;
  getComplaintById(id: string): Promise<Complaint | null>;
  createComplaint(input: CreateComplaintInput): Promise<Complaint>;
  updateComplaint(id: string, input: UpdateComplaintInput): Promise<Complaint>;
  listDepartments(): Promise<Department[]>;
  resetDemoDataset(): Promise<void>;
  exportSnapshotJson(): Promise<string>;
}

/**
 * Explainable analytics contract — executes locally in TypeScript using deterministic
 * weighted risk scoring; replaceable with Amazon Lambda / SageMaker / QuickSight pipelines.
 */
export interface IAnalyticsService {
  computeCampusHealth(complaints: Complaint[], departments: Department[]): CampusHealthMetrics;
  computePredictIQRiskAssessments(complaints: Complaint[], referenceDate?: Date): PredictIQRiskAssessment[];
  computeWeeklyTrends(complaints: Complaint[], referenceDate?: Date): WeeklyTrendPoint[];
  computeDepartmentPerformance(complaints: Complaint[], departments: Department[]): DepartmentPerformanceMetric[];
}

/**
 * Evidence attachment storage contract — currently validates and stores client DataURLs;
 * replaceable with Amazon S3 pre-signed URL uploads via Amplify Storage.
 */
export interface IStorageService {
  uploadComplaintAttachment(file: File): Promise<{ url: string; fileName: string; sizeBytes: number }>;
  validateImageFile(file: File): { valid: boolean; error?: string };
}

export interface ICampyxServices {
  auth: IAuthService;
  complaints: IComplaintService;
  analytics: IAnalyticsService;
  storage: IStorageService;
  getReadinessStatus(): ServiceReadinessStatus;
}
