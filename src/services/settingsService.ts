import {
  DEFAULT_DEMO_USER,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_PRIVACY,
} from '@/data/mockUser';
import type { ApiResponse } from '@/types/api';
import type {
  NotificationPreferences,
  PrivacySettings,
  UserProfile,
} from '@/types/user';
import {
  buildMockResponse,
  requestFastApi,
  SERVICE_MODE,
  simulateNetworkDelay,
} from './apiClient';

const PROFILE_KEY = 'cardiotrust_demo_profile';
const NOTIF_KEY = 'cardiotrust_demo_notifications';
const PRIVACY_KEY = 'cardiotrust_demo_privacy';

export const settingsService = {
  async getSettings(): Promise<
    ApiResponse<{
      profile: UserProfile;
      notifications: NotificationPreferences;
      privacy: PrivacySettings;
    }>
  > {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi('/settings');
    }

    await simulateNetworkDelay(200);
    const profile = (() => {
      try {
        const raw = localStorage.getItem(PROFILE_KEY);
        return raw ? (JSON.parse(raw) as UserProfile) : DEFAULT_DEMO_USER;
      } catch {
        return DEFAULT_DEMO_USER;
      }
    })();

    const notifications = (() => {
      try {
        const raw = localStorage.getItem(NOTIF_KEY);
        return raw
          ? (JSON.parse(raw) as NotificationPreferences)
          : DEFAULT_NOTIFICATIONS;
      } catch {
        return DEFAULT_NOTIFICATIONS;
      }
    })();

    const privacy = (() => {
      try {
        const raw = localStorage.getItem(PRIVACY_KEY);
        return raw ? (JSON.parse(raw) as PrivacySettings) : DEFAULT_PRIVACY;
      } catch {
        return DEFAULT_PRIVACY;
      }
    })();

    return buildMockResponse(
      { profile, notifications, privacy },
      'GET /api/v1/settings'
    );
  },

  async saveProfile(profile: UserProfile): Promise<ApiResponse<UserProfile>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<UserProfile>('/settings/profile', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
    }
    await simulateNetworkDelay(300);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    return buildMockResponse(profile, 'PUT /api/v1/settings/profile');
  },

  async saveNotifications(
    prefs: NotificationPreferences
  ): Promise<ApiResponse<NotificationPreferences>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<NotificationPreferences>('/settings/notifications', {
        method: 'PUT',
        body: JSON.stringify(prefs),
      });
    }
    await simulateNetworkDelay(220);
    localStorage.setItem(NOTIF_KEY, JSON.stringify(prefs));
    return buildMockResponse(prefs, 'PUT /api/v1/settings/notifications');
  },

  async savePrivacy(
    privacy: PrivacySettings
  ): Promise<ApiResponse<PrivacySettings>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<PrivacySettings>('/settings/privacy', {
        method: 'PUT',
        body: JSON.stringify(privacy),
      });
    }
    await simulateNetworkDelay(220);
    localStorage.setItem(PRIVACY_KEY, JSON.stringify(privacy));
    return buildMockResponse(privacy, 'PUT /api/v1/settings/privacy');
  },
};
