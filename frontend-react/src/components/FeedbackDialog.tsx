import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { api } from '../lib/api';

interface FeedbackDialogProps {
  event: { id: string; title: string } | null;
  open: boolean;
  onClose: () => void;
  onSubmitted?: () => void;
}

/** Students rate an event they attended (POST /api/feedback/:eventId). */
export function FeedbackDialog({ event, open, onClose, onSubmitted }: FeedbackDialogProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setRating(0);
      setComment('');
      setError('');
    }
  }, [open]);

  if (!event) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1) {
      setError('Please choose a rating from 1 to 5 stars.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post(`/feedback/${event.id}`, { rating, comment: comment.trim() || undefined });
      toast.success('Thanks for your feedback!');
      onSubmitted?.();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Could not submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Rate this event</DialogTitle>
          <DialogDescription>How was {event.title}?</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4 mt-2">
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                onClick={() => setRating(n)}
                className="p-1"
              >
                <Star
                  size={32}
                  className={n <= rating ? 'fill-accent text-accent' : 'text-muted-foreground/40'}
                />
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="fb-comment">Comment (optional)</Label>
            <Textarea
              id="fb-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What did you like? What could be better?"
            />
          </div>

          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

          <div className="flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="flex-1 bg-secondary hover:bg-secondary/90">
              {submitting ? 'Sending…' : 'Submit'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
