import userDataJson from '../mock-data/userData.json';
import tasksJson from '../mock-data/tasks.json';
import planetaryHoursJson from '../mock-data/planetaryHours.json';
import dailyEnergyJson from '../mock-data/dailyEnergy.json';

export interface BirthProfile {
  date: string;
  time: string;
  city: string;
  latitude?: number;
  longitude?: number;
  timezone?: string | null;
}

export interface AstroProfile {
  ascendantSign?: string;
  moonSign?: string;
  lastCalculated?: string;
}

export interface NotificationPrefs {
  taskReminders?: boolean;
  horaAlerts?: boolean;
  transitAlerts?: boolean;
  fcmToken?: string | null;
}

export interface User {
  id?: string;
  email?: string;
  name: string;
  profilePicUrl?: string | null;
  isPaid?: boolean;
  gender?: string;
  birthProfile: BirthProfile;
  astroProfile?: AstroProfile;
  notificationPrefs?: NotificationPrefs;
}

export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: 'creative' | 'financial' | 'communication' | 'health' | 'travel' | 'learning';
  completed: boolean;
  suggestedPlanet: string;
  dueDate?: string;
  duration?: string;
  priority?: TaskPriority;
  suggestedTimes: string[];
}

export interface PlanetaryHour {
  start: string;
  end: string;
  startMs: number;
  endMs: number;
  planet: string;
  meaning: string;
  suggestedCategories: string[];
}

export interface CosmicTransit {
  planet: string;
  position: string;
  effect: string;
}

export interface DailyEnergy {
  title: string;
  summary: string;
  highlightPlanet: string;
  intensity: string;
  advice: string;
  fullReading?: string;
  transits?: CosmicTransit[];
  dos?: string[];
  donts?: string[];
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function capitalizeHora(hora: string): string {
  if (!hora) return 'Sun';
  return hora.charAt(0).toUpperCase() + hora.slice(1).toLowerCase();
}

function formatIsoTime(isoString: string): string {
  const date = new Date(isoString);
  const h = date.getHours();
  const m = date.getMinutes();
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  const min = m.toString().padStart(2, '0');
  return `${hour}:${min} ${ampm}`;
}

const PLANET_MEANINGS: Record<string, string> = {
  JUPITER: 'Expansion, abundance, and financial growth',
  MARS: 'Energy, action, and physical vitality',
  SUN: 'Leadership, visibility, and new beginnings',
  VENUS: 'Love, beauty, and creative pursuits',
  MERCURY: 'Communication, contracts, and quick decisions',
  MOON: 'Intuition, emotions, and inner reflection',
  SATURN: 'Discipline, structure, and long-term planning',
};

// Build planet → [startTime, ...] lookup from the planetary hours JSON at load time
const _rawHours = planetaryHoursJson as any;
const _rawHoursItems: any[] = _rawHours.success && Array.isArray(_rawHours.data)
  ? _rawHours.data
  : (Array.isArray(_rawHours) ? _rawHours : []);

const PLANET_TIMES_MAP: Record<string, string[]> = {};
for (const h of _rawHoursItems) {
  const planet = (h.planet ?? '').toUpperCase();
  if (!PLANET_TIMES_MAP[planet]) PLANET_TIMES_MAP[planet] = [];
  PLANET_TIMES_MAP[planet].push(formatIsoTime(h.startTime));
}

export function transformApiTask(raw: any): Task {
  const category = (raw.category ?? '').toLowerCase() as Task['category'];
  const priority = raw.priority ? (raw.priority.toLowerCase() as TaskPriority) : undefined;
  const completed = raw.status === 'Completed' || !!raw.completedAt;

  let suggestedTimes: string[];
  if (Array.isArray(raw.suggestedTimeStart) && raw.suggestedTimeStart.length > 0) {
    suggestedTimes = raw.suggestedTimeStart.map((t: string) => formatIsoTime(t));
  } else {
    const horaKey = (raw.suggestedHora ?? raw.suggestedPlanet ?? '').toUpperCase();
    suggestedTimes = PLANET_TIMES_MAP[horaKey] ?? [];
  }

  return {
    id: raw.id,
    title: raw.name ?? raw.title ?? '',
    description: raw.description || undefined,
    category,
    completed,
    suggestedPlanet: capitalizeHora(raw.suggestedHora ?? raw.suggestedPlanet ?? 'Sun'),
    dueDate: raw.targetDate ?? raw.dueDate ?? undefined,
    duration: raw.duration || undefined,
    priority,
    suggestedTimes,
  };
}

export async function getUser(): Promise<User> {
  await delay(300);
  const raw = userDataJson as any;
  return (raw.success && raw.data ? raw.data : raw) as User;
}

export async function getTasks(): Promise<Task[]> {
  await delay(300);
  const raw = tasksJson as any;
  const items: any[] = raw.success && Array.isArray(raw.data) ? raw.data : (Array.isArray(raw) ? raw : []);
  return items.map(transformApiTask);
}

function transformApiPlanetaryHour(raw: any): PlanetaryHour {
  const planet = capitalizeHora(raw.planet ?? '');
  const categories: string[] = (raw.suggestedCategories ?? []).map(
    (c: string) => c.charAt(0).toUpperCase() + c.slice(1).toLowerCase()
  );
  const startMs = new Date(raw.startTime).getTime();
  const endMs = new Date(raw.endTime).getTime();
  return {
    start: formatIsoTime(raw.startTime),
    end: formatIsoTime(raw.endTime),
    startMs,
    endMs,
    planet,
    meaning: PLANET_MEANINGS[raw.planet] ?? categories.join(', '),
    suggestedCategories: categories,
  };
}

export async function getPlanetaryHours(): Promise<PlanetaryHour[]> {
  await delay(300);
  const raw = planetaryHoursJson as any;
  const items: any[] = raw.success && Array.isArray(raw.data) ? raw.data : (Array.isArray(raw) ? raw : []);
  return items.map(transformApiPlanetaryHour);
}

export async function getDailyEnergy(): Promise<DailyEnergy> {
  await delay(300);
  return dailyEnergyJson as DailyEnergy;
}

export const CATEGORY_PLANET_MAP: Record<string, string> = {
  creative: 'Venus',
  financial: 'Jupiter',
  communication: 'Mercury',
  health: 'Mars',
  travel: 'Moon',
  learning: 'Mercury',
};

export const PRIORITY_CONFIG: Record<TaskPriority, { label: string; color: string; bg: string }> = {
  high:   { label: 'High',   color: '#FF5E5E', bg: 'rgba(255,94,94,0.15)' },
  medium: { label: 'Medium', color: '#FFB347', bg: 'rgba(255,179,71,0.15)' },
  low:    { label: 'Low',    color: '#4ade80', bg: 'rgba(74,222,128,0.15)' },
};
