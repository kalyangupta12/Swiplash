import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 10000,
});

// Mutable ref so the interceptor always calls the latest getToken without
// re-registering (which would stack interceptors).
let _getToken: (() => Promise<string | null>) | null = null;

export function setAuthToken(getToken: () => Promise<string | null>) {
  _getToken = getToken;

  if ((api.interceptors.request.handlers?.length ?? 0) > 0) return; // already registered
  api.interceptors.request.use(async (config) => {
    if (_getToken) {
      const token = await _getToken();
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
}
