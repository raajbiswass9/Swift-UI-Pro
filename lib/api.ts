import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const API_BASE_URL = 'http://192.168.1.109:8080';

const TOKEN_KEY    = 'cosmicdo_auth_token';
const PROFILE_KEY  = 'cosmicdo_api_profile';
const TASKS_KEY    = 'cosmicdo_tasks_api';
const HORA_KEY     = 'cosmicdo_hora_api';

export interface BirthProfile {
  date: string;
  time: string;
  city: string;
  latitude: number;
  longitude: number;
  timezone: string | null;
}

export interface AstroProfile {
  ascendantSign: string;
  moonSign: string;
  lastCalculated: string;
}

export interface NotificationPrefs {
  taskReminders: boolean;
  horaAlerts: boolean;
  transitAlerts: boolean;
  fcmToken: string | null;
}

export interface ApiProfile {
  id: string;
  email: string;
  name: string;
  profilePicUrl: string | null;
  isPaid: boolean;
  gender: string;
  currentCity?: string;
  birthProfile: BirthProfile;
  astroProfile: AstroProfile | null;
  notificationPrefs: NotificationPrefs;
}

async function secureGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web') return localStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

async function secureSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') { localStorage.setItem(key, value); return; }
  return SecureStore.setItemAsync(key, value);
}

async function secureDel(key: string): Promise<void> {
  if (Platform.OS === 'web') { localStorage.removeItem(key); return; }
  return SecureStore.deleteItemAsync(key);
}

export async function saveAuthToken(token: string): Promise<void> {
  await secureSet(TOKEN_KEY, token);
}

export async function getAuthToken(): Promise<string | null> {
  try { return await secureGet(TOKEN_KEY); } catch { return null; }
}

export async function clearAuthToken(): Promise<void> {
  await secureDel(TOKEN_KEY);
}

export async function saveApiProfile(profile: ApiProfile): Promise<void> {
  await secureSet(PROFILE_KEY, JSON.stringify(profile));
}

export async function getApiProfile(): Promise<ApiProfile | null> {
  try {
    const raw = await secureGet(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as ApiProfile) : null;
  } catch { return null; }
}

export async function clearApiProfile(): Promise<void> {
  await secureDel(PROFILE_KEY);
}

export async function clearAllSecureData(): Promise<void> {
  await Promise.allSettled([
    secureDel(TOKEN_KEY),
    secureDel(PROFILE_KEY),
    secureDel(TASKS_KEY),
    secureDel(HORA_KEY),
  ]);
}

export async function saveTasksApiData(items: any[]): Promise<void> {
  await secureSet(TASKS_KEY, JSON.stringify(items));
}

export async function getTasksApiData(): Promise<any[] | null> {
  try {
    const raw = await secureGet(TASKS_KEY);
    return raw ? (JSON.parse(raw) as any[]) : null;
  } catch { return null; }
}

export async function saveHoraApiData(items: any[]): Promise<void> {
  await secureSet(HORA_KEY, JSON.stringify(items));
}

export async function getHoraApiData(): Promise<any[] | null> {
  try {
    const raw = await secureGet(HORA_KEY);
    return raw ? (JSON.parse(raw) as any[]) : null;
  } catch { return null; }
}

export async function apiPost<T = any>(
  path: string,
  body: Record<string, any>,
  token?: string
): Promise<T> {
  const resolvedToken = token ?? (await getAuthToken());
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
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

// --- City list with module-level cache ---
let _citiesCache: string[] | null = null;
let _citiesFetch: Promise<string[]> | null = null;

function titleCase(s: string): string {
  return s.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

export async function getCities(): Promise<string[]> {
  if (_citiesCache) return _citiesCache;
  if (!_citiesFetch) {
    _citiesFetch = apiGet<{ success: boolean; data: string[] }>('/api/v1/astrology/cities')
      .then(res => {
        const cities = (res.data || []).map(titleCase).sort();
        _citiesCache = cities;
        return cities;
      })
      .catch(() => {
        _citiesFetch = null;
        return [];
      });
  }
  return _citiesFetch;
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
