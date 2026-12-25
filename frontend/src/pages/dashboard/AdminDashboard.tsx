import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, Calendar, CheckCircle2, LayoutDashboard, ShieldCheck, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { api } from '../../lib/api';
import { Event, mapEvent } from '../../lib/events';
import { Role, User, useAuth } from '../../context/AuthContext';
import { StatCard, DashboardError } from './StatCard';

interface Stats {
  totalUsers: number;
  totalEvents: number;
  pendingEvents: number;
  approvedEvents: number;
  rejectedEvents: number;
  pendingOrganizers: number;
}

interface AdminUser extends Omit<User, 'id'> {
  _id: string;
}

const sections = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'organizers', label: 'Organizers', icon: ShieldCheck },
  { id: 'users', label: 'Users', icon: Users },
] as const;

type Section = (typeof sections)[number]['id'];

// The section lives in the URL (/admin#users), so a refresh keeps your place.
function readSection(): Section {
  const name = window.location.hash.slice(1);
  return sections.find((s) => s.id === name)?.id ?? 'overview';
}

const barColors = ['bg-secondary', 'bg-accent', 'bg-destructive', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 'bg-slate-500'];

function Bars({ rows, total }: { rows: [string, number][]; total: number }) {
  if (total === 0) return <p className="text-sm text-muted-foreground">No data yet.</p>;
  return (
    <div className="space-y-3">
      {rows.map(([label, count], i) => {
        const pct = Math.round((count / total) * 100);
        return (
          <div key={label} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">{label}</span>
              <span className="text-foreground">
                {count} ({pct}%)
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className={`${barColors[i % barColors.length]} h-full rounded-full`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EventDetails({ event }: { event: Event & { organizerEmail?: string } }) {
  return (
    <div className="w-full space-y-3 rounded-lg bg-white p-4 text-sm">
      <img src={event.image} alt={`Cover of ${event.title}`} className="max-h-64 rounded-lg object-contain" />
      <p className="text-foreground whitespace-pre-wrap break-words">{event.description}</p>
      <p className="text-muted-foreground">
        {event.type} · {event.date} at {event.time} · {event.venue} · Capacity: {event.capacity ?? 'unlimited'}
      </p>
      <p className="text-muted-foreground break-all">
        Organizer: {event.organizer} {event.organizerEmail && `(${event.organizerEmail})`}
      </p>
    </div>
  );
}

export function AdminDashboard() {
  const { user: me } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [events, setEvents] = useState<(Event & { organizerEmail?: string })[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const [filter, setFilter] = useState<'all' | 'approved'>('all');

  const [section, setSection] = useState<Section>(readSection);
  useEffect(() => {
    const onHashChange = () => setSection(readSection());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const goTo = (id: Section) => {
    window.location.hash = id;
  };
  const showEvents = (status: 'all' | 'approved') => {
    setFilter(status);
    goTo('events');
  };

  const load = useCallback(async () => {
    setError(null);
    try {
      const [s, ev, us] = await Promise.all([
        api.get<Stats>('/admin/stats'),
        api.get<any[]>('/events/admin/all'),
        api.get<AdminUser[]>('/admin/users'),
      ]);
      setStats(s);
      setEvents(ev.map((e) => ({ ...mapEvent(e), organizerEmail: e.createdBy?.email })));
      setUsers(us);
    } catch (e: any) {
      setError(e.message || 'Could not load the admin dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const review = async (event: Event, action: 'approve' | 'reject') => {
    setBusyId(event.id);
    try {
      await api.patch(`/events/admin/${action}/${event.id}`);
      toast.success(action === 'approve' ? `Approved "${event.title}"` : `Rejected "${event.title}"`);
      await load();
    } catch (e: any) {
      toast.error(e.message || 'Action failed');
    } finally {
      setBusyId(null);
    }
  };

  const changeRole = async (u: AdminUser, role: Role) => {
    setBusyId(u._id);
    try {
      await api.put(`/admin/users/${u._id}/role`, { role });
      setUsers((list) => list.map((x) => (x._id === u._id ? { ...x, role, verified: false } : x)));
      setStats(await api.get<Stats>('/admin/stats'));
      toast.success(`${u.name} is now ${role}`);
    } catch (e: any) {
      toast.error(e.message || 'Could not change the role');
    } finally {
      setBusyId(null);
    }
  };

  const verifyOrganizer = async (u: AdminUser, verified: boolean) => {
    setBusyId(u._id);
    try {
      await api.patch(`/admin/organizers/${u._id}/verify`, { verified });
      toast.success(verified ? `${u.name} is now verified` : `Removed verification from ${u.name}`);
      await load();
    } catch (e: any) {
      toast.error(e.message || 'Action failed');
    } finally {
      setBusyId(null);
    }
  };

  const organizers = users
    .filter((u) => u.role === 'organizer')
    .sort((a, b) => Number(!!a.verified) - Number(!!b.verified));
  const waiting: Partial<Record<Section, number>> = {
    events: stats?.pendingEvents,
    organizers: stats?.pendingOrganizers,
  };
  const pending = events.filter((e) => e.status === 'pending');

  const categoryRows = useMemo(() => {
    const counts = new Map<string, number>();
    events.forEach((e) => counts.set(e.type, (counts.get(e.type) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [events]);

  const roleRows = useMemo(() => {
    const counts = new Map<string, number>();
    users.forEach((u) => counts.set(u.role, (counts.get(u.role) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [users]);

  if (error) return <DashboardError message={error} onRetry={load} />;

  return (
    <div className="grid gap-6 md:grid-cols-[13rem_minmax(0,1fr)] md:items-start">
      <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto rounded-lg bg-white p-2 shadow-sm md:sticky md:top-4 md:flex-col">
        {sections.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={section === id ? 'page' : undefined}
            onClick={() => {
              if (id === 'events') setFilter('all');
              goTo(id);
            }}
            className={`flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
              section === id ? 'bg-primary text-white' : 'text-foreground hover:bg-muted'
            }`}
          >
            <Icon size={18} />
            {label}
            {!!waiting[id] && (
              <span className="ml-auto rounded-full bg-destructive px-2 text-xs text-white">{waiting[id]}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="min-w-0 space-y-6">
        {section === 'overview' && (
          <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard label="Total Events" value={loading || !stats ? '–' : stats.totalEvents} icon={Calendar} onClick={() => showEvents('all')} />
            <StatCard label="Total Users" value={loading || !stats ? '–' : stats.totalUsers} icon={Users} tone="accent" onClick={() => goTo('users')} />
            <StatCard label="Pending Events" value={loading || !stats ? '–' : stats.pendingEvents} icon={Bell} tone="destructive" onClick={() => goTo('events')} />
            <StatCard label="Approved Events" value={loading || !stats ? '–' : stats.approvedEvents} icon={CheckCircle2} tone="green" onClick={() => showEvents('approved')} />
            <StatCard label="Organizers to Verify" value={loading || !stats ? '–' : stats.pendingOrganizers} icon={ShieldCheck} tone="destructive" onClick={() => goTo('organizers')} />
          </div>

          <Card>
            <CardHeader>
              <h3 className="text-foreground">Analytics Overview</h3>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-foreground mb-3">Events by Category</h4>
                  <Bars rows={categoryRows} total={events.length} />
                </div>
                <div>
                  <h4 className="text-foreground mb-3">Users by Role</h4>
                  <Bars rows={roleRows} total={users.length} />
                </div>
              </div>
            </CardContent>
          </Card>
          </>
        )}
        {section === 'events' && (
          <>
          <Card id="admin-pending">
            <CardHeader>
              <h3 className="text-foreground">Events Pending Approval</h3>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-20 w-full" />
              ) : pending.length === 0 ? (
                <p className="text-center text-muted-foreground py-6">Nothing is waiting for review.</p>
              ) : (
                <div className="space-y-3">
                  {pending.map((event) => (
                    <div key={event.id} className="flex flex-wrap items-center justify-between gap-4 p-4 bg-muted rounded-lg">
                      <div className="flex items-center gap-4 min-w-0">
                        <img src={event.image} alt="" className="w-16 h-16 rounded object-cover" />
                        <div className="min-w-0">
                          <p className="text-foreground truncate">{event.title}</p>
                          <p className="text-muted-foreground text-sm">
                            {event.date} · {event.venue}
                          </p>
                          <p className="text-muted-foreground text-sm">Submitted by {event.organizer}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          aria-expanded={openId === event.id}
                          onClick={() => setOpenId(openId === event.id ? null : event.id)}
                        >
                          {openId === event.id ? 'Hide details' : 'View details'}
                        </Button>
                        <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600"
                          disabled={busyId === event.id}
                          onClick={() => review(event, 'approve')}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive"
                          disabled={busyId === event.id}
                          onClick={() => review(event, 'reject')}
                        >
                          Reject
                        </Button>
                      </div>
                      {openId === event.id && <EventDetails event={event} />}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card id="admin-events">
            <CardHeader>
              <h3 className="text-foreground">{filter === 'all' ? 'All Events' : 'Approved Events'}</h3>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <div className="space-y-3">
                  {events
                    .filter((e) => filter === 'all' || e.status === 'approved')
                    .map((event) => {
                      const key = `all-${event.id}`;
                      return (
                        <div key={event.id} className="flex flex-wrap items-center justify-between gap-4 p-4 bg-muted rounded-lg">
                          <div className="min-w-0">
                            <p className="text-foreground truncate">{event.title}</p>
                            <p className="text-muted-foreground text-sm">
                              {event.date} · {event.venue}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">
                              {event.registered ?? 0}
                              {event.capacity ? `/${event.capacity}` : ''} registered
                            </Badge>
                            <Badge variant="outline">{event.status}</Badge>
                            <Button
                              variant="outline"
                              size="sm"
                              aria-expanded={openId === key}
                              onClick={() => setOpenId(openId === key ? null : key)}
                            >
                              {openId === key ? 'Hide details' : 'View details'}
                            </Button>
                          </div>
                          {openId === key && <EventDetails event={event} />}
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
          </>
        )}
        {section === 'organizers' && (
          <>
          <Card>
            <CardHeader>
              <h3 className="text-foreground">Organizer Verification</h3>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-20 w-full" />
              ) : organizers.length === 0 ? (
                <p className="text-center text-muted-foreground py-6">No organizer accounts yet.</p>
              ) : (
                <div className="space-y-3">
                  {organizers.map((u) => (
                    <div key={u._id} className="flex flex-wrap items-center justify-between gap-4 p-4 bg-muted rounded-lg">
                      <div className="min-w-0">
                        <p className="text-foreground truncate">{u.name}</p>
                        <p className="text-muted-foreground text-sm break-all">{u.email}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={`${u.verified ? 'bg-green-500' : 'bg-orange-500'} text-white border-0`}>
                          {u.verified ? 'Verified' : 'Waiting'}
                        </Badge>
                        <Button
                          size="sm"
                          variant={u.verified ? 'outline' : 'default'}
                          className={u.verified ? 'text-destructive' : 'bg-green-500 hover:bg-green-600'}
                          disabled={busyId === u._id}
                          onClick={() => verifyOrganizer(u, !u.verified)}
                        >
                          {u.verified ? 'Remove' : 'Verify'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          </>
        )}
        {section === 'users' && (
          <>
          <Card id="admin-users">
            <CardHeader>
              <h3 className="text-foreground">Users</h3>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="w-44">Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => {
                    const isMe = u._id === me?.id;
                    return (
                      <TableRow key={u._id}>
                        <TableCell>
                          {u.name} {isMe && <Badge variant="outline">You</Badge>}
                        </TableCell>
                        <TableCell className="text-muted-foreground">{u.email}</TableCell>
                        <TableCell>
                          <Select
                            value={u.role}
                            disabled={isMe || busyId === u._id}
                            onValueChange={(role) => changeRole(u, role as Role)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="student">Student</SelectItem>
                              <SelectItem value="organizer">Organizer</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          </>
        )}
      </div>
    </div>
  );
}
