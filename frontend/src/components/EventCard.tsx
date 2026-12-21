import { Card, CardContent, CardFooter, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, MapPin, Clock, Users, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { Event, typeColors } from '../lib/events';
import { useAuth } from '../context/AuthContext';

// Re-exported so existing imports from './EventCard' keep working.
export type { Event };

interface EventCardProps {
  event: Event;
  onViewDetails?: (event: Event) => void;
  onRegister?: (event: Event) => void;
}

/** Label + disabled state of the register button for the current user. */
export function registerState(event: Event, isRegistered: boolean) {
  if (isRegistered) return { label: 'Registered', disabled: true };
  if (event.isPast) return { label: 'Ended', disabled: true };
  if (event.capacity && (event.registered ?? 0) >= event.capacity) return { label: 'Full', disabled: true };
  return { label: 'Register', disabled: false };
}

export function EventCard({ event, onViewDetails, onRegister }: EventCardProps) {
  const { registeredIds } = useAuth();
  const state = registerState(event, registeredIds.has(event.id));

  return (
    <motion.div whileHover={{ y: -8 }} transition={{ duration: 0.2 }}>
      <Card className="h-full overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
        <div className="relative h-48 overflow-hidden">
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-full object-cover transition-transform hover:scale-110 duration-300"
          />
          <Badge className={`absolute top-3 right-3 ${typeColors[event.type]} text-white border-0`}>
            {event.type}
          </Badge>
        </div>

        <CardHeader>
          <h3 className="text-foreground">{event.title}</h3>
        </CardHeader>

        <CardContent className="space-y-3">
          <p className="text-muted-foreground line-clamp-2">{event.description}</p>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar size={16} />
              <span className="text-sm">{event.date}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock size={16} />
              <span className="text-sm">{event.time}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin size={16} />
              <span className="text-sm">{event.venue}</span>
            </div>
            {event.capacity ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users size={16} />
                <span className="text-sm">
                  {event.registered || 0}/{event.capacity} registered
                </span>
              </div>
            ) : null}
            {event.feedbackCount > 0 && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Star size={16} className="fill-accent text-accent" />
                <span className="text-sm">
                  {event.averageRating.toFixed(1)} ({event.feedbackCount} rating{event.feedbackCount === 1 ? '' : 's'})
                </span>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="gap-2">
          <Button variant="outline" className="flex-1" onClick={() => onViewDetails?.(event)}>
            Details
          </Button>
          <Button
            className="flex-1 bg-[rgb(25,64,99)] hover:bg-secondary/90"
            disabled={state.disabled}
            onClick={() => onRegister?.(event)}
          >
            {state.label}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
