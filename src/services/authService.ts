import { DEFAULT_DEMO_USER } from '@/data/mockUser';
import type { ApiResponse } from '@/types/api';
import type {
  AuthCredentials,
  RegisterPayload,
  UserProfile,
} from '@/types/user';
import {
  buildMockResponse,
  requestFastApi,
  SERVICE_MODE,
  simulateNetworkDelay,
} from './apiClient';

const DEMO_SESSION_KEY = 'cardiotrust_demo_session';

export const authService = {
  getStoredSession(): UserProfile | null {
    try {
      const raw = localStorage.getItem(DEMO_SESSION_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  },

  async login(credentials: AuthCredentials): Promise<ApiResponse<UserProfile>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<UserProfile>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
    }

    await simulateNetworkDelay(400);
    const nameFromEmail = credentials.email.split('@')[0]?.replace(/[._]/g, ' ') || 'Demo User';
    const capitalized = nameFromEmail
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(' ');

    const user: UserProfile = {
      ...DEFAULT_DEMO_USER,
      email: credentials.email.trim(),
      fullName:
        credentials.email.trim().toLowerCase() === DEFAULT_DEMO_USER.email
          ? DEFAULT_DEMO_USER.fullName
          : capitalized || DEFAULT_DEMO_USER.fullName,
      avatarInitials:
        capitalized
          .split(' ')
          .slice(0, 2)
          .map((s) => s[0])
          .join('')
          .toUpperCase() || 'CT',
    };

    if (credentials.rememberMe) {
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
    } else {
      sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
    }

    return buildMockResponse(user, 'POST /api/v1/auth/login');
  },

  async loginAsDemoClinician(): Promise<ApiResponse<UserProfile>> {
    await simulateNetworkDelay(250);
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(DEFAULT_DEMO_USER));
    return buildMockResponse(DEFAULT_DEMO_USER, 'POST /api/v1/auth/demo-session');
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<UserProfile>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<UserProfile>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    await simulateNetworkDelay(450);
    const initials = payload.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');

    const user: UserProfile = {
      ...DEFAULT_DEMO_USER,
      id: `demo-${Date.now()}`,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      organization: payload.organization.trim() || 'CardioTrust Demo Workspace',
      role: 'Clinical Researcher (Demo)',
      avatarInitials: initials || 'CT',
    };

    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user));
    return buildMockResponse(user, 'POST /api/v1/auth/register');
  },

  async logout(): Promise<void> {
    localStorage.removeItem(DEMO_SESSION_KEY);
    sessionStorage.removeItem(DEMO_SESSION_KEY);
  },
};
