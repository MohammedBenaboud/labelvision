import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';

export interface AppointmentItem {
  id: string | number;
  title: string;
  date: string; // e.g. Today, Tomorrow, or formatted date
  time: string; // e.g. 2:30 PM
  type?: string; // appointment type from title or notes
  status?: 'confirmed' | 'pending';
  doctor?: string;
  location?: string;
  avatar?: string; // optional UI avatar URL
}

async function getDefaultCalendarId(): Promise<string | null> {
  if (Platform.OS === 'ios') {
    const defaultCalendar = await Calendar.getDefaultCalendarAsync();
    return defaultCalendar?.id ?? null;
  }

  const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const writable = calendars.find((c) => c.allowsModifications);
  return writable?.id ?? calendars[0]?.id ?? null;
}

export async function ensureCalendarPermissions(): Promise<boolean> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== 'granted') return false;
  // On iOS we may also need reminders permission for some flows
  return true;
}

export async function getUpcomingAppointments(limit: number = 2): Promise<AppointmentItem[]> {
  try {
    const hasPerm = await ensureCalendarPermissions();
    if (!hasPerm) return [];

    const calendarId = await getDefaultCalendarId();
    if (!calendarId) return [];

    const now = new Date();
    const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const events = await Calendar.getEventsAsync([calendarId], now, inSevenDays);

    const items = events
      .sort((a, b) => (a.startDate?.getTime?.() ?? 0) - (b.startDate?.getTime?.() ?? 0))
      .slice(0, limit)
      .map((e) => {
        const start = e.startDate instanceof Date ? e.startDate : new Date(e.startDate);
        const dateLabel = formatRelativeDate(start, now);
        const time = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return {
          id: e.id,
          title: e.title ?? 'Appointment',
          date: dateLabel,
          time,
          type: e.notes || e.title || 'Appointment',
          status: 'confirmed',
          doctor: parseDoctorFromText(e.location || e.notes || ''),
          location: e.location || '',
          avatar: undefined,
        } as AppointmentItem;
      });

    return items;
  } catch (err) {
    console.warn('Calendar getUpcomingAppointments error:', err);
    return [];
  }
}

function parseDoctorFromText(text: string): string | undefined {
  // naive parse to extract doctor like "Dr. Name" if present
  const match = text.match(/Dr\.?\s+[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*/);
  return match ? match[0] : undefined;
}

function formatRelativeDate(date: Date, now: Date): string {
  const d = new Date(date);
  const n = new Date(now);
  const dateStr = d.toDateString();
  const nowStr = n.toDateString();

  const tomorrow = new Date(n);
  tomorrow.setDate(n.getDate() + 1);

  if (dateStr === nowStr) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString();
}

export async function createQuickAppointment(title?: string): Promise<string | null> {
  try {
    const hasPerm = await ensureCalendarPermissions();
    if (!hasPerm) return null;

    const calendarId = await getDefaultCalendarId();
    if (!calendarId) return null;

    const start = new Date();
    start.setMinutes(0, 0, 0);
    start.setHours(start.getHours() + 1); // next whole hour

    const end = new Date(start.getTime() + 30 * 60 * 1000);

    const eventId = await Calendar.createEventAsync(calendarId, {
      title: title || 'Doctor Appointment',
      startDate: start,
      endDate: end,
      timeZone: undefined,
      notes: 'Created from LabVision',
    });

    return eventId;
  } catch (err) {
    console.warn('Calendar createQuickAppointment error:', err);
    return null;
  }
}

export async function createAppointment(options: {
  title: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  notes?: string;
}): Promise<string | null> {
  try {
    const hasPerm = await ensureCalendarPermissions();
    if (!hasPerm) return null;

    const calendarId = await getDefaultCalendarId();
    if (!calendarId) return null;

    const eventId = await Calendar.createEventAsync(calendarId, {
      title: options.title,
      startDate: options.startDate,
      endDate: options.endDate,
      location: options.location,
      notes: options.notes,
    });

    return eventId;
  } catch (err) {
    console.warn('Calendar createAppointment error:', err);
    return null;
  }
}