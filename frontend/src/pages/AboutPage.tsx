import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BarChart3, CalendarCheck, CheckCircle2, ShieldCheck, Users } from 'lucide-react';
import { Button } from '../components/ui/button';
import stageImage from 'figma:asset/4a1ac4149d558fe3a4353f39cb626eee2022c633.png';
import aiImage from 'figma:asset/a4256089e0117b8891186be762b3163b6e8c6df7.png';

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55 },
};

const features = [
  { icon: CalendarCheck, color: 'bg-secondary', title: 'One-click registration', text: 'Find an approved event and save your seat. Capacity limits are enforced and you cannot register twice.' },
  { icon: ShieldCheck, color: 'bg-primary', title: 'Reviewed before publishing', text: 'An administrator checks every new event before students can see it.' },
  { icon: Users, color: 'bg-accent', title: 'Built around three roles', text: 'Students, organizers and administrators each get a dashboard with only what they need.' },
  { icon: BarChart3, color: 'bg-destructive', title: 'Feedback that counts', text: 'Attendees rate events afterwards, so organizers know what to improve.' },
];

const journeys = {
  Students: ['Create an account with your @aau.edu.et email', 'Browse and search upcoming events', 'Register and track your events on your dashboard', 'Rate the events you attended'],
  Organizers: ['Create an organizer account', 'Submit an event with a date, venue, capacity and banner', 'Wait for an administrator to approve it', 'Read the ratings and comments from attendees'],
  Administrators: ['Sign in through the private admin portal', 'Approve or reject pending events', 'Manage user roles', 'Follow activity on the analytics dashboard'],
};
type Role = keyof typeof journeys;

const team = [
  ['Anatoli Chala', 'Backend and Database'],
  ['Christian Elias', 'Analysis and Documentation'],
  ['Menal Abdulkadir', 'Quality Assurance'],
  ['Natnael Henok', 'Quality Assurance'],
  ['Ruth Tewodros', 'UI/UX and Frontend'],
  ['Selam Tewodros', 'Backend and Database'],
  ['Yordanos Bisrat', 'Project Planning'],
];

export function AboutPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [role, setRole] = useState<Role>('Students');

  return (
    <div className="min-h-screen overflow-hidden">
      {/* Hero */}
      <section className="bg-primary text-white py-20 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-block rounded-full bg-white/10 px-4 py-1 text-sm mb-5">About NU Events</span>
            <h1 className="text-4xl md:text-5xl text-white mb-5">Campus life, all in one place</h1>
            <p className="text-lg text-white/80 mb-8 max-w-lg">
              NU Events helps students discover what is happening on campus, gives organizers a simple way to publish
              events, and lets administrators keep the calendar trustworthy.
            </p>
            <Button size="lg" className="bg-white text-primary hover:bg-white/90" onClick={() => onNavigate('events')}>
              Explore events <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </motion.div>

          <motion.div
            className="relative"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <img src={stageImage} alt="A speaker on stage at a conference" className="w-full h-80 object-cover rounded-2xl shadow-2xl" />
            <motion.img
              src={aiImage}
              alt=""
              className="hidden md:block absolute -bottom-8 -left-8 h-32 w-32 object-cover rounded-2xl shadow-2xl border-4 border-white"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeUp} className="text-center mb-12">
            <h2 className="text-3xl text-primary mb-3">What you can do</h2>
            <p className="text-muted-foreground">Everything from the first announcement to the final feedback.</p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, color, title, text }, i) => (
              <motion.div key={title} {...fadeUp} transition={{ duration: 0.5, delay: i * 0.1 }}>
                <motion.div
                  whileHover={{ y: -8 }}
                  className="h-full rounded-2xl border border-border bg-white p-6 shadow-sm hover:shadow-xl transition-shadow"
                >
                  <div className={`${color} text-white h-12 w-12 rounded-xl flex items-center justify-center mb-5`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg text-primary mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted py-20 px-4">
        <motion.div {...fadeUp} className="max-w-3xl mx-auto">
          <h2 className="text-3xl text-primary text-center mb-8">How it works</h2>
          <div className="flex flex-wrap justify-center gap-2 mb-8" role="tablist">
            {(Object.keys(journeys) as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={role === r}
                onClick={() => setRole(r)}
                className={`relative rounded-full px-5 py-2 text-sm transition-colors ${role === r ? 'text-white' : 'text-primary'}`}
              >
                {role === r && <motion.span layoutId="role-pill" className="absolute inset-0 rounded-full bg-primary" />}
                <span className="relative">{r}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.ol
              key={role}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
              className="space-y-3"
            >
              {journeys[role].map((step) => (
                <li key={step} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
                  <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" />
                  <span className="text-primary">{step}</span>
                </li>
              ))}
            </motion.ol>
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Team */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div {...fadeUp} className="text-center mb-12">
            <h2 className="text-3xl text-primary mb-3">The team</h2>
            <p className="text-muted-foreground">A group project by seven software engineering students.</p>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-4">
            {team.map(([name, work], i) => (
              <motion.div key={name} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.06 }}>
                <motion.div whileHover={{ scale: 1.05 }} className="w-44 h-full rounded-2xl border border-border bg-white p-5 text-center">
                  <div className="mx-auto mb-3 h-14 w-14 rounded-full bg-primary text-white flex items-center justify-center">
                    {name.split(' ').map((part) => part[0]).join('')}
                  </div>
                  <p className="text-sm text-primary">{name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{work}</p>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
