import { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Ticket } from 'lucide-react';
import { Card, CardContent, CardHeader } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Skeleton } from '../../components/ui/skeleton';
import { FeedbackDialog } from '../../components/FeedbackDialog';
import { api } from '../../lib/api';
import { Event, mapEvent, startsIn } from '../../lib/events';
import { StatCard, DashboardError, openEvent } from './StatCard';

export function StudentDashboard({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rateTarget, setRateTarget] = useState<Event | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const regs = await api.get<any[]>('/registrations/me');
      const list = regs
        .filter((r) => r.event) // the event may have been deleted
        .map((r) => mapEvent(r.event))
        .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
      setEvents(list);
    } catch (e: any) {
      setError(e.message || 'Could not load your registrations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const upcoming = events.filter((e) => !e.isPast);
  const past = events.filter((e) => e.isPast).reverse();

  if (error) return <DashboardError message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <StatCard label="Registered Events" value={loading ? '–' : events.length} icon={Ticket} />
        <StatCard label="Upcoming" value={loading ? '–' : upcoming.length} icon={Calendar} tone="accent" />
        <StatCard label="Past Events" value={loading ? '–' : past.length} icon={CheckCircle2} tone="green" />
      </div>

      <Card>
        <CardHeader>
          <h3 className="text-foreground">My Upcoming Events</h3>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-48 w-full" />
          ) : upcoming.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">You have no upcoming events.</p>
              <Button onClick={() => onNavigate('events')}>Browse events</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {upcoming.map((event) => (
                <div
                  key={event.id}
                  className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 rounded-lg overflow-hidden shadow-lg flex flex-col h-full"
                >
                  <div className="relative">
                    <img src={event.image} alt={event.title} className="w-full h-48 object-cover rounded-t-lg" />
                    <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      {event.date}
                    </div>
                  </div>
                  <div className="px-4 py-3 flex flex-col flex-grow">
                    <h3 className="text-white text-lg font-semibold mb-1">{event.title}</h3>
                    <p className="text-gray-200 text-xs mb-2">
                      Starts {startsIn(event.startsAt)} · {event.time} · {event.venue}
                    </p>
                    <p className="text-gray-300 text-sm mb-4 line-clamp-2">{event.description}</p>
                    <Button size="sm" className="mt-auto" onClick={() => openEvent(event.id)}>
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {past.length > 0 && (
        <Card>
          <CardHeader>
            <h3 className="text-foreground">Past Events</h3>
          </CardHeader>
          <CardContent className="space-y-3">
            {past.map((event) => (
              <div key={event.id} className="flex items-center justify-between gap-4 p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-4 min-w-0">
                  <img src={event.image} alt="" className="w-16 h-16 rounded object-cover" />
                  <div className="min-w-0">
                    <p className="text-foreground truncate">{event.title}</p>
                    <p className="text-muted-foreground text-sm">{event.date}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => setRateTarget(event)}>
                  Rate event
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <FeedbackDialog
        event={rateTarget}
        open={rateTarget !== null}
        onClose={() => setRateTarget(null)}
        onSubmitted={load}
      />
    </div>
  );
}
