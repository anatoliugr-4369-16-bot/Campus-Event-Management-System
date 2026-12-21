import { Calendar, ShieldCheck, Users, BarChart3 } from 'lucide-react';

const features = [
  { icon: Calendar, title: 'Easy registration', text: 'Students browse approved events and register in a couple of clicks, with capacity limits enforced.' },
  { icon: Users, title: 'Three roles', text: 'Students register and rate events, organizers create and manage them, admins review everything.' },
  { icon: ShieldCheck, title: 'Approval workflow', text: 'Every new event is reviewed by an administrator before it becomes visible to students.' },
  { icon: BarChart3, title: 'Feedback and analytics', text: 'Attendees rate events after they end, and organizers and admins see the results at a glance.' },
];

export function AboutPage() {
  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-foreground mb-6">About AAU Events</h1>
        <p className="text-muted-foreground mb-4">
          AAU Events is a campus event management system: one place where students find and join events,
          organizers publish them, and administrators keep everything in order.
        </p>
        <p className="text-muted-foreground mb-10">
          It started as a group project by seven software engineering students and is built with React,
          Node.js, Express and MongoDB.
        </p>

        <h3 className="text-foreground mb-4">What it does</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-border bg-white p-5">
              <Icon className="h-6 w-6 text-primary mb-3" />
              <h4 className="text-foreground mb-1">{title}</h4>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
