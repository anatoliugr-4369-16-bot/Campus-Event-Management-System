import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Event, mapEvent } from '../lib/events';

/** Loads the public list of approved events. */
export function useEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<any[]>('/events');
      setEvents(data.map(mapEvent));
    } catch (e: any) {
      setError(e.message || 'Could not load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { events, loading, error, reload };
}
