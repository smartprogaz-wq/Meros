import type {
  AdminUserRecord,
  FavoritesState,
  Ghazal,
  HistoricalFigure,
  SiteSettings,
  UserProfile,
} from './types';

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `So‘rov xatosi (${res.status})`);
  }
  return data;
}

export const api = {
  getSiteMeta: () => requestJson<{ settings: SiteSettings }>('/api/site-meta'),

  register: (payload: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    securityQuestion: string;
    securityAnswer: string;
  }) =>
    requestJson<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (identifier: string, password: string) =>
    requestJson<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),

  lookupForgotPassword: (identifier: string) =>
    requestJson<{ securityQuestion: string }>('/api/auth/forgot-password/lookup', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }),

  resetForgotPassword: (payload: {
    identifier: string;
    securityAnswer: string;
    newPassword: string;
  }) =>
    requestJson<{ success: boolean; message: string }>('/api/auth/forgot-password/reset', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProfile: (
    token: string,
    payload: { fullName: string; bio: string; currentPassword?: string; newPassword?: string }
  ) =>
    requestJson<{ user: UserProfile }>(
      '/api/auth/me',
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      token
    ),

  getBootstrap: (token: string) =>
    requestJson<{
      settings: SiteSettings;
      figures: HistoricalFigure[];
      ghazals: Ghazal[];
      favorites: FavoritesState;
    }>('/api/bootstrap', { method: 'GET' }, token),

  toggleFavorite: (token: string, itemType: 'figure' | 'ghazal', itemId: string | number) =>
    requestJson<{ saved: boolean }>(
      '/api/favorites/toggle',
      {
        method: 'POST',
        body: JSON.stringify({ itemType, itemId: String(itemId) }),
      },
      token
    ),

  askAiAssistant: (token: string, figureId: string, question: string) =>
    requestJson<{ answer: string }>(
      '/api/ai/ask',
      {
        method: 'POST',
        body: JSON.stringify({ figureId, question }),
      },
      token
    ),

  // Admin APIs
  getAdminStatus: () =>
    requestJson<{ configured: boolean; envManaged: boolean }>('/api/admin/status'),

  bootstrapAdmin: (passcode: string) =>
    requestJson<{ adminToken: string }>('/api/admin/bootstrap', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  loginAdmin: (passcode: string) =>
    requestJson<{ adminToken: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  updateAdminPasscode: (adminToken: string, newPasscode: string) =>
    requestJson<{ success: boolean }>(
      '/api/admin/passcode',
      {
        method: 'POST',
        body: JSON.stringify({ newPasscode }),
      },
      adminToken
    ),

  uploadImage: (adminToken: string, payload: { mimeType: string; dataBase64: string }) =>
    requestJson<{ url: string }>(
      '/api/admin/upload',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      adminToken
    ),

  createFigure: (adminToken: string, payload: Partial<HistoricalFigure>) =>
    requestJson<{ figure: HistoricalFigure }>(
      '/api/admin/figures',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      adminToken
    ),

  updateFigure: (adminToken: string, id: string, payload: Partial<HistoricalFigure>) =>
    requestJson<{ figure: HistoricalFigure }>(
      `/api/admin/figures/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      adminToken
    ),

  deleteFigure: (adminToken: string, id: string) =>
    requestJson<{ success: boolean }>(
      `/api/admin/figures/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      adminToken
    ),

  createGhazal: (adminToken: string, payload: Partial<Ghazal>) =>
    requestJson<{ ghazal: Ghazal }>(
      '/api/admin/ghazals',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      adminToken
    ),

  updateGhazal: (adminToken: string, id: number, payload: Partial<Ghazal>) =>
    requestJson<{ ghazal: Ghazal }>(
      `/api/admin/ghazals/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      adminToken
    ),

  deleteGhazal: (adminToken: string, id: number) =>
    requestJson<{ success: boolean }>(
      `/api/admin/ghazals/${id}`,
      { method: 'DELETE' },
      adminToken
    ),

  getAdminUsers: (adminToken: string) =>
    requestJson<{ users: AdminUserRecord[] }>('/api/admin/users', { method: 'GET' }, adminToken),

  updateAdminUser: (
    adminToken: string,
    id: number,
    payload: { isActive?: boolean; fullName?: string; role?: string }
  ) =>
    requestJson<{ success: boolean }>(
      `/api/admin/users/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      adminToken
    ),

  deleteAdminUser: (adminToken: string, id: number) =>
    requestJson<{ success: boolean }>(
      `/api/admin/users/${id}`,
      { method: 'DELETE' },
      adminToken
    ),

  updateSettings: (adminToken: string, settings: Partial<SiteSettings>) =>
    requestJson<{ settings: SiteSettings }>(
      '/api/admin/settings',
      {
        method: 'PUT',
        body: JSON.stringify({ settings }),
      },
      adminToken
    ),
};
