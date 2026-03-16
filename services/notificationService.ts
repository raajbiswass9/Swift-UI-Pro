import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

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

let _horaCache: RawHora[] | null = null;

export function setNotifHoraCache(data: RawHora[]): void {
  _horaCache = data;
}

function getRawHoras(): RawHora[] {
  return _horaCache ?? [];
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
        body: `Best time for: ${taskNames}`,
        sound: true,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: startDate },
    });
    scheduled++;
    if (scheduled >= 10) break;
  }
}

export async function cancelHoraNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export function setupNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}
