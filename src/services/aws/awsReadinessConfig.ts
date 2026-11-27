import type { ServiceReadinessStatus } from '@/src/types/campyx';

/**
 * Honest AWS integration status registry.
 * Reads client-safe Vite environment flags if Amplify/AWS endpoints are explicitly wired.
 * Never fakes a connected status when running on local demo persistence.
 */
export function getAwsReadinessStatus(): ServiceReadinessStatus {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const cognitoConfigured = Boolean(env.VITE_AWS_COGNITO_USER_POOL_ID);
  const apiConfigured = Boolean(env.VITE_AWS_APPSYNC_ENDPOINT || env.VITE_AWS_API_GATEWAY_URL);
  const s3Configured = Boolean(env.VITE_AWS_S3_BUCKET);
  const allAwsConfigured = cognitoConfigured && apiConfigured && s3Configured;

  return {
    providerMode: allAwsConfigured ? 'aws-amplify' : 'local-demo',
    awsConfigured: allAwsConfigured,
    environmentLabel: allAwsConfigured ? 'AWS Amplify Gen 2 Environment' : 'Local Demo Persistence (localStorage)',
    services: {
      auth: {
        provider: cognitoConfigured ? 'CognitoUserPoolProvider' : 'LocalDemoAuthService',
        targetAwsService: 'Amazon Cognito + Amplify Auth',
        configured: cognitoConfigured,
        statusText: cognitoConfigured ? 'Configured via Env' : 'Not Configured · Demo Role Auth Active',
      },
      database: {
        provider: apiConfigured ? 'DynamoDbComplaintProvider' : 'LocalStorageComplaintService',
        targetAwsService: 'Amazon DynamoDB + AppSync / API Gateway',
        configured: apiConfigured,
        statusText: apiConfigured ? 'Configured via Env' : 'Not Configured · Local Seed Storage Active',
      },
      storage: {
        provider: s3Configured ? 'S3PresignedStorageProvider' : 'LocalDataUrlStorageService',
        targetAwsService: 'Amazon S3 + Amplify Storage',
        configured: s3Configured,
        statusText: s3Configured ? 'Configured via Env' : 'Not Configured · Browser Preview Storage Active',
      },
      analytics: {
        provider: 'PredictIQTypeScriptEngine',
        targetAwsService: 'AWS Lambda Scheduled Scoring + DynamoDB Streams',
        configured: true,
        statusText: 'Active Local Engine · Illustrative Demo Mode',
      },
    },
  };
}
