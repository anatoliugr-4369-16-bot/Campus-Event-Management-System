import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { EventsPage } from './components/EventsPage';
import { EventDetailPage } from './components/EventDetailPage';
import { DashboardPage } from './components/DashboardPage';
import { LoginPage } from './components/LoginPage';
import { SignupPage } from './components/SignupPage';
import { RegistrationModal } from './components/RegistrationModal';
import { EventsSkeleton } from './components/EventsState';
import { Button } from './components/ui/button';
import { Event } from './components/EventCard';
import { useEvents } from './hooks/useEvents';
import { useAuth } from './context/AuthContext';
import { Toaster, toast } from 'sonner@2.0.3';

type Page = 'home' | 'events' | 'dashboard' | 'about' | 'contact' | 'event-detail' | 'login' | 'signup';
const PAGES: Page[] = ['home', 'events', 'dashboard', 'about', 'contact', 'login', 'signup'];

// The current page lives in the URL hash (#events, #event/<id>), so the
// browser's back button and a page refresh both work.
function readRoute(): { page: Page; eventId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [name, id] = raw.split('/');
  if (name === 'event' && id) return { page: 'event-detail', eventId: id };
  return { page: PAGES.includes(name as Page) ? (name as Page) : 'home', eventId: null };
}

export default function App() {
  const [route, setRoute] = useState(readRoute);
  const [registerTarget, setRegisterTarget] = useState<Event | null>(null);
  const { events, loading, error, reload } = useEvents();
  const { user, refreshRegistrations } = useAuth();

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readRoute());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Refetch the public list whenever the user lands on a page that shows it,
  // so newly approved events appear without a full page refresh.
  useEffect(() => {
    if (['home', 'events'].includes(route.page) || route.eventId) reload();
  }, [route.page, route.eventId, reload]);

  const handleNavigate = useCallback((page: string) => {
    window.location.hash = page === 'home' ? '' : page;
    if (page === 'home') setRoute({ page: 'home', eventId: null });
  }, []);

  const handleViewEventDetails = (event: Event) => {
    window.location.hash = `event/${event.id}`;
  };

  const handleRegisterEvent = (event: Event) => {
    if (!user) {
      toast.info('Please log in to register for events.');
      handleNavigate('login');
      return;
    }
    if (user.role !== 'student') {
      toast.error('Only student accounts can register for events.');
      return;
    }
    setRegisterTarget(event);
  };

  const handleRegistered = (event: Event) => {
    refreshRegistrations();
    reload();
    toast.success(`Successfully registered for ${event.title}!`);
  };

  const selectedEvent = route.eventId ? events.find((e) => e.id === route.eventId) ?? null : null;
  const currentPage = route.page;

  return (
    <div className="min-h-screen flex flex-col">
      {currentPage !== 'login' && currentPage !== 'signup' && (
        <Navbar onNavigate={handleNavigate} currentPage={currentPage} />
      )}
      
      <main className="flex-1">
        {currentPage === 'login' && (
          <LoginPage
            onNavigateToSignup={() => handleNavigate('signup')}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'signup' && (
          <SignupPage
            onNavigateToLogin={() => handleNavigate('login')}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'home' && (
          <LandingPage
            onNavigateToEvents={() => handleNavigate('events')}
            onViewEventDetails={handleViewEventDetails}
            onRegisterEvent={handleRegisterEvent}
            events={events}
            loading={loading}
            error={error}
            onReload={reload}
          />
        )}

        {currentPage === 'events' && (
          <EventsPage
            onViewEventDetails={handleViewEventDetails}
            onRegisterEvent={handleRegisterEvent}
            events={events}
            loading={loading}
            error={error}
            onReload={reload}
          />
        )}

        {currentPage === 'event-detail' && selectedEvent && (
          <EventDetailPage
            event={selectedEvent}
            onBack={() => handleNavigate('events')}
            onRegister={handleRegisterEvent}
          />
        )}

        {currentPage === 'event-detail' && !selectedEvent && (
          <div className="min-h-screen py-16 px-4">
            <div className="max-w-5xl mx-auto text-center">
              {loading ? (
                <EventsSkeleton count={1} />
              ) : (
                <>
                  <h1 className="text-foreground mb-3">Event not found</h1>
                  <p className="text-muted-foreground mb-6">
                    This event does not exist or is not public yet.
                  </p>
                  <Button onClick={() => handleNavigate('events')}>Back to Events</Button>
                </>
              )}
            </div>
          </div>
        )}

        {currentPage === 'dashboard' &&
          (user ? (
            <DashboardPage onNavigate={handleNavigate} />
          ) : (
            <div className="min-h-screen py-16 px-4 text-center">
              <h1 className="text-foreground mb-3">Please log in</h1>
              <p className="text-muted-foreground mb-6">Log in to see your dashboard.</p>
              <Button onClick={() => handleNavigate('login')}>Go to Login</Button>
            </div>
          ))}

        {currentPage === 'about' && (
          <div className="min-h-screen py-16 px-4">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-foreground mb-6">About NU Events</h1>
              <div className="prose max-w-none">
                <p className="text-muted-foreground mb-4">
                  NU Events is your comprehensive platform for discovering and managing all campus events
                  at AAU university. Our mission is to create a centralized hub where students, organizers,
                  and administrators can seamlessly interact with campus activities.
                </p>
                <p className="text-muted-foreground mb-4">
                  Whether you're looking to attend workshops, participate in competitions, or organize
                  your own events, NU Events makes it easy and efficient.
                </p>
                <h3 className="text-foreground mt-8 mb-4">Our Features</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Easy event registration and management</li>
                  <li>• Real-time notifications and updates</li>
                  <li>• Centralized calendar view</li>
                  <li>• Multi-role support (Student, Organizer, Admin)</li>
                  <li>• Detailed event analytics</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {currentPage === 'contact' && (
          <div className="min-h-screen py-16 px-4">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-foreground mb-6">Contact Us</h1>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-foreground mb-4">Get in Touch</h3>
                  <p className="text-muted-foreground mb-6">
                    Have questions or feedback? We'd love to hear from you!
                  </p>
                  <div className="space-y-3 text-muted-foreground">
                    <p><strong className="text-foreground">Email:</strong> events@nu.com</p>
                    <p><strong className="text-foreground">Office:</strong> Main Building, Room 201</p>
                  </div>
                </div>
                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="text-foreground mb-4">Send us a message</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    This is a demo form. In production, this would connect to a backend service.
                  </p>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Your Name"
                      className="w-full px-4 py-2 border border-border rounded-md"
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      className="w-full px-4 py-2 border border-border rounded-md"
                    />
                    <textarea
                      placeholder="Your Message"
                      rows={4}
                      className="w-full px-4 py-2 border border-border rounded-md"
                    />
                    <button className="w-full bg-secondary text-white py-2 rounded-md hover:bg-secondary/90 transition-colors">
                      Send Message
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {currentPage !== 'login' && currentPage !== 'signup' && <Footer />}
      
      <RegistrationModal
        event={registerTarget}
        isOpen={registerTarget !== null}
        onClose={() => setRegisterTarget(null)}
        onRegistered={handleRegistered}
      />

      <Toaster position="top-right" />
    </div>
  );
}