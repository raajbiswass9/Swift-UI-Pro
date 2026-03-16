import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, ReactNode } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  saveAuthToken,
  saveApiProfile,
  getApiProfile,
  getTasksApiData,
  getHoraApiData,
  saveHoraApiData,
  clearAllSecureData,
  apiPost,
  apiGet,
  ApiProfile,
} from '@/lib/api';
import {
  Task,
  TaskPriority,
  User,
  CATEGORY_PLANET_MAP,
  transformApiTask,
  setHoraCache,
} from '@/services/mockApi';
import {
  requestNotificationPermissions,
  scheduleHoraNotifications,
  cancelHoraNotifications,
  setNotifHoraCache,
} from '@/services/notificationService';

interface AppContextValue {
  user: User | null;
  setUser: (user: User) => void;
  apiProfile: ApiProfile | null;
  storeApiProfile: (profile: ApiProfile) => Promise<void>;
  hasOnboarded: boolean;
  setHasOnboarded: (val: boolean) => void;
  isRegistered: boolean;
  userEmail: string | null;
  pendingEmail: string | null;
  setPendingEmail: (email: string) => void;
  completeRegistration: (email: string, token: string) => Promise<void>;
  completeLogin: (email: string, token: string) => Promise<void>;
  logout: () => Promise<void>;
  tasks: Task[];
  addTask: (
    title: string,
    category: Task['category'],
    description?: string,
    dueDate?: string,
    duration?: string,
    priority?: TaskPriority
  ) => Promise<void>;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  refreshTasksFromApi: (rawItems: any[]) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (val: boolean) => void;
  isLoading: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  user: 'cosmicdo_user',
  tasks: 'cosmicdo_tasks_v3',
  onboarded: 'cosmicdo_onboarded',
  notifications: 'cosmicdo_notifications',
  registered: 'cosmicdo_registered',
  email: 'cosmicdo_email',
};

const DEFAULT_USER: User = {
  name: '',
  birthProfile: { date: '', time: '', city: '', latitude: 0, longitude: 0, timezone: null },
};

