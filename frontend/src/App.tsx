import { motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { EventsPage } from './pages/EventsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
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
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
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
            onCreateAccount={() => handleNavigate('signup')}
            loggedIn={!!user}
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

        {currentPage === 'about' && <AboutPage onNavigate={handleNavigate} />}

        {currentPage === 'contact' && <ContactPage />}
        </motion.div>
      </main>

      {currentPage !== 'login' && currentPage !== 'signup' && <Footer onNavigate={handleNavigate} />}
      
      <RegistrationModal
        event={registerTarget}
        isOpen={registerTarget !== null}
        onClose={() => setRegisterTarget(null)}
        onRegistered={handleRegistered}
      />

      <Toaster position="bottom-right" />
    </div>
  );
}