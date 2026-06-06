import type {
  GeocodeResult,
  PlanDraft,
  Restaurant,
} from '../types';

const TOKEN_KEY = 'dp_token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* ignore */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    clearToken();
    throw new ApiError('Your session expired. Please sign in again.', 401);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data.error || (data.errors && data.errors.join(' ')) || 'Request failed.';
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export const api = {
  // --- auth ---
  async login(password: string): Promise<void> {
    const { token } = await request<{ token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    setToken(token);
  },
  async checkAuth(): Promise<boolean> {
    const token = getToken();
    if (!token) return false;
    try {
      const { valid } = await request<{ valid: boolean }>('/auth/check');
      return valid;
    } catch {
      return false;
    }
  },

  // --- places ---
  geocode(city: string, state: string): Promise<GeocodeResult> {
    const q = new URLSearchParams({ city, state }).toString();
    return request<GeocodeResult>(`/places/geocode?${q}`);
  },
  restaurants(params: {
    latitude: number;
    longitude: number;
    radiusMeters?: number;
    preferences?: string[];
  }): Promise<{ count: number; restaurants: Restaurant[] }> {
    return request('/places/restaurants', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  // --- plans ---
  createPlan(draft: PlanDraft): Promise<PlanDraft> {
    return request('/plans', {
      method: 'POST',
      body: JSON.stringify(draft),
    });
  },
  updatePlan(id: string, draft: PlanDraft): Promise<PlanDraft> {
    return request(`/plans/${id}`, {
      method: 'PUT',
      body: JSON.stringify(draft),
    });
  },

  // --- share ---
  previewEmail(draft: PlanDraft): Promise<{ html: string }> {
    return request('/share/preview', {
      method: 'POST',
      body: JSON.stringify(draft),
    });
  },
  sendEmail(
    id: string
  ): Promise<{ sent: boolean; reason?: string; previewHtml?: string }> {
    return request(`/share/${id}/email`, { method: 'POST' });
  },
};

export { ApiError };
