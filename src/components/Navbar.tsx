import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import type { AppView } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Navbar({ currentView, onNavigate }: NavbarProps) {
  const { profile, firebaseUser } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHeroOverlay = currentView === 'home' && !scrolled && !mobileOpen;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 48);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks: { label: string; view: AppView; sectionId?: string }[] = [
    { label: 'Residences', view: 'residences' },
    { label: 'Collections', view: 'home', sectionId: 'collections' },
    { label: 'Advisory', view: 'advisory' },
    { label: 'Dashboard', view: 'dashboard' },
  ];

  const handleLinkClick = (view: AppView, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(view, sectionId);
  };

  const firstName =
    profile?.fullName?.split(' ')[0] || firebaseUser?.displayName?.split(' ')[0] || 'Account';

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
          isHeroOverlay
            ? 'bg-gradient-to-b from-[#111315]/55 to-transparent text-[#F8F8F6] border-b border-white/10'
            : 'bg-[#F8F8F6]/92 backdrop-blur-md text-[#111315] border-b border-[#E4E4E0]'
        }`}
      >
        <div className="max-w-[1320px] mx-auto px-6 md:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            onClick={() => handleLinkClick('home')}
            className="font-serif text-2xl md:text-[26px] font-medium tracking-[0.22em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8C7355]"
          >
            ESTORA
          </button>

          {/* Zone 2: 4 concise single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-[13px] font-medium tracking-[0.04em]"
          >
            {navLinks.map((item) => {
              const isActive =
                currentView === item.view && !item.sectionId;
              return (
                <button
                  key={item.label}
                  onClick={() => handleLinkClick(item.view, item.sectionId)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isHeroOverlay
                      ? isActive
                        ? 'text-white'
                        : 'text-white/85 hover:text-white'
                      : isActive
                        ? 'text-[#111315]'
                        : 'text-[#5A5E63] hover:text-[#111315]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className={`absolute left-0 right-0 -bottom-0.5 h-px ${
                        isHeroOverlay ? 'bg-white' : 'bg-[#8C7355]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => handleLinkClick(firebaseUser ? 'dashboard' : 'auth')}
              className={`hidden md:inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium tracking-[0.08em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isHeroOverlay
                  ? 'bg-[#F8F8F6] text-[#111315] hover:bg-white'
                  : 'bg-[#111315] text-[#F8F8F6] hover:bg-[#26292E]'
              }`}
            >
              {firebaseUser ? firstName : 'Sign In'}
            </button>

            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 -mr-2 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-16 z-30 bg-[#F8F8F6] border-b border-[#E4E4E0] shadow-lg md:hidden"
          >
            <nav className="flex flex-col px-6 py-6 gap-1">
              {navLinks.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleLinkClick(item.view, item.sectionId)}
                  className="text-left py-3.5 text-base font-medium text-[#111315] border-b border-[#E4E4E0]/70 last:border-b-0 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => handleLinkClick(firebaseUser ? 'dashboard' : 'auth')}
                className="mt-4 w-full py-3.5 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.08em] uppercase cursor-pointer"
              >
                {firebaseUser ? `Open ${firstName}'s Dashboard` : 'Sign In'}
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
