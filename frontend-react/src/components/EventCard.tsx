import { Card, CardContent, CardFooter, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, MapPin, Clock, Users } from 'lucide-react';
import { motion } from 'motion/react';

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  type: 'Workshop' | 'Seminar' | 'Competition' | 'Conference' | 'Cultural' | 'Sports';
  image: string;
  organizer: string;
  capacity?: number;
  registered?: number;
}

interface EventCardProps {
  event: Event;
  onViewDetails?: (event: Event) => void;
  onRegister?: (event: Event) => void;
}

const typeColors = {
  Workshop: 'bg-blue-500',
  Seminar: 'bg-purple-500',
  Competition: 'bg-destructive',
  Conference: 'bg-green-500',
  Cultural: 'bg-accent',
  Sports: 'bg-orange-500'
};

export function EventCard({ event, onViewDetails, onRegister }: EventCardProps) {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="h-full overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
        <div className="relative h-48 overflow-hidden">
          <img 
            src={event.image} 
            alt={event.title}
            className="w-full h-full object-cover transition-transform hover:scale-110 duration-300"
          />
          <Badge 
            className={`absolute top-3 right-3 ${typeColors[event.type]} text-white border-0`}
          >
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
            {event.capacity && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users size={16} />
                <span className="text-sm">
                  {event.registered || 0}/{event.capacity} registered
                </span>
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="gap-2">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => onViewDetails?.(event)}
          >
            Details
          </Button>
          <Button 
            className="flex-1 bg-[rgb(25,64,99)] hover:bg-secondary/90"
            onClick={() => onRegister?.(event)}
          >
            Register
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
