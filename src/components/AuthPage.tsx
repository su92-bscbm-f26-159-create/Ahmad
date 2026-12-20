import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, ShieldCheck } from 'lucide-react';
import { ESTORA_IMAGES } from '../lib/data';
import { parseFriendlyFirebaseError } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import type { AppView } from '../types';
import { SafeImage } from './SafeImage';

interface AuthPageProps {
  onSuccess: () => void;
  onNavigate: (view: AppView) => void;
}

export function AuthPage({ onSuccess, onNavigate }: AuthPageProps) {
  const { signInWithGoogle, isLoadingAuth, firebaseUser, profile } = useAuth();
  const { notify } = useToast();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<'buyer' | 'seller'>('buyer');
  const [errorMessage, setErrorMessage] = useState('');

  const handleAuthenticate = async () => {
    setErrorMessage('');
    try {
      const account = await signInWithGoogle(selectedRole);
      if (account) {
        notify(
          'success',
          mode === 'register' ? 'Welcome to ESTORA' : 'Signed in',
          `Authenticated as ${account.fullName} (${account.role}).`
        );
        onSuccess();
      } else {
        setErrorMessage(
          'A verified Google account email is required to access ESTORA dashboards.'
        );
      }
    } catch (error) {
      const friendly = parseFriendlyFirebaseError(error);
      setErrorMessage(friendly);
      notify('error', 'Authentication incomplete', friendly);
    }
  };

  if (firebaseUser && profile) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center px-6 pt-24 pb-16">
        <div className="max-w-md w-full bg-white border border-[#E4E4E0] p-10 text-center">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8C7355]">
            Active Session
          </p>
          <h1 className="font-serif text-3xl text-[#111315] mt-3">{profile.fullName}</h1>
          <p className="text-sm text-[#5A5E63] mt-1">{profile.email}</p>
          <p className="text-xs text-[#5A5E63] mt-2 capitalize">Role: {profile.role}</p>
          <button
            onClick={() => onNavigate('dashboard')}
            className="mt-8 w-full py-3.5 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer"
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8F8F6]">
      {/* Left Cinematic Architectural Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#111315] overflow-hidden flex-col justify-between p-12">
        <SafeImage
          src={ESTORA_IMAGES.alpineChalet}
          alt="Luxury alpine sanctuary"
          fallbackTitle="ESTORA"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111315]/90 via-[#111315]/30 to-[#111315]/55" />

        <div className="relative z-10">
          <button
            onClick={() => onNavigate('home')}
            className="font-serif text-2xl tracking-[0.22em] text-[#F8F8F6] cursor-pointer"
          >
            ESTORA
          </button>
        </div>

        <div className="relative z-10 max-w-md">
          <p className="font-serif text-4xl leading-[1.12] text-[#F8F8F6]">
            Discreet access to singular estates worldwide.
          </p>
          <p className="text-sm text-white/75 leading-relaxed mt-4">
            Manage saved shortlists, arrange private viewings, or submit architectural mandates
            under one verified private client account.
          </p>
        </div>
      </div>

      {/* Right Authentication Panel */}
      <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-12 lg:px-20 pt-28 lg:pt-16 pb-16">
        <div className="max-w-md w-full mx-auto">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase text-[#5A5E63] hover:text-[#111315] transition-colors mb-10 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return Home
          </button>

          {/* Segmented Mode Tabs */}
          <div className="flex items-center gap-6 border-b border-[#E4E4E0] mb-8">
            <button
              onClick={() => {
                setMode('login');
                setErrorMessage('');
              }}
              className={`relative pb-3 text-xs font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                mode === 'login' ? 'text-[#111315]' : 'text-[#5A5E63] hover:text-[#111315]'
              }`}
            >
              Sign In
              {mode === 'login' && (
                <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#8C7355]" />
              )}
            </button>
            <button
              onClick={() => {
                setMode('register');
                setErrorMessage('');
              }}
              className={`relative pb-3 text-xs font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                mode === 'register' ? 'text-[#111315]' : 'text-[#5A5E63] hover:text-[#111315]'
              }`}
            >
              Register Account
              {mode === 'register' && (
                <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#8C7355]" />
              )}
            </button>
          </div>

          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="font-serif text-[38px] leading-[1.1] text-[#111315]">
              {mode === 'login' ? 'Client Sign In' : 'Create Private Account'}
            </h1>
            <p className="text-sm text-[#5A5E63] leading-relaxed mt-3">
              {mode === 'login'
                ? 'Access your Buyer, Seller, or Advisory Dashboard using verified Google authentication.'
                : 'Select your primary account role below, then verify your identity with Google to begin.'}
            </p>

            {/* Role Selector on Register */}
            {mode === 'register' && (
              <div className="mt-8 grid grid-cols-2 gap-3">
                {[
                  {
                    id: 'buyer' as const,
                    title: 'Buyer Account',
                    desc: 'Shortlist residences and request private viewings.',
                  },
                  {
                    id: 'seller' as const,
                    title: 'Seller Account',
                    desc: 'Submit mandates and manage incoming inquiries.',
                  },
                ].map((opt) => {
                  const active = selectedRole === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedRole(opt.id)}
                      className={`p-4 border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-white border-[#111315]'
                          : 'bg-[#F2F2EE]/60 border-[#E4E4E0] hover:border-[#8C7355]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#111315]">{opt.title}</span>
                        {active && <Check className="w-4 h-4 text-[#8C7355]" />}
                      </div>
                      <p className="text-xs text-[#5A5E63] leading-relaxed mt-1.5">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {errorMessage && (
              <div className="mt-6 p-3.5 bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
                {errorMessage}
              </div>
            )}

            <button
              onClick={handleAuthenticate}
              disabled={isLoadingAuth}
              className="mt-8 w-full h-12 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#F8F8F6"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#D6D3CD"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#B8B3AA"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                />
                <path
                  fill="#F8F8F6"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {isLoadingAuth
                ? 'Verifying Account...'
                : mode === 'login'
                  ? 'Continue with Google'
                  : `Register as ${selectedRole === 'seller' ? 'Seller' : 'Buyer'}`}
            </button>

            <div className="mt-8 pt-6 border-t border-[#E4E4E0] flex items-start gap-3 text-xs text-[#5A5E63] leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-[#8C7355] shrink-0 mt-0.5" strokeWidth={1.6} />
              <p>
                Authentication uses verified Google OAuth credentials with zero stored passwords.
                Administrator access is assigned strictly by platform governance.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