function migrateUser(raw: any): User {
  if (raw && raw.birthProfile) return raw as User;
  return {
    ...DEFAULT_USER,
    name: raw?.name || '',
    birthProfile: {
      ...DEFAULT_USER.birthProfile,
      date: raw?.birthDate || '',
      time: raw?.birthTime || '',
      city: raw?.location || '',
    },
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [apiProfile, setApiProfileState] = useState<ApiProfile | null>(null);
  const [hasOnboarded, setHasOnboardedState] = useState(false);
  const [isRegistered, setIsRegisteredState] = useState(false);
  const [userEmail, setUserEmailState] = useState<string | null>(null);
  const [pendingEmail, setPendingEmailState] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notificationsEnabled, setNotificationsEnabledState] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Refs so callbacks always see current values without becoming stale
  const notifEnabledRef = useRef(false);
  const pendingTasksRef = useRef<Task[]>([]);
  useEffect(() => { notifEnabledRef.current = notificationsEnabled; }, [notificationsEnabled]);
  useEffect(() => { pendingTasksRef.current = tasks.filter(t => !t.completed); }, [tasks]);

  const getPendingNotifTasks = () =>
    pendingTasksRef.current.map(t => ({ title: t.title, suggestedPlanet: t.suggestedPlanet }));

  useEffect(() => {
    const load = async () => {
      try {
        const [
          storedUser,
          storedOnboarded,
          storedNotif,
          storedRegistered,
          storedEmail,
          loadedApiProfile,
          apiTasksRaw,
          apiHoraRaw,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.user),
          AsyncStorage.getItem(STORAGE_KEYS.onboarded),
          AsyncStorage.getItem(STORAGE_KEYS.notifications),
          AsyncStorage.getItem(STORAGE_KEYS.registered),
          AsyncStorage.getItem(STORAGE_KEYS.email),
          getApiProfile(),
          getTasksApiData(),
          getHoraApiData(),
        ]);

        if (storedUser) {
          setUserState(migrateUser(JSON.parse(storedUser)));
        } else {
          setUserState({ ...DEFAULT_USER });
        }

        if (apiHoraRaw && apiHoraRaw.length > 0) {
          setHoraCache(apiHoraRaw);
          setNotifHoraCache(apiHoraRaw);
        }

        if (apiTasksRaw && apiTasksRaw.length > 0) {
          setTasks(apiTasksRaw.map(transformApiTask));
        } else {
          const localTasks = await AsyncStorage.getItem(STORAGE_KEYS.tasks);
          if (localTasks) {
            setTasks(JSON.parse(localTasks));
          }
        }

        if (storedOnboarded === 'true') setHasOnboardedState(true);
        if (storedNotif === 'true') setNotificationsEnabledState(true);
        if (storedRegistered === 'true') setIsRegisteredState(true);
        if (storedEmail) setUserEmailState(storedEmail);
        if (loadedApiProfile) setApiProfileState(loadedApiProfile);
      } catch {
        setUserState({ ...DEFAULT_USER });
        setTasks([]);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const setUser = async (u: User) => {
    setUserState(u);
    await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(u));
  };

  const setHasOnboarded = async (val: boolean) => {
    setHasOnboardedState(val);
    await AsyncStorage.setItem(STORAGE_KEYS.onboarded, val ? 'true' : 'false');
  };

  const setPendingEmail = (email: string) => setPendingEmailState(email);

  const completeRegistration = async (email: string, token: string) => {
    setIsRegisteredState(true);
    setUserEmailState(email);
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.registered, 'true'),
      AsyncStorage.setItem(STORAGE_KEYS.email, email),
      saveAuthToken(token),
    ]);
  };

  const completeLogin = async (email: string, token: string) => {
    setIsRegisteredState(true);
    setHasOnboardedState(true);
    setUserEmailState(email);
    await Promise.all([
      AsyncStorage.setItem(STORAGE_KEYS.registered, 'true'),
      AsyncStorage.setItem(STORAGE_KEYS.onboarded, 'true'),
      AsyncStorage.setItem(STORAGE_KEYS.email, email),
      saveAuthToken(token),
    ]);
  };

  const logout = async () => {
    try {
      await apiPost('/api/v1/auth/login/logout', {});
    } catch {}
    await Promise.allSettled([
      clearAllSecureData(),
      AsyncStorage.multiRemove([
        STORAGE_KEYS.user,
        STORAGE_KEYS.tasks,
        STORAGE_KEYS.onboarded,
        STORAGE_KEYS.notifications,
        STORAGE_KEYS.registered,
        STORAGE_KEYS.email,
      ]),
    ]);
    setUserState(null);
    setApiProfileState(null);
    setHasOnboardedState(false);
    setIsRegisteredState(false);
    setUserEmailState(null);
    setPendingEmailState(null);
    setTasks([]);
    setNotificationsEnabledState(false);
  };

  const storeApiProfile = async (profile: ApiProfile) => {
    setApiProfileState(profile);
    await saveApiProfile(profile);
  };

  const refreshTasksFromApi = (rawItems: any[]) => {
    const transformed = rawItems.map(transformApiTask);
    setTasks(transformed);
  };

  // Fetches fresh hora data for today if stored data is stale. Silent on failure.
  const refreshHoraForToday = useCallback(async () => {
    if (!apiProfile) return;
    const today = new Date().toISOString().split('T')[0];

    // Derive freshness from the stored data's first item startTime — no extra key needed
    const stored = await getHoraApiData();
    if (stored && stored.length > 0) {
      const storedDate = (stored[0]?.startTime ?? '').split('T')[0];
      if (storedDate === today) return;
    }

    const city = apiProfile.currentCity || apiProfile.birthProfile?.city || 'London';
    try {
      const res = await apiGet<{ success: boolean; data: any[] }>(
        `/api/v1/astrology/hora?date=${today}&cityName=${encodeURIComponent(city)}`
      );
      if (res.success && Array.isArray(res.data)) {
        setHoraCache(res.data);
        setNotifHoraCache(res.data);
        await saveHoraApiData(res.data);
        if (notifEnabledRef.current) {
          await scheduleHoraNotifications(getPendingNotifTasks());
        }
      }
    } catch {
      // Silent — never disrupt the user for a background refresh
    }
  }, [apiProfile]);

  // Auto-refresh hora: on foreground and at 12:01 AM
  useEffect(() => {
    if (!hasOnboarded || !isRegistered || !apiProfile) return;

    refreshHoraForToday();

    const appStateSub = AppState.addEventListener('change', (next) => {
      if (next === 'active') refreshHoraForToday();
    });

    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 1, 0, 0); // 12:01 AM next day
    const msUntilMidnight = midnight.getTime() - now.getTime();
    const midnightTimer = setTimeout(refreshHoraForToday, msUntilMidnight);

    return () => {
      appStateSub.remove();
      clearTimeout(midnightTimer);
    };
  }, [hasOnboarded, isRegistered, apiProfile, refreshHoraForToday]);

  const setNotificationsEnabled = async (val: boolean) => {
    if (val) {
      const granted = await requestNotificationPermissions();
      if (!granted) return;
      setNotificationsEnabledState(true);
      await AsyncStorage.setItem(STORAGE_KEYS.notifications, 'true');
      const pendingNotif = tasks
        .filter(t => !t.completed)
        .map(t => ({ title: t.title, suggestedPlanet: t.suggestedPlanet }));
      await scheduleHoraNotifications(pendingNotif);
    } else {
      setNotificationsEnabledState(false);
      await AsyncStorage.setItem(STORAGE_KEYS.notifications, 'false');
      await cancelHoraNotifications();
    }
  };

  const addTask = async (
    title: string,
    category: Task['category'],
    description?: string,
    dueDate?: string,
    duration?: string,
    priority?: TaskPriority
  ): Promise<void> => {
    const body: Record<string, any> = {
      name: title,
      category: category.toUpperCase(),
    };
    if (description?.trim()) body.description = description.trim();
    if (dueDate?.trim()) body.targetDate = dueDate.trim();
    if (duration) body.duration = duration;
    if (priority) body.priority = priority.toUpperCase();

    const response = await apiPost<{ success: boolean; data: any }>(
      '/api/v1/tasks',
      body
    );

    const newTask = transformApiTask(response.data);
    const updated = [...tasks, newTask];
    setTasks(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(updated));

    if (notificationsEnabled) {
      const pendingNotif = updated
        .filter(t => !t.completed)
        .map(t => ({ title: t.title, suggestedPlanet: t.suggestedPlanet }));
      await scheduleHoraNotifications(pendingNotif);
    }
  };

  const deleteTask = async (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(updated));
  };

  const toggleTask = async (id: string) => {
    const updated = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    setTasks(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(updated));
  };

  const value = useMemo(() => ({
    user,
    setUser,
    apiProfile,
    storeApiProfile,
    hasOnboarded,
    setHasOnboarded,
    isRegistered,
    userEmail,
    pendingEmail,
    setPendingEmail,
    completeRegistration,
    completeLogin,
    logout,
    tasks,
    addTask,
    deleteTask,
    toggleTask,
    refreshTasksFromApi,
    notificationsEnabled,
    setNotificationsEnabled,
    isLoading,
  }), [user, apiProfile, hasOnboarded, isRegistered, userEmail, pendingEmail, tasks, notificationsEnabled, isLoading]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
