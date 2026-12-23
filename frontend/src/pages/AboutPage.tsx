import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import stageImage from 'figma:asset/4a1ac4149d558fe3a4353f39cb626eee2022c633.png';
import codingImage from 'figma:asset/2633a0ee6be8aaa93fd719863238726659dab06b.png';
import artImage from 'figma:asset/7ea34c0abc2f5e99af66b08aa95722f462d7a032.png';
import musicImage from 'figma:asset/78775c6ae7eda49d52ed21b05011ac49e1d637bd.png';
import sportsImage from 'figma:asset/41807ca0270744c90909f69180b3b885671b8529.png';

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55 },
};

const categories = [
  { title: 'Workshops', text: 'Hands-on sessions to build new skills', image: artImage },
  { title: 'Competitions', text: 'Coding challenges and contests with prizes', image: codingImage },
  { title: 'Seminars and conferences', text: 'Talks from leaders and experts', image: stageImage },
  { title: 'Cultural nights', text: 'Music, dance and exhibitions', image: musicImage },
  { title: 'Sports', text: 'Matches and meets between departments', image: sportsImage },
];

const journeys = {
  Students: ['Create an account with your @aau.edu.et email', 'Browse and search upcoming events', 'Register and track your events on your dashboard', 'Rate the events you attended'],
  Organizers: ['Create an organizer account', 'Submit an event with a date, venue, capacity and banner', 'Wait for an administrator to approve it', 'Read the ratings and comments from attendees'],
  Administrators: ['Sign in through the private admin portal', 'Approve or reject pending events', 'Manage user roles', 'Follow activity on the analytics dashboard'],
};
type Role = keyof typeof journeys;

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
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div {...fadeUp} className="text-center mb-12">
            <h2 className="text-3xl text-primary mb-3">Something for everyone</h2>
            <p className="text-muted-foreground">Pick what you love and find your next event.</p>
          </motion.div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
            {categories.map(({ title, text, image }, i) => (
              <motion.button
                key={title}
                type="button"
                onClick={() => onNavigate('events')}
                {...fadeUp}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -8 }}
                className={`group relative h-64 overflow-hidden rounded-2xl text-left shadow-md hover:shadow-2xl ${i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}`}
              >
                <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <span className="absolute bottom-0 left-0 p-6">
                  <span className="block text-xl text-white">{title}</span>
                  <span className="block text-sm text-white/80">{text}</span>
                </span>
              </motion.button>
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

    </div>
  );
}
