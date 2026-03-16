import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  saveAuthToken,
  saveApiProfile,
  getApiProfile,
  ApiProfile,
} from '@/lib/api';
import { Task, TaskPriority, User, CATEGORY_PLANET_MAP, transformApiTask } from '@/services/mockApi';
import {
  requestNotificationPermissions,
  scheduleHoraNotifications,
  cancelHoraNotifications,
} from '@/services/notificationService';
import tasksJson from '@/mock-data/tasks.json';
import userDataJson from '@/mock-data/userData.json';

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
  tasks: Task[];
  addTask: (
    title: string,
    category: Task['category'],
    description?: string,
    dueDate?: string,
    duration?: string,
    priority?: TaskPriority
  ) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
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

function getDefaultUser(): User {
  const raw = userDataJson as any;
  return (raw.success && raw.data ? raw.data : raw) as User;
}

function migrateUser(raw: any): User {
  if (raw && raw.birthProfile) return raw as User;
  const defaults = getDefaultUser();
  return {
    ...defaults,
    name: raw?.name || defaults.name,
    birthProfile: {
      date: raw?.birthDate || defaults.birthProfile.date,
      time: raw?.birthTime || defaults.birthProfile.time,
      city: raw?.location || defaults.birthProfile.city,
      latitude: defaults.birthProfile.latitude,
      longitude: defaults.birthProfile.longitude,
      timezone: defaults.birthProfile.timezone,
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

  useEffect(() => {
    const load = async () => {
      try {
        const [
          storedUser, storedTasks, storedOnboarded,
          storedNotif, storedRegistered, storedEmail,
          loadedApiProfile,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.user),
          AsyncStorage.getItem(STORAGE_KEYS.tasks),
          AsyncStorage.getItem(STORAGE_KEYS.onboarded),
          AsyncStorage.getItem(STORAGE_KEYS.notifications),
          AsyncStorage.getItem(STORAGE_KEYS.registered),
          AsyncStorage.getItem(STORAGE_KEYS.email),
          getApiProfile(),
        ]);

        if (storedUser) {
          setUserState(migrateUser(JSON.parse(storedUser)));
        } else {
          setUserState(getDefaultUser());
        }

        if (storedTasks) {
          setTasks(JSON.parse(storedTasks));
        } else {
          const raw = tasksJson as any;
          const items: any[] = raw.success && Array.isArray(raw.data) ? raw.data : (Array.isArray(raw) ? raw : []);
          setTasks(items.map(transformApiTask));
        }

        if (storedOnboarded === 'true') setHasOnboardedState(true);
        if (storedNotif === 'true') setNotificationsEnabledState(true);
        if (storedRegistered === 'true') setIsRegisteredState(true);
        if (storedEmail) setUserEmailState(storedEmail);
        if (loadedApiProfile) setApiProfileState(loadedApiProfile);
      } catch {
        const raw = tasksJson as any;
        const items: any[] = raw.success && Array.isArray(raw.data) ? raw.data : [];
        setTasks(items.map(transformApiTask));
        setUserState(getDefaultUser());
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!isLoading && notificationsEnabled && tasks.length > 0) {
      scheduleHoraNotifications(tasks).catch(() => {});
    }
  }, [isLoading]);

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

  const storeApiProfile = async (profile: ApiProfile) => {
    setApiProfileState(profile);
    await saveApiProfile(profile);
  };

  const setNotificationsEnabled = async (val: boolean) => {
    if (val) {
      const granted = await requestNotificationPermissions();
      if (!granted) return;
      setNotificationsEnabledState(true);
      await AsyncStorage.setItem(STORAGE_KEYS.notifications, 'true');
      await scheduleHoraNotifications(tasks);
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
  ) => {
    const newTask: Task = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title,
      description: description?.trim() || undefined,
      category,
      completed: false,
      suggestedPlanet: CATEGORY_PLANET_MAP[category] || 'Sun',
      dueDate: dueDate?.trim() || undefined,
      duration: duration || undefined,
      priority: priority || undefined,
      suggestedTimes: [],
    };
    const updated = [...tasks, newTask];
    setTasks(updated);
    await AsyncStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(updated));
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
    tasks,
    addTask,
    deleteTask,
    toggleTask,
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
