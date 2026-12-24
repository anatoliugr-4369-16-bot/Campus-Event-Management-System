import { API_URL } from './api';
import imgCoding from 'figma:asset/2633a0ee6be8aaa93fd719863238726659dab06b.png';
import imgStage from 'figma:asset/4a1ac4149d558fe3a4353f39cb626eee2022c633.png';
import imgArt from 'figma:asset/7ea34c0abc2f5e99af66b08aa95722f462d7a032.png';
import imgMusic from 'figma:asset/78775c6ae7eda49d52ed21b05011ac49e1d637bd.png';
import imgSports from 'figma:asset/41807ca0270744c90909f69180b3b885671b8529.png';

export const EVENT_TYPES = [
  'Workshop',
  'Seminar',
  'Competition',
  'Conference',
  'Cultural',
  'Sports',
  'Other',
] as const;

export type EventType = (typeof EVENT_TYPES)[number];
export type EventStatus = 'pending' | 'approved' | 'rejected';

/** The shape the UI components work with (mapped from the API in mapEvent). */
export interface Event {
  id: string;
  title: string;
  description: string;
  date: string; // display string, e.g. "November 20, 2026"
  time: string; // display string, e.g. "2:00 PM"
  venue: string;
  type: EventType;
  image: string;
  organizer: string;
  capacity?: number;
  registered?: number;
  status: EventStatus;
  startsAt: string; // ISO string from the API
  isPast: boolean;
  averageRating: number;
  feedbackCount: number;
}

export const typeColors: Record<EventType, string> = {
  Workshop: 'bg-blue-500',
  Seminar: 'bg-purple-500',
  Competition: 'bg-destructive',
  Conference: 'bg-green-500',
  Cultural: 'bg-accent',
  Sports: 'bg-orange-500',
  Other: 'bg-slate-500',
};

// Used when an organizer did not upload a cover image.
const fallbackImages: Record<EventType, string> = {
  Workshop: imgCoding,
  Seminar: imgStage,
  Competition: imgCoding,
  Conference: imgStage,
  Cultural: imgMusic,
  Sports: imgSports,
  Other: imgArt,
};

export function mapEvent(e: any): Event {
  const d = new Date(e.date);
  const type: EventType = EVENT_TYPES.includes(e.category) ? e.category : 'Other';
  return {
    id: e._id,
    title: e.title,
    description: e.description,
    date: d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    venue: e.location,
    type,
    image: !e.image ? fallbackImages[type] : e.image.startsWith('https://') ? e.image : `${API_URL}${e.image}`,
    organizer: e.createdBy?.name || 'Event Organizer',
    capacity: e.capacity || undefined,
    registered: e.registered ?? 0,
    status: e.status ?? 'pending',
    startsAt: e.date,
    isPast: d.getTime() < Date.now(),
    averageRating: e.averageRating ?? 0,
    feedbackCount: e.feedbackCount ?? 0,
  };
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} minute${min === 1 ? '' : 's'} ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} hour${hr === 1 ? '' : 's'} ago`;
  const day = Math.floor(hr / 24);
  return `${day} day${day === 1 ? '' : 's'} ago`;
}

export function startsIn(iso: string): string {
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000);
  if (days <= 0) return 'today';
  if (days === 1) return 'tomorrow';
  return `in ${days} days`;
}
