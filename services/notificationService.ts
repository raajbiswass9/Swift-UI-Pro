import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import planetaryHoursJson from '@/mock-data/planetaryHours.json';

export interface RawHora {
  planet: string;
  startTime: string;
  endTime: string;
}

export interface TaskForNotif {
  title: string;
  suggestedPlanet: string;
}

const PLANET_EMOJI: Record<string, string> = {
  SUN: '☀️',
  MOON: '🌙',
  MARS: '🔴',
  MERCURY: '💨',
  JUPITER: '⚡',
  VENUS: '💜',
  SATURN: '🪐',
};

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function getRawHoras(): RawHora[] {
  const raw = planetaryHoursJson as any;
  return (raw.success && Array.isArray(raw.data) ? raw.data : []) as RawHora[];
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: true, allowSound: true },
  });
  return status === 'granted';
}

export async function scheduleHoraNotifications(tasks: TaskForNotif[]): Promise<void> {
  if (Platform.OS === 'web') return;

  await Notifications.cancelAllScheduledNotificationsAsync();

  const horas = getRawHoras();
  const now = new Date();
  let scheduled = 0;

  for (const hora of horas) {
    const planet = hora.planet.toUpperCase();
    const startDate = new Date(hora.startTime);

    if (startDate <= now) continue;

    const matchingTasks = tasks.filter(
      t => t.suggestedPlanet.toUpperCase() === planet
    );
    if (matchingTasks.length === 0) continue;

    const emoji = PLANET_EMOJI[planet] ?? '✦';
    const taskNames = matchingTasks.map(t => t.title).join(', ');

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${emoji} ${capitalize(planet)} Hora begins`,
        body: `Aligned tasks: ${taskNames}`,
        sound: true,
        data: { planet, tasks: matchingTasks.map(t => t.title) },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: startDate,
      },
    });
    scheduled++;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⭐ CosmicDo Notifications Active',
      body:
        scheduled > 0
          ? `${scheduled} hora alerts scheduled for your aligned tasks.`
          : 'No upcoming horas with aligned tasks found today.',
      sound: true,
    },
    trigger: null,
  });
}

export async function cancelHoraNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export function setupNotificationHandler() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}
