import type { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#111315] text-[#F8F8F6] border-t border-white/10">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
          <div className="md:col-span-5">
            <button
              onClick={() => onNavigate('home')}
              className="font-serif text-3xl font-medium tracking-[0.22em] text-[#F8F8F6] cursor-pointer"
            >
              ESTORA
            </button>
            <p className="text-sm text-white/65 leading-relaxed max-w-sm mt-5">
              Private brokerage and architectural advisory representing singular residential estates
              across Europe and North America.
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-white/45 mb-5">
              Portfolio
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <button
                  onClick={() => onNavigate('residences')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  All Residences
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('home', 'collections')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Collections
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('submit')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Submit a Property
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-white/45 mb-5">
              Client Access
            </h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <button
                  onClick={() => onNavigate('auth')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Sign In & Register
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Dashboard
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('advisory')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Private Advisory
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-white/45 mb-5">
              Private Offices
            </h3>
            <p className="text-sm text-white/75 leading-relaxed">
              London · Zurich · Mallorca · Montecito
            </p>
            <p className="text-sm text-white/55 mt-3">advisory@estora-private.com</p>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/45">
          <p>© {new Date().getFullYear()} ESTORA Private Real Estate. All rights reserved.</p>
          <p>Portfolio preview imagery shown for illustrative presentation.</p>
        </div>
      </div>
    </footer>
  );
}
