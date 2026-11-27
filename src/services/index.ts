import { PredictIQEngine } from '@/src/services/analytics/predictIQEngine';
import { getAwsReadinessStatus } from '@/src/services/aws/awsReadinessConfig';
import type { ICampyxServices } from '@/src/services/interfaces';
import { LocalDemoAuthService } from '@/src/services/local/localAuthService';
import { LocalStorageComplaintService } from '@/src/services/local/localComplaintService';
import { LocalDataUrlStorageService } from '@/src/services/local/localStorageService';

export const campyxServices: ICampyxServices = {
  auth: new LocalDemoAuthService(),
  complaints: new LocalStorageComplaintService(),
  analytics: new PredictIQEngine(),
  storage: new LocalDataUrlStorageService(),
  getReadinessStatus: getAwsReadinessStatus,
};
