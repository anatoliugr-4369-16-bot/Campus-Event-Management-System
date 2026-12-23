import { motion } from 'motion/react';
import { Facebook, Instagram, Linkedin, Send } from 'lucide-react';

const socials = [
  { name: 'Telegram', icon: Send },
  { name: 'Instagram', icon: Instagram },
  { name: 'Facebook', icon: Facebook },
  { name: 'LinkedIn', icon: Linkedin },
];

// Icons only for now. Turn each one into a link once the accounts exist.
export function SocialIcons({ className }: { className: string }) {
  return (
    <ul className="flex gap-3">
      {socials.map(({ name, icon: Icon }) => (
        <motion.li key={name} whileHover={{ y: -4, scale: 1.1 }} title={name} className={`h-11 w-11 rounded-full flex items-center justify-center ${className}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
          <span className="sr-only">{name}</span>
        </motion.li>
      ))}
    </ul>
  );
}
