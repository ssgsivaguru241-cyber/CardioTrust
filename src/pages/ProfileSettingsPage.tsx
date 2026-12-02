import React, { useEffect, useState } from 'react';
import {
  Bell,
  Lock,
  RotateCcw,
  Save,
  Server,
  Shield,
  User,
} from 'lucide-react';
import { settingsService } from '@/services/settingsService';
import { assessmentService } from '@/services/assessmentService';
import { SERVICE_MODE } from '@/services/apiClient';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import type {
  NotificationPreferences,
  PrivacySettings,
  UserProfile,
} from '@/types/user';
import { validateEmail, validatePassword } from '@/utils/validators';
import { PageHeader } from '@/components/ui/PageHeader';
import { FormField } from '@/components/ui/FormField';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';

export function ProfileSettingsPage() {
  const { updateSessionUser } = useAuth();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] =
    useState<NotificationPreferences | null>(null);
  const [privacy, setPrivacy] = useState<PrivacySettings | null>(null);

  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});

  // Password change UI state (Phase 1 demo)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const resp = await settingsService.getSettings();
        setProfile(resp.data.profile);
        setNotifications(resp.data.notifications);
        setPrivacy(resp.data.privacy);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  if (loading || !profile || !notifications || !privacy) {
    return <LoadingState title="Loading settings..." />;
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!profile.fullName.trim()) errs.fullName = 'Full name is required.';
    const emailErr = validateEmail(profile.email);
    if (emailErr) errs.email = emailErr;

    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }

    setProfileErrors({});
    setSavingProfile(true);
    try {
      const initials = profile.fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || '')
        .join('');
      const updated = { ...profile, avatarInitials: initials || 'CT' };
      await settingsService.saveProfile(updated);
      setProfile(updated);
      updateSessionUser(updated);
      addToast({
        title: 'Profile updated (Demo)',
        description: 'Changes saved locally in browser storage.',
        variant: 'success',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!currentPassword) errs.currentPassword = 'Enter current password.';
    const newErr = validatePassword(newPassword);
    if (newErr) errs.newPassword = newErr;
    if (confirmNewPassword !== newPassword) {
      errs.confirmNewPassword = 'New passwords do not match.';
    }
    if (Object.keys(errs).length > 0) {
      setPasswordErrors(errs);
      return;
    }
    setPasswordErrors({});
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    addToast({
      title: 'Password check passed (Demo UI)',
      description: 'Live credential updates will activate with FastAPI Phase 2.',
      variant: 'info',
    });
  };

  const handleToggleNotification = async (
    key: keyof NotificationPreferences
  ) => {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    await settingsService.saveNotifications(next);
    addToast({
      title: 'Notification preference updated',
      variant: 'info',
    });
  };

  const handleTogglePrivacy = async (
    key: 'localDemoPersistence' | 'anonymizePatientRefs'
  ) => {
    const next = { ...privacy, [key]: !privacy[key] };
    setPrivacy(next);
    await settingsService.savePrivacy(next);
    addToast({
      title: 'Privacy setting updated',
      variant: 'info',
    });
  };

  const handleResetDemoRecords = async () => {
    await assessmentService.resetDemoAssessments();
    addToast({
      title: 'Demo dataset restored',
      description: 'Reset assessment history back to default sample cases.',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace Configuration"
        title="Profile & Settings"
        description="Manage clinician demo profile, notification preferences, privacy controls, and backend connection readiness."
      />

      <DisclaimerBanner
        variant="navy"
        title="Local Browser Persistence (Phase 1)"
        message="Profile and preference edits persist locally in browser storage for UI demonstration. No external MySQL database is connected yet."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Profile + Password */}
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <User className="h-4.5 w-4.5 text-teal-600" />
                <h2 className="text-base font-semibold text-navy-950">
                  User Profile
                </h2>
              </div>
              <Badge variant="warning">Demo Account</Badge>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  id="prof-name"
                  label="Full Name"
                  required
                  error={profileErrors.fullName}
                >
                  <input
                    id="prof-name"
                    type="text"
                    value={profile.fullName}
                    onChange={(e) =>
                      setProfile({ ...profile, fullName: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </FormField>

                <FormField
                  id="prof-email"
                  label="Email Address"
                  required
                  error={profileErrors.email}
                >
                  <input
                    id="prof-email"
                    type="email"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </FormField>

                <FormField id="prof-role" label="Clinical / Research Role">
                  <input
                    id="prof-role"
                    type="text"
                    value={profile.role}
                    onChange={(e) =>
                      setProfile({ ...profile, role: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </FormField>

                <FormField id="prof-org" label="Organization">
                  <input
                    id="prof-org"
                    type="text"
                    value={profile.organization}
                    onChange={(e) =>
                      setProfile({ ...profile, organization: e.target.value })
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </FormField>
              </div>

              <FormField id="prof-dept" label="Department / Lab">
                <input
                  id="prof-dept"
                  type="text"
                  value={profile.department}
                  onChange={(e) =>
                    setProfile({ ...profile, department: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                />
              </FormField>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  size="sm"
                  isLoading={savingProfile}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  Save Profile
                </Button>
              </div>
            </form>
          </section>

          <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <Lock className="h-4.5 w-4.5 text-teal-600" />
              <h2 className="text-base font-semibold text-navy-950">
                Account Security (Phase 2 Ready)
              </h2>
            </div>

            <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4">
              <FormField
                id="sec-current"
                label="Current Password"
                error={passwordErrors.currentPassword}
              >
                <input
                  id="sec-current"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                />
              </FormField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  id="sec-new"
                  label="New Password"
                  error={passwordErrors.newPassword}
                >
                  <input
                    id="sec-new"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </FormField>

                <FormField
                  id="sec-confirm"
                  label="Confirm New Password"
                  error={passwordErrors.confirmNewPassword}
                >
                  <input
                    id="sec-confirm"
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                  />
                </FormField>
              </div>

              <div className="flex justify-end pt-1">
                <Button type="submit" variant="outline" size="sm">
                  Validate Password Update
                </Button>
              </div>
            </form>
          </section>
        </div>

        {/* Right Column: Notifications, Privacy, API Environment */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <Bell className="h-4.5 w-4.5 text-teal-600" />
              <h2 className="text-base font-semibold text-navy-950">
                Notification Preferences
              </h2>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {[
                {
                  key: 'highRiskAlerts' as const,
                  title: 'Elevated / High-Risk Flags',
                  desc: 'Show toast alert when simulated score exceeds 55%.',
                },
                {
                  key: 'dataQualityWarnings' as const,
                  title: 'Data Quality Gate Warnings',
                  desc: 'Highlight outlier biomarkers or omitted provisional fields.',
                },
                {
                  key: 'reportExportConfirmations' as const,
                  title: 'Report Export Confirmations',
                  desc: 'Display confirmation when downloading JSON, CSV, or TXT summaries.',
                },
                {
                  key: 'researchDigestUpdates' as const,
                  title: 'HybridTabNet-QC Benchmark Notes',
                  desc: 'Receive UI notices when Phase 2 model endpoints are released.',
                },
              ].map((item) => {
                const enabled = notifications[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-navy-950">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={item.title}
                      onClick={() => void handleToggleNotification(item.key)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                        enabled ? 'bg-teal-600' : 'bg-slate-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <Shield className="h-4.5 w-4.5 text-teal-600" />
              <h2 className="text-base font-semibold text-navy-950">
                Privacy & Data Governance
              </h2>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <p>
                CardioTrust Phase 1 processes synthetic inputs solely inside your
                browser. No protected health information (PHI) should be entered
                until Phase 2 backend encryption, role-based access control, and
                MySQL audit logging are deployed.
              </p>

              <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 cursor-pointer">
                <span className="font-medium text-navy-950">
                  Anonymize Case References on Export
                </span>
                <input
                  type="checkbox"
                  checked={privacy.anonymizePatientRefs}
                  onChange={() => void handleTogglePrivacy('anonymizePatientRefs')}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600"
                />
              </label>

              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                <div>
                  <p className="font-medium text-navy-950">
                    Reset Demo Assessment Store
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Restore default synthetic cases in localStorage.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void handleResetDemoRecords()}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                >
                  Reset
                </Button>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200/80 bg-navy-950 p-5 text-white shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-teal-400" />
                <h2 className="text-sm font-semibold">
                  Backend Integration Contract
                </h2>
              </div>
              <Badge variant="teal">{SERVICE_MODE.toUpperCase()}</Badge>
            </div>
            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              Planned Phase 2 stack: Python FastAPI, PyTorch HybridTabNet-QC,
              MySQL, and SHAP/LIME explainers. Switch via{' '}
              <span className="font-mono text-teal-300">
                VITE_USE_MOCK_API=false
              </span>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
