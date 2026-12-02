import type {
  NotificationPreferences,
  PrivacySettings,
  UserProfile,
} from '@/types/user';

export const DEFAULT_DEMO_USER: UserProfile = {
  id: 'demo-clinician-01',
  fullName: 'Dr. Elena Vance',
  email: 'elena.vance@cardiotrust-demo.org',
  role: 'Clinical Research Lead (Demo)',
  organization: 'CardioTrust Research Lab',
  department: 'Preventive Cardiology & Medical AI',
  avatarInitials: 'EV',
  isDemoAccount: true,
};

export const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  highRiskAlerts: true,
  dataQualityWarnings: true,
  reportExportConfirmations: true,
  researchDigestUpdates: false,
};

export const DEFAULT_PRIVACY: PrivacySettings = {
  localDemoPersistence: true,
  anonymizePatientRefs: true,
  retentionDays: 30,
};
