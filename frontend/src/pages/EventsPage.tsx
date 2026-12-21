import { useState } from 'react';
import { EventCard, Event } from '../components/EventCard';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Search } from 'lucide-react';
import { EventsSkeleton, EventsError } from '../components/EventsState';
import { motion } from 'motion/react';

interface EventsPageProps {
  onViewEventDetails: (event: Event) => void;
  onRegisterEvent: (event: Event) => void;
  events: Event[];
  loading: boolean;
  error: string | null;
  onReload: () => void;
}

export function EventsPage({ onViewEventDetails, onRegisterEvent, events, loading, error, onReload }: EventsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [showPast, setShowPast] = useState(false);

  const filteredEvents = events.filter(event => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = event.title.toLowerCase().includes(q) ||
                         event.description.toLowerCase().includes(q) ||
                         event.venue.toLowerCase().includes(q);
    const matchesType = selectedType === 'all' || event.type === selectedType;
    const matchesTime = showPast || !event.isPast;
    return matchesSearch && matchesType && matchesTime;
  });

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-foreground mb-4">All Events</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Explore all the exciting events happening on campus
          </p>
        </motion.div>

        {/* Search & Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white rounded-lg shadow-md p-6 mb-8"
        >
          <div className="grid md:grid-cols-2 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <Input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Type Filter */}
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Workshop">Workshop</SelectItem>
                <SelectItem value="Seminar">Seminar</SelectItem>
                <SelectItem value="Competition">Competition</SelectItem>
                <SelectItem value="Conference">Conference</SelectItem>
                <SelectItem value="Cultural">Cultural</SelectItem>
                <SelectItem value="Sports">Sports</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-muted-foreground">
            <span>
              Showing {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''}
            </span>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={showPast}
                onChange={(e) => setShowPast(e.target.checked)}
              />
              Include past events
            </label>
          </div>
        </motion.div>

        {/* Events Grid */}
        {loading ? (
          <EventsSkeleton count={6} />
        ) : error ? (
          <EventsError message={error} onRetry={onReload} />
        ) : filteredEvents.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
              >
                <EventCard 
                  event={event}
                  onViewDetails={onViewEventDetails}
                  onRegister={onRegisterEvent}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No events found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
