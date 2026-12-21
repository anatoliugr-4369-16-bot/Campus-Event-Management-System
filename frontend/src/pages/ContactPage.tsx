import { Mail, MessageSquare } from 'lucide-react';
import { Button } from '../components/ui/button';

// Set these in frontend/.env (see .env.example). Nothing here is hard-coded contact info.
const REPO_URL = import.meta.env.VITE_REPO_URL as string | undefined;
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL as string | undefined;

export function ContactPage() {
  const issuesUrl = REPO_URL ? `${REPO_URL.replace(/\/$/, '')}/issues` : undefined;

  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-foreground mb-6">Contact</h1>
        <p className="text-muted-foreground mb-8">
          Found a bug, have an idea, or want to organize an event on the platform? Get in touch.
        </p>

        <div className="space-y-4">
          {CONTACT_EMAIL && (
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white p-5">
              <div className="flex items-center gap-3">
                <Mail className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-foreground">Email</p>
                  <p className="text-sm text-muted-foreground">{CONTACT_EMAIL}</p>
                </div>
              </div>
              <Button asChild variant="outline">
                <a href={`mailto:${CONTACT_EMAIL}`}>Write an email</a>
              </Button>
            </div>
          )}

          {issuesUrl && (
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white p-5">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-foreground">Report a problem or suggest a feature</p>
                  <p className="text-sm text-muted-foreground">Open an issue on GitHub</p>
                </div>
              </div>
              <Button asChild variant="outline">
                <a href={issuesUrl} target="_blank" rel="noopener noreferrer">Open issues</a>
              </Button>
            </div>
          )}

          {!CONTACT_EMAIL && !issuesUrl && (
            <p className="text-muted-foreground">
              Contact details have not been configured for this deployment yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
