import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const API_BASE_URL = 'http://192.168.1.109:8080';

const TOKEN_KEY = 'cosmicdo_auth_token';

export async function saveAuthToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  }
}

export async function getAuthToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem(TOKEN_KEY);
    }
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function clearAuthToken(): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(TOKEN_KEY);
  } else {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }
}

export async function apiPost<T = any>(
  path: string,
  body: Record<string, any>,
  token?: string
): Promise<T> {
  const resolvedToken = token ?? (await getAuthToken());
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (resolvedToken) headers['Authorization'] = `Bearer ${resolvedToken}`;

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json.message || json.error || `Request failed (${res.status})`);
  }
  return json;
}

export async function apiGet<T = any>(path: string, token?: string): Promise<T> {
  const resolvedToken = token ?? (await getAuthToken());
  const headers: Record<string, string> = {};
  if (resolvedToken) headers['Authorization'] = `Bearer ${resolvedToken}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { method: 'GET', headers });
  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json.message || json.error || `Request failed (${res.status})`);
  }
  return json;
}
