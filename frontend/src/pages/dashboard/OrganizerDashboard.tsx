import { useCallback, useEffect, useState } from 'react';
import { Calendar, Clock, Star, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../components/ui/dialog';
import { api } from '../../lib/api';
import { EVENT_TYPES, Event, EventStatus, mapEvent, timeAgo } from '../../lib/events';
import { StatCard, DashboardError, openEvent } from './StatCard';

const CATEGORIES = EVENT_TYPES.filter((t) => t !== 'Other');

const statusBadge: Record<EventStatus, { label: string; className: string }> = {
  pending: { label: 'Pending approval', className: 'bg-orange-500' },
  approved: { label: 'Approved', className: 'bg-green-500' },
  rejected: { label: 'Rejected', className: 'bg-destructive' },
};

const emptyForm = { title: '', category: 'Workshop', date: '', time: '', venue: '', capacity: '', description: '' };

function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export function OrganizerDashboard() {
  const [events, setEvents] = useState<Event[]>([]);
  // null until the server has told us whether an admin approved this account
  const [verified, setVerified] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState(emptyForm);
  const [image, setImage] = useState<File | null>(null);
  const [imageSource, setImageSource] = useState<'file' | 'link'>('file');
  const [imageLink, setImageLink] = useState('');
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);
  const [feedbackTarget, setFeedbackTarget] = useState<Event | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<any[]>('/events/my');
      setEvents(data.map(mapEvent).reverse());
    } catch (e: any) {
      setError(e.message || 'Could not load your events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const checkApproval = () =>
      api
        .get<{ verified: boolean }>('/auth/me')
        .then((me) => setVerified(me.verified))
        .catch(() => {});
    checkApproval();
    // Pick up new registrations when the organizer comes back to this tab.
    const refresh = () => {
      checkApproval();
      api
        .get<any[]>('/events/my')
        .then((data) => setEvents(data.map(mapEvent).reverse()))
        .catch(() => {});
    };
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [load]);

  const set = (key: keyof typeof emptyForm) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const createEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const startsAt = new Date(`${form.date}T${form.time}`);
    if (Number.isNaN(startsAt.getTime())) {
      setFormError('Please choose a date and a time.');
      return;
    }
    if (startsAt.getTime() < Date.now()) {
      setFormError('The event must start in the future.');
      return;
    }
    if (imageSource === 'link' && imageLink.trim() && !imageLink.trim().startsWith('https://')) {
      setFormError('The image link must start with https://');
      return;
    }
    if (imageSource === 'file' && image && image.size > 5 * 1024 * 1024) {
      setFormError('The image must be 5 MB or smaller.');
      return;
    }

    const body = new FormData();
    body.append('title', form.title.trim());
    body.append('description', form.description.trim());
    body.append('date', startsAt.toISOString());
    body.append('location', form.venue.trim());
    body.append('category', form.category);
    body.append('capacity', form.capacity || '0');
    if (imageSource === 'file' && image) body.append('image', image);
    if (imageSource === 'link' && imageLink.trim()) body.append('imageUrl', imageLink.trim());

    setCreating(true);
    try {
      await api.postForm('/events', body);
      toast.success('Event submitted. It will be public once an admin approves it.');
      setForm(emptyForm);
      setImage(null);
      setImageLink('');
      load();
    } catch (err: any) {
      setFormError(err.message || 'Could not create the event');
    } finally {
      setCreating(false);
    }
  };

  const deleteEvent = async () => {
    if (!deleteTarget) return;
    try {
      await api.del(`/events/${deleteTarget.id}`);
      toast.success('Event deleted');
      setEvents((list) => list.filter((e) => e.id !== deleteTarget.id));
    } catch (err: any) {
      toast.error(err.message || 'Could not delete the event');
    } finally {
      setDeleteTarget(null);
    }
  };

  const active = events.filter((e) => e.status === 'approved' && !e.isPast).length;
  const pending = events.filter((e) => e.status === 'pending').length;
  const registrations = events.reduce((sum, e) => sum + (e.registered ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <StatCard label="Active Events" value={loading ? '–' : active} icon={Calendar} />
        <StatCard label="Total Registrations" value={loading ? '–' : registrations} icon={Users} tone="accent" />
        <StatCard label="Awaiting Approval" value={loading ? '–' : pending} icon={Clock} tone="destructive" />
      </div>

      {verified === false && (
        <Card role="status" className="border-orange-500">
          <CardContent className="pt-6">
            <p className="text-foreground">Your organizer account is waiting for admin approval.</p>
            <p className="text-muted-foreground text-sm">You can create events once an admin has verified you.</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <h3 className="text-foreground">Create New Event</h3>
        </CardHeader>
        <CardContent>
          <form onSubmit={createEvent} className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ev-title">Event Title</Label>
              <Input id="ev-title" required value={form.title} onChange={(e) => set('title')(e.target.value)} placeholder="Enter event title" />
            </div>
            <div className="space-y-2">
              <Label>Event Type</Label>
              <Select value={form.category} onValueChange={set('category')}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ev-date">Date</Label>
              <Input id="ev-date" type="date" required min={todayISO()} value={form.date} onChange={(e) => set('date')(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ev-time">Time</Label>
              <Input id="ev-time" type="time" required value={form.time} onChange={(e) => set('time')(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ev-venue">Venue</Label>
              <Input id="ev-venue" required value={form.venue} onChange={(e) => set('venue')(e.target.value)} placeholder="Enter venue" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ev-cap">Capacity (leave empty for unlimited)</Label>
              <Input id="ev-cap" type="number" min={0} value={form.capacity} onChange={(e) => set('capacity')(e.target.value)} placeholder="Max attendees" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="ev-desc">Description</Label>
              <Textarea id="ev-desc" required rows={3} value={form.description} onChange={(e) => set('description')(e.target.value)} placeholder="Event description" />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="ev-img">Cover image (optional)</Label>
              <div className="flex gap-2">
                {(['file', 'link'] as const).map((source) => (
                  <Button
                    key={source}
                    type="button"
                    size="sm"
                    variant={imageSource === source ? 'default' : 'outline'}
                    aria-pressed={imageSource === source}
                    onClick={() => {
                      setImageSource(source);
                      setImage(null);
                    }}
                  >
                    {source === 'file' ? 'Upload from PC' : 'Image link'}
                  </Button>
                ))}
              </div>
              {imageSource === 'file' ? (
                <>
                  <Input
                    key="file"
                    id="ev-img"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setImage(e.target.files?.[0] ?? null)}
                  />
                  <p className="text-xs text-muted-foreground">JPG, PNG or WebP, max 5 MB</p>
                </>
              ) : (
                <>
                  <Input
                    key="link"
                    id="ev-img"
                    type="url"
                    maxLength={2000}
                    value={imageLink}
                    onChange={(e) => setImageLink(e.target.value)}
                    placeholder="https://example.com/picture.jpg"
                  />
                  <p className="text-xs text-muted-foreground">Use a direct link to a picture, starting with https://</p>
                  {imageLink.startsWith('https://') && (
                    <img src={imageLink} alt="Preview of the linked cover" className="h-32 rounded-lg object-cover" />
                  )}
                </>
              )}
            </div>
            {formError && (
              <p role="alert" className="md:col-span-2 text-sm text-destructive">
                {formError}
              </p>
            )}
            <div className="md:col-span-2">
              <Button type="submit" disabled={creating || verified === false} className="w-full bg-secondary hover:bg-secondary/90">
                {creating ? 'Submitting…' : 'Submit Event for Approval'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-foreground">My Events</h3>
        </CardHeader>
        <CardContent>
          {error ? (
            <DashboardError message={error} onRetry={load} />
          ) : loading ? (
            <Skeleton className="h-24 w-full" />
          ) : events.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">You have not created any events yet.</p>
          ) : (
            <div className="space-y-3">
              {events.map((event) => (
                <div key={event.id} className="flex flex-wrap items-center justify-between gap-4 p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-4 min-w-0">
                    <img src={event.image} alt="" className="w-16 h-16 rounded object-cover" />
                    <div className="min-w-0">
                      <p className="text-foreground truncate">{event.title}</p>
                      <p className="text-muted-foreground text-sm">
                        {event.date} · {event.venue}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <Badge variant="outline">
                          {event.registered ?? 0}
                          {event.capacity ? `/${event.capacity}` : ''} registered
                        </Badge>
                        {event.capacity &&
                          ((event.registered ?? 0) >= event.capacity ? (
                            <Badge className="bg-destructive text-white border-0">Full</Badge>
                          ) : (
                            <Badge variant="outline">{event.capacity - (event.registered ?? 0)} {event.capacity - (event.registered ?? 0) === 1 ? 'seat' : 'seats'} left</Badge>
                          ))}
                        <Badge className={`${statusBadge[event.status].className} text-white border-0`}>
                          {statusBadge[event.status].label}
                        </Badge>
                        {event.feedbackCount > 0 && (
                          <Badge variant="outline" className="gap-1">
                            <Star size={12} className="fill-accent text-accent" />
                            {event.averageRating.toFixed(1)}
                          </Badge>
                        )}
                      </div>
                      {event.capacity && (
                        <div
                          role="progressbar"
                          aria-label={`Seats filled for ${event.title}`}
                          aria-valuemin={0}
                          aria-valuemax={event.capacity}
                          aria-valuenow={event.registered ?? 0}
                          className="mt-2 h-2 w-56 max-w-full overflow-hidden rounded-full bg-white"
                        >
                          <div
                            className={`h-full ${(event.registered ?? 0) >= event.capacity ? 'bg-destructive' : 'bg-secondary'}`}
                            style={{ width: `${Math.min(100, ((event.registered ?? 0) / event.capacity) * 100)}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {event.status === 'approved' && (
                      <Button variant="outline" size="sm" onClick={() => openEvent(event.id)}>
                        View
                      </Button>
                    )}
                    {event.isPast && event.status === 'approved' && (
                      <Button variant="outline" size="sm" onClick={() => setFeedbackTarget(event)}>
                        Feedback
                      </Button>
                    )}
                    <Button variant="outline" size="sm" className="text-destructive" onClick={() => setDeleteTarget(event)}>
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>
              "{deleteTarget?.title}" will be removed permanently. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={deleteEvent}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <FeedbackViewer event={feedbackTarget} onClose={() => setFeedbackTarget(null)} />
    </div>
  );
}

interface FeedbackItem {
  rating: number;
  comment?: string;
  createdAt: string;
  user?: { name: string };
}

function FeedbackViewer({ event, onClose }: { event: Event | null; onClose: () => void }) {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!event) return;
    setLoading(true);
    setError('');
    api
      .get<{ feedbacks: FeedbackItem[] }>(`/feedback/event/${event.id}`)
      .then((res) => setItems(res.feedbacks))
      .catch((e) => setError(e.message || 'Could not load feedback'))
      .finally(() => setLoading(false));
  }, [event]);

  return (
    <Dialog open={event !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Feedback</DialogTitle>
          <DialogDescription>{event?.title}</DialogDescription>
        </DialogHeader>
        <div className="max-h-96 overflow-y-auto space-y-3">
          {loading && <Skeleton className="h-16 w-full" />}
          {error && <p className="text-sm text-destructive">{error}</p>}
          {!loading && !error && items.length === 0 && (
            <p className="text-muted-foreground text-sm">No feedback yet.</p>
          )}
          {items.map((f, i) => (
            <div key={i} className="p-3 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={16} className={n <= f.rating ? 'fill-accent text-accent' : 'text-muted-foreground/40'} />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">{timeAgo(f.createdAt)}</span>
              </div>
              {f.comment && <p className="text-sm text-foreground mt-2">{f.comment}</p>}
              <p className="text-xs text-muted-foreground mt-1">{f.user?.name || 'Student'}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
