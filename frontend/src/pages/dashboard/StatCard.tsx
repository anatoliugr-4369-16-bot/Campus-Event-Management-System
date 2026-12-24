import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/card';

const tones = {
  secondary: { bg: 'bg-secondary/10', text: 'text-secondary' },
  accent: { bg: 'bg-accent/20', text: 'text-accent-foreground' },
  destructive: { bg: 'bg-destructive/10', text: 'text-destructive' },
  green: { bg: 'bg-green-500/10', text: 'text-green-500' },
} as const;

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: keyof typeof tones;
  onClick?: () => void;
}

export function StatCard({ label, value, icon: Icon, tone = 'secondary', onClick }: StatCardProps) {
  return (
    <Card
      {...(onClick && {
        role: 'button',
        tabIndex: 0,
        onClick,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        },
        className: 'cursor-pointer transition hover:-translate-y-1 hover:shadow-lg',
      })}
    >
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">{label}</p>
            <h3 className="text-foreground mt-1">{value}</h3>
          </div>
          <div className={`w-12 h-12 ${tones[tone].bg} rounded-full flex items-center justify-center`}>
            <Icon className={tones[tone].text} size={24} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Card>
      <CardContent className="py-8 text-center">
        <p className="text-destructive mb-4">{message}</p>
        <button className="underline text-secondary" onClick={onRetry}>
          Try again
        </button>
      </CardContent>
    </Card>
  );
}

export function openEvent(id: string) {
  window.location.hash = `event/${id}`;
}
