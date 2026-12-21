import { motion } from "motion/react";
import { Badge } from "../components/ui/badge";
import { useAuth } from "../context/AuthContext";
import { StudentDashboard } from "../components/dashboard/StudentDashboard";
import { OrganizerDashboard } from "../components/dashboard/OrganizerDashboard";
import { AdminDashboard } from "../components/dashboard/AdminDashboard";

interface DashboardPageProps {
  onNavigate: (page: string) => void;
}

const subtitles = {
  student: "Your registrations and past events",
  organizer: "Create events and track how they are doing",
  admin: "Review events and manage users",
} as const;

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="min-h-screen py-8 px-4 bg-muted">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="text-foreground">Welcome, {user.name}</h1>
            <Badge variant="outline" className="capitalize">
              {user.role}
            </Badge>
          </div>
          <p className="text-muted-foreground">{subtitles[user.role]}</p>
        </motion.div>

        {user.role === "student" && <StudentDashboard onNavigate={onNavigate} />}
        {user.role === "organizer" && <OrganizerDashboard />}
        {user.role === "admin" && <AdminDashboard />}
      </div>
    </div>
  );
}
