import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import logoImage from 'figma:asset/07ae1e7eb1275b962076dfe8cc82d4d3ebc90fd7.png';

interface SignupPageProps {
  onNavigateToLogin: () => void;
  onNavigate: (page: string) => void;
}

export function SignupPage({ onNavigateToLogin, onNavigate }: SignupPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'student' | 'organizer'>('student');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { signup } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (role === 'student' && !email.trim().toLowerCase().endsWith('@aau.edu.et')) {
      setError('Students must sign up with an @aau.edu.et email address.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await signup({ name: fullName.trim(), email: email.trim(), password, role });
      toast.success(`Account created. Welcome, ${user.name}!`);
      onNavigate('dashboard');
    } catch (err: any) {
      setError(err.message || 'Could not create the account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E6F3FF] to-[#FFFFFF] flex flex-col">
      {/* Header with Logo and Nav */}
      <div className="p-4 sm:p-6 flex justify-between items-center">
        <img src={logoImage} alt="NU Events" className="h-10 sm:h-12" />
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
            <h1 className="text-primary text-center mb-8">Create Your Account</h1>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Label htmlFor="fullName" className="text-primary">Full Name:</Label>
                <Input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="mt-2 bg-white/80 border-none"
                  placeholder="Enter your full name"
                />
              </div>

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
                  placeholder={role === 'student' ? 'name@aau.edu.et' : 'Enter your email'}
                />
                {role === 'student' && (
                  <p className="text-xs text-primary/70 mt-1">Students sign up with their AAU email.</p>
                )}
              </div>

              <div>
                <Label className="text-primary">I am a:</Label>
                <div className="mt-2 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
                  {(['student', 'organizer'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      role="radio"
                      aria-checked={role === r}
                      onClick={() => setRole(r)}
                      className={`rounded-full py-3 capitalize transition-colors ${
                        role === r ? 'bg-primary text-white' : 'bg-white/80 text-primary hover:bg-white'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="password" className="text-primary">Create Password:</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-2 bg-white/80 border-none"
                  placeholder="Create a password"
                />
              </div>

              <div>
                <Label htmlFor="confirmPassword" className="text-primary">Confirm Password:</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="mt-2 bg-white/80 border-none"
                  placeholder="Confirm your password"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-destructive text-center">{error}</p>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#B8C5D6] hover:bg-[#A0B0C5] text-primary rounded-full py-6 mt-8"
              >
                {submitting ? 'Creating account…' : 'Sign Up'}
              </Button>

              <p className="text-center text-primary text-sm mt-4">
                Already have an account?{' '}
                <button 
                  type="button" 
                  onClick={onNavigateToLogin}
                  className="text-secondary hover:underline"
                >
                  login
                </button>
              </p>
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
