import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Bookmark, Calendar, Check, MapPin } from 'lucide-react';
import { formatArea, formatCurrency } from '../lib/data';
import { createInquiry } from '../lib/repository';
import { parseFriendlyFirebaseError } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { FIELD_LIMITS, type AppView, type PropertyRecord } from '../types';
import { SafeImage } from './SafeImage';

interface PropertyDetailPageProps {
  property: PropertyRecord;
  isSaved: boolean;
  onToggleSave: (property: PropertyRecord) => void;
  onBack: () => void;
  onNavigate: (view: AppView) => void;
  onInquiryCreated?: () => void;
}

export function PropertyDetailPage({
  property,
  isSaved,
  onToggleSave,
  onBack,
  onNavigate,
  onInquiryCreated,
}: PropertyDetailPageProps) {
  const { firebaseUser, profile } = useAuth();
  const { notify } = useToast();

  const gallery =
    property.galleryImages && property.galleryImages.length > 0
      ? property.galleryImages
      : [property.imageUrl];

  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!firebaseUser || !profile) {
      notify('info', 'Sign in required', 'Please sign in to request a private viewing.');
      onNavigate('auth');
      return;
    }

    const trimmed = message.trim();
    if (trimmed.length < FIELD_LIMITS.INQUIRY_MESSAGE_MIN) {
      setFormError(`Please include at least ${FIELD_LIMITS.INQUIRY_MESSAGE_MIN} characters in your message.`);
      return;
    }

    if (property.isPreview) {
      setSubmitted(true);
      notify(
        'info',
        'Portfolio preview inquiry noted',
        'To enable live viewing requests for this showcase residence, publish the portfolio from the Admin Dashboard.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await createInquiry({
        property,
        buyer: {
          uid: firebaseUser.uid,
          fullName: profile.fullName,
          email: profile.email,
        },
        preferredDate: preferredDate || undefined,
        message: trimmed,
      });
      setSubmitted(true);
      setMessage('');
      setPreferredDate('');
      notify('success', 'Viewing request sent', `Your inquiry for ${property.title} has been delivered.`);
      onInquiryCreated?.();
    } catch (error) {
      notify('error', 'Unable to send inquiry', parseFriendlyFirebaseError(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] pt-24 md:pt-28 pb-24">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10">
        {/* Top Utility Strip */}
        <div className="flex items-center justify-between gap-4 pb-6">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase text-[#5A5E63] hover:text-[#111315] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Portfolio
          </button>

          <button
            onClick={() => onToggleSave(property)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium tracking-[0.08em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
              isSaved
                ? 'bg-[#111315] border-[#111315] text-[#F8F8F6]'
                : 'bg-white border-[#E4E4E0] text-[#111315] hover:border-[#111315]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
            {isSaved ? 'Saved' : 'Save Residence'}
          </button>
        </div>

        {/* Hero Gallery */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="aspect-[16/9] max-h-[640px] w-full overflow-hidden bg-[#EAEAE4]">
            <SafeImage
              src={activeImage}
              alt={property.title}
              fallbackTitle={property.title}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-3">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  onClick={() => setActiveImage(imgUrl)}
                  className={`aspect-[4/3] overflow-hidden border transition-all cursor-pointer ${
                    activeImage === imgUrl
                      ? 'border-[#111315] opacity-100'
                      : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${property.title} view ${idx + 1}`}
                    fallbackTitle={property.title}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Title & Key Specs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 mt-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#8C7355]">
              {property.collection}
              <span className="mx-2 text-[#C8C8C2]" aria-hidden="true">·</span>
              {property.propertyType}
              {property.isPreview && (
                <span className="ml-2 text-[#5A5E63] normal-case tracking-normal">
                  · Portfolio Preview
                </span>
              )}
            </p>
            <h1 className="font-serif text-[clamp(2.4rem,4.2vw,3.6rem)] leading-[1.06] text-[#111315] mt-3">
              {property.title}
            </h1>
            <p className="flex items-center gap-1.5 text-sm text-[#5A5E63] mt-3">
              <MapPin className="w-3.5 h-3.5 text-[#8C7355]" />
              {property.location}, {property.country}
            </p>

            {/* Tabular Spec Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-8 my-8 border-t border-b border-[#E4E4E0]">
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">Price</p>
                <p className="font-mono text-lg font-medium text-[#111315] mt-1 tabular-nums">
                  {formatCurrency(property.price, property.currency)}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">Interior</p>
                <p className="font-mono text-lg font-medium text-[#111315] mt-1 tabular-nums">
                  {formatArea(property.areaSqFt)}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">Suites</p>
                <p className="font-mono text-lg font-medium text-[#111315] mt-1 tabular-nums">
                  {property.bedrooms} Bed / {property.bathrooms} Bath
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">Year Built</p>
                <p className="font-mono text-lg font-medium text-[#111315] mt-1 tabular-nums">
                  {property.yearBuilt || '—'}
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-serif text-2xl text-[#111315] mb-4">Architectural Overview</h2>
              <p className="text-[15px] text-[#26292E] leading-[1.8] whitespace-pre-line">
                {property.description}
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 pt-8 border-t border-[#E4E4E0]">
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">Architect</p>
                <p className="text-sm text-[#111315] font-medium mt-1">
                  {property.architect || 'By Private Disclosure'}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">Land / Lot</p>
                <p className="text-sm text-[#111315] font-medium mt-1">
                  {property.lotSize || 'Available upon request'}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">Representation</p>
                <p className="text-sm text-[#111315] font-medium mt-1">{property.sellerName}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">Status</p>
                <p className="text-sm text-[#111315] font-medium mt-1 capitalize">
                  {property.status === 'approved' ? 'Available for Private Viewing' : property.status}
                </p>
              </div>
            </div>

            {property.features.length > 0 && (
              <div className="mt-12 pt-8 border-t border-[#E4E4E0]">
                <h2 className="font-serif text-2xl text-[#111315] mb-6">
                  Notable Specifications
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                  {property.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-3 text-sm text-[#26292E] pb-3 border-b border-[#E4E4E0]/70"
                    >
                      <Check className="w-4 h-4 text-[#8C7355] mt-0.5 shrink-0" strokeWidth={1.75} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Inquiry Panel */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 bg-white border border-[#E4E4E0] p-8 md:p-10">
              <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#8C7355]">
                Private Dossier
              </p>
              <h2 className="font-serif text-3xl text-[#111315] mt-2">
                Arrange a Viewing
              </h2>
              <p className="text-sm text-[#5A5E63] leading-relaxed mt-3">
                Submit a discreet inquiry to receive floor plans, title documentation, and private
                viewing availability for {property.title}.
              </p>

              {submitted ? (
                <div className="mt-8 p-6 bg-[#F8F8F6] border border-[#E4E4E0]">
                  <div className="flex items-center gap-2 text-[#111315] font-medium text-sm">
                    <Check className="w-4 h-4 text-[#8C7355]" />
                    Inquiry received
                  </div>
                  <p className="text-xs text-[#5A5E63] leading-relaxed mt-2">
                    Your request has been logged. Track responses and appointment schedules inside
                    your Dashboard.
                  </p>
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="mt-5 w-full py-3 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer"
                  >
                    Open Dashboard
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquiry} className="mt-8 space-y-5">
                  <div>
                    <label
                      htmlFor="preferred-date"
                      className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2"
                    >
                      Preferred Date (Optional)
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-[#5A5E63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="preferred-date"
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full h-11 pl-10 pr-4 bg-[#F8F8F6] border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-message"
                      className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2"
                    >
                      Message to Representative
                    </label>
                    <textarea
                      id="inquiry-message"
                      rows={4}
                      maxLength={FIELD_LIMITS.INQUIRY_MESSAGE_MAX}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your intended timeline, questions about the residence, or preferred viewing format."
                      className="w-full p-3.5 bg-[#F8F8F6] border border-[#E4E4E0] text-sm text-[#111315] placeholder:text-[#5A5E63]/70 focus:outline-none focus:border-[#111315] resize-none"
                    />
                    <div className="flex items-center justify-between mt-1.5 text-[11px] text-[#5A5E63]">
                      <span className="text-red-700">{formError}</span>
                      <span className="tabular-nums">
                        {message.length}/{FIELD_LIMITS.INQUIRY_MESSAGE_MAX}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {submitting
                      ? 'Submitting Request...'
                      : firebaseUser
                        ? 'Request Private Viewing'
                        : 'Sign In to Request Viewing'}
                  </button>

                  {!firebaseUser && (
                    <p className="text-xs text-[#5A5E63] text-center">
                      Account verification protects buyer and seller confidentiality.
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
