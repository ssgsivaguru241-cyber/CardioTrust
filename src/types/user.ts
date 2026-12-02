export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: string;
  organization: string;
  department: string;
  avatarInitials: string;
  isDemoAccount: boolean;
}

export interface NotificationPreferences {
  highRiskAlerts: boolean;
  dataQualityWarnings: boolean;
  reportExportConfirmations: boolean;
  researchDigestUpdates: boolean;
}

export interface PrivacySettings {
  localDemoPersistence: boolean;
  anonymizePatientRefs: boolean;
  retentionDays: number;
}

export interface AuthCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  organization: string;
  password: string;
  confirmPassword: string;
}
