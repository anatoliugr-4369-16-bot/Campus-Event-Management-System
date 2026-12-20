import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { EventsPage } from './components/EventsPage';
import { EventDetailPage } from './components/EventDetailPage';
import { DashboardPage } from './components/DashboardPage';
import { LoginPage } from './components/LoginPage';
import { SignupPage } from './components/SignupPage';
import { RegistrationModal } from './components/RegistrationModal';
import { Event } from './components/EventCard';
import { Toaster, toast } from 'sonner@2.0.3';
import { useAuth } from './context/AuthContext';

type Page = 'home' | 'events' | 'dashboard' | 'about' | 'contact' | 'event-detail' | 'login' | 'signup';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);

  const { user } = useAuth();

  const handleNavigate = (page: string) => {
    setCurrentPage(page as Page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewEventDetails = (event: Event) => {
    setSelectedEvent(event);
    setCurrentPage('event-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterEvent = (event: Event) => {
    setSelectedEvent(event);
    setRegistrationModalOpen(true);
  };

  const handleCloseRegistrationModal = () => {
    setRegistrationModalOpen(false);
    // Show success toast after modal closes
    setTimeout(() => {
      if (selectedEvent) {
        toast.success(`Successfully registered for ${selectedEvent.title}!`, {
          description: 'Check your email for confirmation details.'
        });
      }
    }, 300);
  };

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
          />
        )}

        {currentPage === 'events' && (
          <EventsPage
            onViewEventDetails={handleViewEventDetails}
            onRegisterEvent={handleRegisterEvent}
          />
        )}

        {currentPage === 'event-detail' && selectedEvent && (
          <EventDetailPage
            event={selectedEvent}
            onBack={() => handleNavigate('events')}
            onRegister={handleRegisterEvent}
          />
        )}

        {/* The dashboard is only for logged-in users; others see the login form. */}
        {currentPage === 'dashboard' && user && <DashboardPage />}
        {currentPage === 'dashboard' && !user && (
          <LoginPage
            onNavigateToSignup={() => handleNavigate('signup')}
            onNavigate={handleNavigate}
          />
        )}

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
        event={selectedEvent}
        isOpen={registrationModalOpen}
        onClose={handleCloseRegistrationModal}
      />

      <Toaster position="top-right" />
    </div>
  );
}