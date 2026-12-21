import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import logoImage from 'figma:asset/07ae1e7eb1275b962076dfe8cc82d4d3ebc90fd7.png';

interface LoginPageProps {
  onNavigateToSignup: () => void;
  onNavigate: (page: string) => void;
}

export function LoginPage({ onNavigateToSignup, onNavigate }: LoginPageProps) {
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
      const user = await login(email.trim(), password);
      toast.success(`Welcome back, ${user.name}!`);
      onNavigate('dashboard');
    } catch (err: any) {
      setError(err.message || 'Could not log in');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E6F3FF] to-[#FFFFFF] flex flex-col">
      {/* Header with Logo and Nav */}
      <div className="p-4 sm:p-6 flex justify-between items-center">
        <img src={logoImage} alt="NU Events" className="h-10 sm:h-12 mix-blend-multiply opacity-90" />
        <nav className="flex gap-4 sm:gap-6">
          <button onClick={() => onNavigate('home')} className="text-primary hover:text-secondary transition-colors">Home</button>
          <button onClick={() => onNavigate('events')} className="text-primary hover:text-secondary transition-colors">Events</button>
          <button onClick={() => onNavigate('about')} className="text-primary hover:text-secondary transition-colors">About</button>
          <button onClick={() => onNavigate('contact')} className="text-primary hover:text-secondary transition-colors">Help</button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="bg-white/40 backdrop-blur-sm rounded-3xl p-8 sm:p-12 shadow-lg">
            <div className="text-center mb-8">
              <h2 className="text-primary mb-2">welcome back!</h2>
              <h1 className="text-primary">login to your account</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="email" className="text-primary">Email:</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-2 bg-white/80 border-none"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <Label htmlFor="password" className="text-primary">Password:</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-2 bg-white/80 border-none"
                  placeholder="Enter your password"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-destructive text-center">{error}</p>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#B8C5D6] hover:bg-[#A0B0C5] text-primary rounded-full py-6"
              >
                {submitting ? 'Logging in…' : 'Login'}
              </Button>

              <div className="text-center space-y-2">
                <p className="text-primary text-sm">
                  Don't have an account yet?{' '}
                  <button 
                    type="button" 
                    onClick={onNavigateToSignup}
                    className="text-secondary hover:underline"
                  >
                    Sign Up
                  </button>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="p-4 sm:p-6 text-center text-primary/60 text-sm">
        <div className="flex flex-wrap justify-center gap-3 mb-2">
          <a href="#" className="hover:text-primary">Contact site</a>
          <span>📧</span>
          <span>💬</span>
          <a href="#" className="hover:text-primary">@NU_edu.et</a>
        </div>
        <p>©2024 nuevents.com, All rights reserved</p>
      </footer>
    </div>
  );
}