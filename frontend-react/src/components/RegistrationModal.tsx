import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Event } from './EventCard';
import { CheckCircle2, Calendar, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

interface RegistrationModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  /** Called after the backend confirmed the registration. */
  onRegistered: (event: Event) => void;
}

export function RegistrationModal({ event, isOpen, onClose, onRegistered }: RegistrationModalProps) {
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // Fresh state every time the dialog opens.
  useEffect(() => {
    if (isOpen) {
      setSubmitting(false);
      setDone(false);
      setError('');
    }
  }, [isOpen]);

  if (!event || !user) return null;

  const confirm = async () => {
    setSubmitting(true);
    setError('');
    try {
      await api.post(`/registrations/${event.id}`);
      setDone(true);
      onRegistered(event);
      setTimeout(onClose, 1800);
    } catch (err: any) {
      setError(err.message || 'Could not register for this event');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DialogHeader>
                <DialogTitle>Register for Event</DialogTitle>
                <DialogDescription>Confirm your registration for {event.title}.</DialogDescription>
              </DialogHeader>

              <div className="mt-4 space-y-3 rounded-lg bg-muted p-4 text-sm">
                <div className="flex items-center gap-2 text-foreground">
                  <Calendar size={16} className="text-primary" />
                  {event.date} · {event.time}
                </div>
                <div className="flex items-center gap-2 text-foreground">
                  <MapPin size={16} className="text-primary" />
                  {event.venue}
                </div>
                <div className="border-t pt-3 text-muted-foreground">
                  Registering as <span className="text-foreground">{user.name}</span> ({user.email})
                </div>
              </div>

              {error && (
                <p role="alert" className="mt-3 text-sm text-destructive">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={confirm}
                  disabled={submitting}
                  className="flex-1 bg-secondary hover:bg-secondary/90"
                >
                  {submitting ? 'Registering…' : 'Confirm Registration'}
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="py-8 text-center"
            >
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', duration: 0.5 }}>
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
              </motion.div>
              <h3 className="text-foreground mb-2">Registration Successful!</h3>
              <p className="text-muted-foreground">You're registered for {event.title}.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
