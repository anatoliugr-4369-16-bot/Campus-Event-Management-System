import { LogOut } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Toaster } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { AdminLoginPage } from './AdminLoginPage';
import { DashboardPage } from './DashboardPage';

/** Everything under /admin: the admin sign-in, then the admin area. */
export function AdminPortal() {
  const { user, logout } = useAuth();

  if (!user || user.role !== 'admin') {
    return (
      <>
        <AdminLoginPage onSuccess={() => undefined} />
        <Toaster position="bottom-right" />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <span>Admin portal</span>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/80 hidden sm:inline">{user.name}</span>
            <Button
              variant="outline"
              size="sm"
              className="bg-transparent text-white border-white/40 hover:bg-white/10 hover:text-white"
              onClick={logout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>
      <DashboardPage />
      <Toaster position="bottom-right" />
    </div>
  );
}
