import userJson from '../mock-data/user.json';
import tasksJson from '../mock-data/tasks.json';
import planetaryHoursJson from '../mock-data/planetaryHours.json';
import dailyEnergyJson from '../mock-data/dailyEnergy.json';

export interface User {
  name: string;
  birthDate: string;
  birthTime: string;
  location: string;
}

export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: 'creative' | 'financial' | 'communication' | 'health';
  completed: boolean;
  suggestedPlanet: string;
  dueDate?: string;
  startTime?: string;
  duration?: string;
  priority?: TaskPriority;
}

export interface PlanetaryHour {
  start: string;
  end: string;
  planet: string;
  meaning: string;
}

export interface DailyEnergy {
  title: string;
  summary: string;
  highlightPlanet: string;
  intensity: string;
  advice: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function getUser(): Promise<User> {
  await delay(300);
  return userJson as User;
}

export async function getTasks(): Promise<Task[]> {
  await delay(300);
  return tasksJson as Task[];
}

export async function getPlanetaryHours(): Promise<PlanetaryHour[]> {
  await delay(300);
  return planetaryHoursJson as PlanetaryHour[];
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
};

export const PRIORITY_CONFIG: Record<TaskPriority, { label: string; color: string; bg: string }> = {
  high:   { label: 'High',   color: '#FF5E5E', bg: 'rgba(255,94,94,0.15)' },
  medium: { label: 'Medium', color: '#FFB347', bg: 'rgba(255,179,71,0.15)' },
  low:    { label: 'Low',    color: '#4ade80', bg: 'rgba(74,222,128,0.15)' },
};
