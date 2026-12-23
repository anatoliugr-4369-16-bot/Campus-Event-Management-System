import { motion } from 'motion/react';
import { ArrowUp, Github } from 'lucide-react';
import logoImage from 'figma:asset/07ae1e7eb1275b962076dfe8cc82d4d3ebc90fd7.png';
import { REPO_URL } from '../lib/site';

interface FooterProps {
  onNavigate: (page: string) => void;
}

const columns = [
  { title: 'Explore', links: [['Home', 'home'], ['Events', 'events'], ['About', 'about'], ['Contact', 'contact']] },
  { title: 'Get started', links: [['Log in', 'login'], ['Create account', 'signup'], ['My dashboard', 'dashboard']] },
];

export function Footer({ onNavigate }: FooterProps) {
  const go = (page: string) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-primary text-white mt-20">
      <div className="h-1 bg-gradient-to-r from-secondary via-accent to-destructive" />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
      >
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <span className="inline-block rounded-xl bg-white px-3 py-2 mb-5">
              <img src={logoImage} alt="NU Events" className="h-10" />
            </span>
            <p className="text-white/70 max-w-sm mb-6">
              Discover, join and organize campus events. Every event is reviewed before it goes public.
            </p>
            <motion.a
              whileHover={{ scale: 1.05 }}
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
            >
              <Github className="h-4 w-4" /> View on GitHub
            </motion.a>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h3 className="mb-4 text-white">{column.title}</h3>
              <ul className="space-y-3">
                {column.links.map(([label, page]) => (
                  <li key={page}>
                    <motion.button type="button" whileHover={{ x: 6 }} onClick={() => go(page)} className="text-white/70 hover:text-white transition-colors">
                      {label}
                    </motion.button>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/60">
          <p>&copy; {new Date().getFullYear()} NU Events. Released under the MIT License.</p>
          <motion.button
            type="button"
            whileHover={{ y: -3 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2 hover:text-white"
          >
            Back to top <ArrowUp className="h-4 w-4" />
          </motion.button>
        </div>
      </motion.div>
    </footer>
  );
}
