import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Card, CardContent } from './ui/card';
import { Calendar, Clock, MapPin, Users, ArrowLeft, Building } from 'lucide-react';
import { Event } from './EventCard';
import { motion } from 'motion/react';

interface EventDetailPageProps {
  event: Event;
  onBack: () => void;
  onRegister: (event: Event) => void;
}

const typeColors = {
  Workshop: 'bg-blue-500',
  Seminar: 'bg-purple-500',
  Competition: 'bg-destructive',
  Conference: 'bg-green-500',
  Cultural: 'bg-accent',
  Sports: 'bg-orange-500'
};

export function EventDetailPage({ event, onBack, onRegister }: EventDetailPageProps) {
  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6"
        >
          <ArrowLeft className="mr-2" size={20} />
          Back to Events
        </Button>

        {/* Event Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative h-64 md:h-96 rounded-lg overflow-hidden mb-8"
        >
          <img 
            src={event.image} 
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
            <div className="p-6 text-white">
              <Badge className={`${typeColors[event.type]} text-white border-0 mb-3`}>
                {event.type}
              </Badge>
              <h1 className="text-white mb-2">{event.title}</h1>
            </div>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* Description */}
            <Card>
              <CardContent className="pt-6">
                <h2 className="text-foreground mb-4">About This Event</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  {event.description}
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  This event is a great opportunity to enhance your skills, network with peers, and gain valuable experience. 
                  Whether you're a beginner or experienced, you'll find something valuable in this {event.type.toLowerCase()}.
                </p>
              </CardContent>
            </Card>

            {/* Organizer Info */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-foreground mb-4">Organized By</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                    <Building className="text-white" size={24} />
                  </div>
                  <div>
                    <p className="text-foreground">{event.organizer}</p>
                    <p className="text-muted-foreground text-sm">Event Organizer</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Agenda/Schedule */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="text-foreground mb-4">Event Agenda</h3>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <div className="text-primary">•</div>
                    <div>
                      <p className="text-foreground">Registration & Welcome</p>
                      <p className="text-muted-foreground text-sm">Get checked in and meet fellow participants</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-primary">•</div>
                    <div>
                      <p className="text-foreground">Main Session</p>
                      <p className="text-muted-foreground text-sm">Interactive presentation and hands-on activities</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="text-primary">•</div>
                    <div>
                      <p className="text-foreground">Q&A & Networking</p>
                      <p className="text-muted-foreground text-sm">Connect with speakers and other attendees</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Event Details Card */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                <h3 className="text-foreground mb-4">Event Details</h3>
                
                <div className="flex items-start gap-3">
                  <Calendar className="text-primary mt-1" size={20} />
                  <div>
                    <p className="text-foreground">Date</p>
                    <p className="text-muted-foreground text-sm">{event.date}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="text-primary mt-1" size={20} />
                  <div>
                    <p className="text-foreground">Time</p>
                    <p className="text-muted-foreground text-sm">{event.time}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="text-primary mt-1" size={20} />
                  <div>
                    <p className="text-foreground">Venue</p>
                    <p className="text-muted-foreground text-sm">{event.venue}</p>
                  </div>
                </div>

                {event.capacity && (
                  <div className="flex items-start gap-3">
                    <Users className="text-primary mt-1" size={20} />
                    <div>
                      <p className="text-foreground">Capacity</p>
                      <p className="text-muted-foreground text-sm">
                        {event.registered || 0} / {event.capacity} registered
                      </p>
                      <div className="mt-2 bg-muted rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-secondary h-full transition-all"
                          style={{ width: `${((event.registered || 0) / event.capacity) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Registration Button */}
            <Button 
              size="lg" 
              className="w-full bg-secondary hover:bg-secondary/90"
              onClick={() => onRegister(event)}
            >
              Register Now
            </Button>

            {/* Share Card */}
            <Card>
              <CardContent className="pt-6">
                <h4 className="text-foreground mb-3">Share This Event</h4>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    Facebook
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    Twitter
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
