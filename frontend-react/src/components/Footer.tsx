import logoImage from 'figma:asset/07ae1e7eb1275b962076dfe8cc82d4d3ebc90fd7.png';

interface FooterProps {
  onNavigate: (page: string) => void;
}

const links = [
  { label: 'Home', page: 'home' },
  { label: 'Events', page: 'events' },
  { label: 'About', page: 'about' },
  { label: 'Contact', page: 'contact' },
];

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-primary text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <img src={logoImage} alt="NU Events" className="h-12" />
            <p className="text-white/80 max-w-sm">
              Your one-stop platform for discovering and managing campus events.
            </p>
          </div>

          <nav aria-label="Footer">
            <h3 className="mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              {links.map((l) => (
                <li key={l.page}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(l.page);
                      window.scrollTo({ top: 0 });
                    }}
                    className="text-white/80 hover:text-white transition-colors"
                  >
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="border-t border-white/20 mt-8 pt-8 text-center text-white/60">
          <p>&copy; {new Date().getFullYear()} NU Events. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
