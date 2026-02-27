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

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: 'creative' | 'financial' | 'communication' | 'health';
  completed: boolean;
  suggestedPlanet: string;
  dueDate?: string;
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
