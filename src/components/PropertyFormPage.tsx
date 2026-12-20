import { useState } from 'react';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { ESTORA_IMAGES, IMAGE_GALLERY_CHOICES } from '../lib/data';
import { createPropertyListing, updateSellerProperty } from '../lib/repository';
import { parseFriendlyFirebaseError } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import {
  COLLECTIONS,
  CURRENCIES,
  FIELD_LIMITS,
  PROPERTY_TYPES,
  type AppView,
  type CollectionName,
  type CurrencyCode,
  type PropertyRecord,
  type PropertyType,
} from '../types';
import { SafeImage } from './SafeImage';

interface PropertyFormPageProps {
  editingProperty?: PropertyRecord | null;
  onCancel: () => void;
  onSaved: () => void;
  onNavigate: (view: AppView) => void;
}

export function PropertyFormPage({
  editingProperty,
  onCancel,
  onSaved,
  onNavigate,
}: PropertyFormPageProps) {
  const { firebaseUser, profile, isAdmin } = useAuth();
  const { notify } = useToast();

  const [title, setTitle] = useState(editingProperty?.title ?? '');
  const [subtitle, setSubtitle] = useState(editingProperty?.subtitle ?? '');
  const [location, setLocation] = useState(editingProperty?.location ?? '');
  const [city, setCity] = useState(editingProperty?.city ?? '');
  const [country, setCountry] = useState(editingProperty?.country ?? '');
  const [price, setPrice] = useState(editingProperty ? String(editingProperty.price) : '');
  const [currency, setCurrency] = useState<CurrencyCode>(editingProperty?.currency ?? 'USD');
  const [bedrooms, setBedrooms] = useState(editingProperty ? String(editingProperty.bedrooms) : '4');
  const [bathrooms, setBathrooms] = useState(editingProperty ? String(editingProperty.bathrooms) : '5');
  const [areaSqFt, setAreaSqFt] = useState(editingProperty ? String(editingProperty.areaSqFt) : '4800');
  const [lotSize, setLotSize] = useState(editingProperty?.lotSize ?? '');
  const [yearBuilt, setYearBuilt] = useState(
    editingProperty?.yearBuilt ? String(editingProperty.yearBuilt) : '2024'
  );
  const [architect, setArchitect] = useState(editingProperty?.architect ?? '');
  const [propertyType, setPropertyType] = useState<PropertyType>(
    editingProperty?.propertyType ?? 'Villa'
  );
  const [collection, setCollection] = useState<CollectionName>(
    editingProperty?.collection ?? 'Coastal'
  );
  const [description, setDescription] = useState(editingProperty?.description ?? '');
  const [features, setFeatures] = useState<string[]>(
    editingProperty?.features ?? ['Floor-to-ceiling glazing', 'Private heated pool']
  );
  const [featureDraft, setFeatureDraft] = useState('');
  const [imageUrl, setImageUrl] = useState(
    editingProperty?.imageUrl ?? ESTORA_IMAGES.heroVilla
  );
  const [galleryImages, setGalleryImages] = useState<string[]>(
    editingProperty?.galleryImages ?? [ESTORA_IMAGES.heroVilla, ESTORA_IMAGES.interiorKitchen]
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!firebaseUser || !profile) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center px-6 pt-28 pb-20">
        <div className="max-w-md w-full bg-white border border-[#E4E4E0] p-10 text-center">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8C7355]">
            Seller & Advisory Access
          </p>
          <h1 className="font-serif text-3xl text-[#111315] mt-3">Sign in to list a residence</h1>
          <p className="text-sm text-[#5A5E63] leading-relaxed mt-3">
            Mandate submissions require a verified ESTORA account so we can protect ownership
            records and review status.
          </p>
          <button
            onClick={() => onNavigate('auth')}
            className="mt-8 w-full py-3.5 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer"
          >
            Sign In or Register
          </button>
        </div>
      </div>
    );
  }

  const addFeature = () => {
    const clean = featureDraft.trim().slice(0, FIELD_LIMITS.FEATURE_ITEM_MAX);
    if (!clean) return;
    if (features.length >= FIELD_LIMITS.FEATURES_MAX_COUNT) {
      notify('info', 'Limit reached', `Up to ${FIELD_LIMITS.FEATURES_MAX_COUNT} highlights allowed.`);
      return;
    }
    if (!features.includes(clean)) {
      setFeatures((prev) => [...prev, clean]);
    }
    setFeatureDraft('');
  };

  const toggleGalleryImage = (url: string) => {
    setGalleryImages((prev) => {
      if (prev.includes(url)) {
        const next = prev.filter((u) => u !== url);
        if (imageUrl === url && next.length > 0) setImageUrl(next[0]);
        return next.length > 0 ? next : [url];
      }
      if (prev.length >= FIELD_LIMITS.GALLERY_MAX_COUNT) return prev;
      return [...prev, url];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const numPrice = Number(price);
    const numArea = Number(areaSqFt);
    const numBeds = Number(bedrooms);
    const numBaths = Number(bathrooms);
    const numYear = yearBuilt.trim() ? Number(yearBuilt) : undefined;

    if (title.trim().length < FIELD_LIMITS.TITLE_MIN) {
      setErrorMsg('Please enter a residence title of at least 3 characters.');
      return;
    }
    if (!location.trim() || !city.trim() || !country.trim()) {
      setErrorMsg('Location, city, and country are required.');
      return;
    }
    if (!numPrice || numPrice <= 0 || numPrice > FIELD_LIMITS.MAX_PRICE) {
      setErrorMsg('Please enter a valid asking price.');
      return;
    }
    if (!numArea || numArea < FIELD_LIMITS.MIN_AREA) {
      setErrorMsg(`Interior area must be at least ${FIELD_LIMITS.MIN_AREA} sq ft.`);
      return;
    }
    if (description.trim().length < FIELD_LIMITS.DESCRIPTION_MIN) {
      setErrorMsg(`Architectural description must be at least ${FIELD_LIMITS.DESCRIPTION_MIN} characters.`);
      return;
    }
    if (!imageUrl.trim()) {
      setErrorMsg('Please select a cover photograph.');
      return;
    }

    const inputPayload = {
      title,
      subtitle,
      location,
      city,
      country,
      price: numPrice,
      currency,
      bedrooms: numBeds,
      bathrooms: numBaths,
      areaSqFt: numArea,
      lotSize,
      yearBuilt: numYear,
      architect,
      propertyType,
      collection,
      description,
      features,
      imageUrl,
      galleryImages: galleryImages.includes(imageUrl) ? galleryImages : [imageUrl, ...galleryImages].slice(0, 6),
    };

    setSubmitting(true);
    try {
      if (editingProperty && !editingProperty.isPreview) {
        await updateSellerProperty(editingProperty.id, inputPayload);
        notify(
          'success',
          'Listing updated',
          'Your edits have been saved and queued for editorial review.'
        );
      } else {
        await createPropertyListing(
          inputPayload,
          { uid: firebaseUser.uid, fullName: profile.fullName },
          isAdmin
        );
        notify(
          'success',
          isAdmin ? 'Residence published' : 'Mandate submitted',
          isAdmin
            ? `${title.trim()} is now live in the portfolio.`
            : `${title.trim()} has been submitted for administrator review.`
        );
      }
      onSaved();
    } catch (error) {
      const friendly = parseFriendlyFirebaseError(error);
      setErrorMsg(friendly);
      notify('error', 'Submission failed', friendly);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] pt-28 md:pt-32 pb-24">
      <div className="max-w-4xl mx-auto px-6 md:px-10">
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase text-[#5A5E63] hover:text-[#111315] transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>

        <div className="pb-8 border-b border-[#E4E4E0]">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8C7355]">
            {editingProperty ? 'Edit Mandate' : 'New Submission'}
          </p>
          <h1 className="font-serif text-[clamp(2.1rem,3.6vw,3.1rem)] leading-[1.08] text-[#111315] mt-2">
            {editingProperty ? `Update ${editingProperty.title}` : 'Submit a Residence'}
          </h1>
          <p className="text-sm text-[#5A5E63] mt-3">
            {isAdmin
              ? 'As an administrator, new submissions publish directly to the live portfolio.'
              : 'Submitted residences enter editorial review and become publicly visible once approved.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-10 space-y-12">
          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-200 text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          {/* Section 1: Identity & Location */}
          <fieldset className="space-y-6">
            <legend className="font-serif text-2xl text-[#111315] pb-3 border-b border-[#E4E4E0] w-full">
              01. Residence Identity
            </legend>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Residence Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.TITLE_MAX}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Villa Bellavista"
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Short Editorial Subtitle
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.SUBTITLE_MAX}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="One concise sentence capturing the architecture and setting."
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Display Location *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.LOCATION_MAX}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Mayfair, London"
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.CITY_MAX}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="London"
                    className="w-full h-11 px-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                    Country *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.COUNTRY_MAX}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="United Kingdom"
                    className="w-full h-11 px-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Property Type *
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                  className="w-full h-11 px-3.5 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Portfolio Collection *
                </label>
                <select
                  value={collection}
                  onChange={(e) => setCollection(e.target.value as CollectionName)}
                  className="w-full h-11 px-3.5 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                >
                  {COLLECTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          {/* Section 2: Valuation & Scale */}
          <fieldset className="space-y-6">
            <legend className="font-serif text-2xl text-[#111315] pb-3 border-b border-[#E4E4E0] w-full">
              02. Valuation & Dimensions
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 pt-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Asking Price *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={FIELD_LIMITS.MAX_PRICE}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="14500000"
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] font-mono text-sm text-[#111315] tabular-nums focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="w-full h-11 px-3.5 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Year Built
                </label>
                <input
                  type="number"
                  min={FIELD_LIMITS.MIN_YEAR}
                  max={FIELD_LIMITS.MAX_YEAR}
                  value={yearBuilt}
                  onChange={(e) => setYearBuilt(e.target.value)}
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] font-mono text-sm text-[#111315] tabular-nums focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Bedrooms *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={50}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] font-mono text-sm text-[#111315] tabular-nums focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Bathrooms *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={50}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] font-mono text-sm text-[#111315] tabular-nums focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Interior (sq ft) *
                </label>
                <input
                  type="number"
                  required
                  min={FIELD_LIMITS.MIN_AREA}
                  max={FIELD_LIMITS.MAX_AREA}
                  value={areaSqFt}
                  onChange={(e) => setAreaSqFt(e.target.value)}
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] font-mono text-sm text-[#111315] tabular-nums focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Lot Size
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.LOT_SIZE_MAX}
                  value={lotSize}
                  onChange={(e) => setLotSize(e.target.value)}
                  placeholder="e.g., 1.4 Acres"
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                />
              </div>

              <div className="sm:col-span-2 md:col-span-4">
                <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                  Architect / Studio
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.ARCHITECT_MAX}
                  value={architect}
                  onChange={(e) => setArchitect(e.target.value)}
                  placeholder="e.g., Atelier Maresme"
                  className="w-full h-11 px-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                />
              </div>
            </div>
          </fieldset>

          {/* Section 3: Narrative & Specifications */}
          <fieldset className="space-y-6">
            <legend className="font-serif text-2xl text-[#111315] pb-3 border-b border-[#E4E4E0] w-full">
              03. Architectural Narrative & Features
            </legend>

            <div className="pt-2">
              <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                Full Description *
              </label>
              <textarea
                rows={5}
                required
                maxLength={FIELD_LIMITS.DESCRIPTION_MAX}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe materiality, natural light, geographic orientation, and provenance."
                className="w-full p-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] leading-relaxed focus:outline-none focus:border-[#111315]"
              />
              <p className="text-right text-[11px] text-[#5A5E63] mt-1 tabular-nums">
                {description.length}/{FIELD_LIMITS.DESCRIPTION_MAX}
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                Notable Highlights ({features.length}/{FIELD_LIMITS.FEATURES_MAX_COUNT})
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.FEATURE_ITEM_MAX}
                  value={featureDraft}
                  onChange={(e) => setFeatureDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addFeature();
                    }
                  }}
                  placeholder="Add a highlight (e.g., Geothermal heating)"
                  className="flex-1 h-11 px-4 bg-white border border-[#E4E4E0] text-sm text-[#111315] focus:outline-none focus:border-[#111315]"
                />
                <button
                  type="button"
                  onClick={addFeature}
                  className="px-5 h-11 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.08em] uppercase inline-flex items-center gap-1.5 hover:bg-[#26292E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
              {features.length > 0 && (
                <div className="mt-4 divide-y divide-[#E4E4E0] border-t border-b border-[#E4E4E0]">
                  {features.map((feat) => (
                    <div
                      key={feat}
                      className="py-2.5 flex items-center justify-between text-sm text-[#26292E]"
                    >
                      <span>{feat}</span>
                      <button
                        type="button"
                        onClick={() => setFeatures((prev) => prev.filter((f) => f !== feat))}
                        aria-label={`Remove ${feat}`}
                        className="text-[#5A5E63] hover:text-red-700 p-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </fieldset>

          {/* Section 4: Photography */}
          <fieldset className="space-y-6">
            <legend className="font-serif text-2xl text-[#111315] pb-3 border-b border-[#E4E4E0] w-full">
              04. Editorial Photography
            </legend>
            <p className="text-xs text-[#5A5E63]">
              Select a primary cover photograph and optional gallery views from the curated library,
              or supply your own verified image URL.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {IMAGE_GALLERY_CHOICES.map((img) => {
                const isCover = imageUrl === img.url;
                const inGallery = galleryImages.includes(img.url);
                return (
                  <div
                    key={img.url}
                    className={`border transition-colors bg-white ${
                      isCover ? 'border-[#111315]' : 'border-[#E4E4E0]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setImageUrl(img.url);
                        if (!galleryImages.includes(img.url)) {
                          setGalleryImages((prev) => [img.url, ...prev].slice(0, 6));
                        }
                      }}
                      className="block w-full aspect-[4/3] overflow-hidden cursor-pointer"
                    >
                      <SafeImage
                        src={img.url}
                        alt={img.label}
                        fallbackTitle={img.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div className="p-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate text-[#111315] font-medium">{img.label}</span>
                      <button
                        type="button"
                        onClick={() => toggleGalleryImage(img.url)}
                        className={`shrink-0 cursor-pointer ${
                          isCover
                            ? 'text-[#8C7355] font-medium'
                            : inGallery
                              ? 'text-[#111315]'
                              : 'text-[#5A5E63]'
                        }`}
                      >
                        {isCover ? 'Cover' : inGallery ? 'Selected' : 'Add'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <label className="block text-xs font-medium tracking-[0.06em] uppercase text-[#5A5E63] mb-2">
                Custom Cover Image URL (Optional)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.IMAGE_URL_MAX}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full h-11 px-4 bg-white border border-[#E4E4E0] font-mono text-xs text-[#111315] focus:outline-none focus:border-[#111315]"
              />
            </div>
          </fieldset>

          {/* Actions */}
          <div className="pt-8 border-t border-[#E4E4E0] flex flex-wrap items-center justify-end gap-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-3.5 border border-[#E4E4E0] text-xs font-medium tracking-[0.1em] uppercase text-[#111315] hover:border-[#111315] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-8 py-3.5 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? 'Saving...'
                : editingProperty
                  ? 'Save Changes'
                  : isAdmin
                    ? 'Publish Residence'
                    : 'Submit for Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
