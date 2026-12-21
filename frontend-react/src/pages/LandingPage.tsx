import image_6bf5998b59446fc0e14a044b2bf8013e0749093a from 'figma:asset/6bf5998b59446fc0e14a044b2bf8013e0749093a.png';
import image_616c4ebdbca1316178a1c3957df4fd1958327482 from 'figma:asset/616c4ebdbca1316178a1c3957df4fd1958327482.png';
import { Button } from '../components/ui/button';
import { EventCard } from '../components/EventCard';
import { Calendar, ShieldCheck, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { Event } from '../components/EventCard';
import { EventsSkeleton, EventsError } from '../components/EventsState';

interface LandingPageProps {
  onNavigateToEvents: () => void;
  onViewEventDetails: (event: Event) => void;
  onRegisterEvent: (event: Event) => void;
  events: Event[];
  loading: boolean;
  error: string | null;
  onReload: () => void;
  onCreateAccount: () => void;
  /** Hide the sign-up call to action when someone is already logged in. */
  loggedIn: boolean;
}

export function LandingPage({ onNavigateToEvents, onViewEventDetails, onRegisterEvent, events, loading, error, onReload, onCreateAccount, loggedIn }: LandingPageProps) {
  const upcomingEvents = events.filter((e) => !e.isPast).slice(0, 3);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-white text-primary py-20 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <h1 className="text-primary text-4xl md:text-5xl lg:text-6xl">
              Discover Campus Events Effortlessly
            </h1>
            <p className="text-primary/90 text-lg md:text-xl">
              Browse, Register, and Stay Updated on All Campus Events
            </p>
            <Button 
              size="lg" 
              className="bg-primary text-white hover:bg-primary/90"
              onClick={onNavigateToEvents}
            >
              Explore Events
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hidden md:block"
          >
            <img 
              src={image_6bf5998b59446fc0e14a044b2bf8013e0749093a}
              alt="Students at campus event"
              className="rounded-lg shadow-2xl"
            />
          </motion.div>
        </div>
      </section>

      {/* Upcoming Events Section */}
      <section className="py-16 px-4 bg-muted">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-foreground mb-4">Upcoming Events</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Don't miss out on these exciting events happening soon on campus
            </p>
          </motion.div>

          {loading ? (
            <EventsSkeleton />
          ) : error ? (
            <EventsError message={error} onRetry={onReload} />
          ) : upcomingEvents.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No upcoming events yet. Check back soon!
            </p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingEvents.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <EventCard
                    event={event}
                    onViewDetails={onViewEventDetails}
                    onRegister={onRegisterEvent}
                  />
                </motion.div>
              ))}
            </div>
          )}

          <div className="text-center mt-8">
            <Button 
              variant="outline" 
              size="lg"
              onClick={onNavigateToEvents}
            >
              View All Events
            </Button>
          </div>
        </div>
      </section>

      {/* Why NU Events Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2 className="text-foreground mb-4">Why NU Events?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Your comprehensive solution for managing campus life
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Calendar,
                title: 'Easy Registration',
                description: 'Register for events with just a few clicks. No hassle, no paperwork.',
                color: 'bg-secondary'
              },
              {
                icon: ShieldCheck,
                title: 'Reviewed Events',
                description: 'Every event is checked by an administrator before it appears, so you see only approved events.',
                color: 'bg-accent'
              },
              {
                icon: Star,
                title: 'Ratings & Feedback',
                description: 'Rate the events you attended and help organizers make the next one better.',
                color: 'bg-destructive'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-lg p-8 shadow-lg text-center hover:shadow-xl transition-shadow"
              >
                <div className={`${feature.color} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <feature.icon className="text-white" size={32} />
                </div>
                <h3 className="text-foreground mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-[#FFFFFF]">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-primary mb-4">Ready to Get Started?</h2>
            <p className="text-primary/80 mb-8 text-lg">
              Create an account to register for events, or browse what is coming up on campus.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!loggedIn && (
                <Button
                  size="lg"
                  className="bg-white text-primary hover:bg-white/90 border border-primary/20"
                  onClick={onCreateAccount}
                >
                  Create Account
                </Button>
              )}
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white text-white hover:bg-white/10 bg-[rgb(25,64,99)]"
                onClick={onNavigateToEvents}
              >
                Browse Events
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}