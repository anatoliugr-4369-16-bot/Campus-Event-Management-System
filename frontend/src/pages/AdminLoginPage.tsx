import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useAuth } from '../context/AuthContext';
import { PasswordInput } from '../components/PasswordInput';

interface AdminLoginPageProps {
  /** Called after a successful admin login. */
  onSuccess: () => void;
}

/**
 * Separate sign-in for administrators, served at /admin.
 * It is not linked from anywhere on the public site, and it only accepts
 * accounts with the admin role. (The backend enforces the role on every
 * admin API call too, so hiding the page is never the only protection.)
 */
export function AdminLoginPage({ onSuccess }: AdminLoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password, 'admin');
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Could not log in');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 shadow-xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <ShieldCheck className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-primary">Admin portal</h1>
          <p className="text-muted-foreground text-sm mt-1">Authorised administrators only</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="admin-email">Email</Label>
            <Input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="admin-password">Password</Label>
            <PasswordInput
              id="admin-password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive text-center">
              {error}
            </p>
          )}

          <Button type="submit" disabled={submitting} className="w-full bg-primary hover:bg-primary/90 py-6">
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p className="text-center text-sm mt-6">
          <a href="/" className="text-muted-foreground hover:text-primary">
            ← Back to the main site
          </a>
        </p>
      </div>
    </div>
  );
}
