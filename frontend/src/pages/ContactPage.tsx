import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bug, CalendarPlus, ChevronDown, Github, Mail, Send } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { CONTACT_EMAIL, REPO_URL } from '../lib/site';

const faqs = [
  ['Who can register for events?', 'Students with an @aau.edu.et email address. Create an account, open an event and press Register.'],
  ['How do I publish an event?', 'Create an organizer account and submit the event from your dashboard. It appears once an administrator approves it.'],
  ['Why can I not see my event yet?', 'New events stay private while they wait for review. Your dashboard shows whether each one is pending, approved or rejected.'],
  ['When can I rate an event?', 'After it has taken place, if you were registered for it. Open your dashboard and choose "Rate event".'],
];

export function ContactPage() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState<number | null>(0);

  // No mail server is involved: the form opens a pre-filled draft that the visitor sends themselves.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = (value: string) => encodeURIComponent(value.trim());
    const url = CONTACT_EMAIL
      ? `mailto:${CONTACT_EMAIL}?subject=${q(subject)}&body=${q(message)}`
      : `${REPO_URL}/issues/new?title=${q(subject)}&body=${q(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const cards = [
    ...(CONTACT_EMAIL ? [{ icon: Mail, title: 'Email us', text: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` }] : []),
    { icon: Bug, title: 'Report a problem', text: 'Open an issue on GitHub', href: `${REPO_URL}/issues` },
    { icon: Github, title: 'Source code', text: 'See how NU Events is built', href: REPO_URL },
    { icon: CalendarPlus, title: 'Organize an event', text: 'Sign up as an organizer', href: '#signup' },
  ];

  return (
    <div className="min-h-screen overflow-hidden">
      <section className="bg-primary text-white text-center px-4 py-20">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="text-4xl md:text-5xl text-white mb-4">Get in touch</h1>
          <p className="text-lg text-white/80">A question, a bug or an idea? We would like to hear it.</p>
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16 grid lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 space-y-4">
          {cards.map(({ icon: Icon, title, text, href }, i) => (
            <motion.div key={title} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.1 }}>
              <motion.a
                whileHover={{ x: 8 }}
                href={href}
                {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="flex items-center gap-4 rounded-2xl border border-border bg-white p-5 shadow-sm hover:shadow-lg transition-shadow"
              >
                <span className="h-12 w-12 shrink-0 rounded-xl bg-secondary text-white flex items-center justify-center">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0">
                  <span className="block text-primary">{title}</span>
                  <span className="block text-sm text-muted-foreground truncate">{text}</span>
                </span>
              </motion.a>
            </motion.div>
          ))}
        </div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="lg:col-span-3 rounded-2xl border border-border bg-white p-6 md:p-8 shadow-xl space-y-5"
        >
          <h2 className="text-2xl text-primary">Send a message</h2>
          <div>
            <Label htmlFor="contact-subject">Subject</Label>
            <Input id="contact-subject" className="mt-2" value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={100} required />
          </div>
          <div>
            <Label htmlFor="contact-message">Message</Label>
            <Textarea id="contact-message" className="mt-2" rows={6} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1500} required />
          </div>
          <Button type="submit" size="lg" className="w-full">
            <Send className="h-4 w-4 mr-2" />
            {CONTACT_EMAIL ? 'Open in your email app' : 'Continue on GitHub'}
          </Button>
          <p className="text-xs text-muted-foreground text-center">
            {CONTACT_EMAIL
              ? 'This opens a draft in your email app for you to send.'
              : 'This opens a draft GitHub issue. Issues are public, so leave out personal details.'}
          </p>
        </motion.form>
      </section>

      <section className="bg-muted px-4 py-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl text-primary text-center mb-8">Frequently asked questions</h2>
          <div className="space-y-3">
            {faqs.map(([question, answer], i) => (
              <motion.div
                key={question}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-xl bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left text-primary"
                >
                  {question}
                  <motion.span animate={{ rotate: open === i ? 180 : 0 }}>
                    <ChevronDown className="h-5 w-5" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <p className="px-5 pb-5 text-muted-foreground">{answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
