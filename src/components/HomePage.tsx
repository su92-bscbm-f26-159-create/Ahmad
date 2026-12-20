import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { ESTORA_IMAGES, formatArea, formatCurrency } from '../lib/data';
import type { AppView, CollectionName, PropertyRecord } from '../types';
import { PropertyCard } from './PropertyCard';
import { SafeImage } from './SafeImage';

interface HomePageProps {
  properties: PropertyRecord[];
  usingPreviewData: boolean;
  savedIds: Set<string>;
  onSelectProperty: (property: PropertyRecord) => void;
  onToggleSave: (property: PropertyRecord) => void;
  onSearchSubmit: (search: string, collection?: CollectionName | 'All') => void;
  onNavigate: (view: AppView) => void;
}

const COLLECTION_SHOWCASE: {
  name: CollectionName;
  caption: string;
  image: string;
}[] = [
  {
    name: 'Coastal',
    caption: 'Limestone cliffs & private Mediterranean coves',
    image: ESTORA_IMAGES.heroVilla,
  },
  {
    name: 'Urban Sanctuary',
    caption: 'Sky-level penthouses with gallery proportions',
    image: ESTORA_IMAGES.penthouseLondon,
  },
  {
    name: 'Alpine',
    caption: 'High-altitude timber and stone retreats',
    image: ESTORA_IMAGES.alpineChalet,
  },
  {
    name: 'Waterfront',
    caption: 'Deep-water piers and serene lakeside estates',
    image: ESTORA_IMAGES.waterfrontPavilion,
  },
];

export function HomePage({
  properties,
  usingPreviewData,
  savedIds,
  onSelectProperty,
  onToggleSave,
  onSearchSubmit,
  onNavigate,
}: HomePageProps) {
  const [heroSearch, setHeroSearch] = useState('');
  const [heroCollection, setHeroCollection] = useState<CollectionName | 'All'>('All');

  const spotlight = properties.find((p) => p.featured) || properties[0];
  const showcaseGrid = properties.slice(0, 6);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(heroSearch.trim(), heroCollection);
  };

  return (
    <div className="bg-[#F8F8F6]">
      {/* 1. Full-Width Cinematic Hero */}
      <section className="relative min-h-[92vh] w-full flex flex-col justify-end overflow-hidden bg-[#111315]">
        <motion.div
          initial={{ scale: 1.04, opacity: 0.92 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <SafeImage
            src={ESTORA_IMAGES.heroVilla}
            alt="Cantilevered Mediterranean cliffside villa at twilight"
            fallbackTitle="ESTORA"
            loading="eager"
            className="w-full h-full object-cover"
          />
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-t from-[#111315]/88 via-[#111315]/32 to-[#111315]/40" />

        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-6 md:px-10 pt-32 pb-12 md:pb-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-white/75 mb-5">
              London · Zurich · Mallorca · Montecito
            </p>
            <h1 className="font-serif text-[clamp(2.6rem,5.4vw,4.75rem)] leading-[1.04] font-normal text-[#F8F8F6] tracking-[-0.01em]">
              Architecture of permanence, curated privately.
            </h1>
            <p className="text-[15px] md:text-base text-white/80 leading-relaxed max-w-xl mt-6">
              ESTORA represents singular residences defined by light, natural stone, and enduring
              geographic privacy across Europe and North America.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                onClick={() => onNavigate('residences')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#F8F8F6] text-[#111315] text-xs font-medium tracking-[0.1em] uppercase hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Residences
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onNavigate('submit')}
                className="inline-flex items-center gap-2 py-3 text-xs font-medium tracking-[0.1em] uppercase text-white/90 hover:text-white border-b border-white/40 hover:border-white transition-colors cursor-pointer whitespace-nowrap"
              >
                List a Property
              </button>
            </div>
          </motion.div>

          {/* Subtle Glassmorphic Search Bar */}
          <motion.form
            onSubmit={handleHeroSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 md:mt-14 bg-[#111315]/55 backdrop-blur-md border border-white/20 p-2 grid grid-cols-1 md:grid-cols-12 gap-2 max-w-4xl"
          >
            <div className="md:col-span-6 relative flex items-center">
              <Search className="w-4 h-4 text-white/60 absolute left-4 pointer-events-none" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search city, country, or residence name..."
                className="w-full h-12 pl-11 pr-4 bg-transparent text-sm text-white placeholder:text-white/55 focus:outline-none"
              />
            </div>
            <div className="md:col-span-3 border-t md:border-t-0 md:border-l border-white/15">
              <select
                value={heroCollection}
                onChange={(e) => setHeroCollection(e.target.value as CollectionName | 'All')}
                aria-label="Filter by collection"
                className="w-full h-12 px-4 bg-transparent text-sm text-white/90 focus:outline-none cursor-pointer [&>option]:text-[#111315]"
              >
                <option value="All">All Collections</option>
                <option value="Coastal">Coastal</option>
                <option value="Urban Sanctuary">Urban Sanctuary</option>
                <option value="Alpine">Alpine</option>
                <option value="Waterfront">Waterfront</option>
                <option value="Architectural">Architectural</option>
                <option value="Heritage">Heritage</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full h-12 bg-[#8C7355] hover:bg-[#9D8261] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                Search Portfolio
              </button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* 2. Asymmetric Featured Residence Spotlight */}
      {spotlight && (
        <section className="max-w-[1320px] mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 overflow-hidden bg-[#EAEAE4] min-h-[340px]"
            >
              <SafeImage
                src={spotlight.imageUrl}
                alt={spotlight.title}
                fallbackTitle={spotlight.title}
                className="w-full h-full object-cover"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex flex-col justify-between py-2"
            >
              <div>
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8C7355]">
                  Featured Mandate
                  {usingPreviewData && (
                    <span className="ml-2 text-[#5A5E63] normal-case tracking-normal">
                      · Portfolio Preview
                    </span>
                  )}
                </p>
                <h2 className="font-serif text-[clamp(2rem,3.4vw,3rem)] leading-[1.1] text-[#111315] mt-4">
                  {spotlight.title}
                </h2>
                <p className="text-sm text-[#5A5E63] mt-2">
                  {spotlight.location}
                  <span className="mx-2 text-[#C8C8C2]" aria-hidden="true">·</span>
                  {spotlight.architect || 'Private Architectural Commission'}
                </p>
                <p className="text-[15px] text-[#26292E] leading-[1.7] mt-6">
                  {spotlight.description}
                </p>
              </div>

              <div className="mt-10 pt-6 border-t border-[#E4E4E0]">
                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">
                      Asking Price
                    </p>
                    <p className="font-mono text-base font-medium text-[#111315] mt-1 tabular-nums">
                      {formatCurrency(spotlight.price, spotlight.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">
                      Interior
                    </p>
                    <p className="font-mono text-base font-medium text-[#111315] mt-1 tabular-nums">
                      {formatArea(spotlight.areaSqFt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.08em] text-[#5A5E63]">
                      Accommodation
                    </p>
                    <p className="font-mono text-base font-medium text-[#111315] mt-1 tabular-nums">
                      {spotlight.bedrooms} Bed / {spotlight.bathrooms} Bath
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onSelectProperty(spotlight)}
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#111315] text-[#F8F8F6] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#26292E] transition-colors cursor-pointer"
                >
                  View Residence Dossier
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* 3. Curated Residences Grid */}
      <section className="max-w-[1320px] mx-auto px-6 md:px-10 pb-24 md:pb-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E4E4E0]">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#5A5E63]">
              Selected Portfolio
            </p>
            <h2 className="font-serif text-[clamp(2rem,3vw,2.75rem)] leading-[1.12] text-[#111315] mt-2">
              Current Residences
            </h2>
          </div>
          <button
            onClick={() => onNavigate('residences')}
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.1em] uppercase text-[#111315] hover:text-[#8C7355] transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
          >
            View All Properties
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14 mt-12">
          {showcaseGrid.map((property, index) => (
            <motion.div
              key={property.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.55,
                delay: (index % 3) * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <PropertyCard
                property={property}
                isSaved={savedIds.has(property.id)}
                onSelect={onSelectProperty}
                onToggleSave={onToggleSave}
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. Dark Obsidian Collections Band */}
      <section id="collections" className="bg-[#111315] text-[#F8F8F6] py-24 md:py-32">
        <div className="max-w-[1320px] mx-auto px-6 md:px-10">
          <div className="max-w-xl mb-14">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8C7355]">
              By Setting
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.2vw,3rem)] leading-[1.1] mt-3">
              Curated Collections
            </h2>
            <p className="text-sm text-white/65 leading-relaxed mt-4">
              Explore residential environments grouped by architectural typology and natural
              topography.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {COLLECTION_SHOWCASE.map((col, idx) => (
              <motion.button
                key={col.name}
                type="button"
                onClick={() => onSearchSubmit('', col.name)}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group relative aspect-[3/4] overflow-hidden text-left bg-[#1A1D21] cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#8C7355]"
              >
                <SafeImage
                  src={col.image}
                  alt={`${col.name} collection`}
                  fallbackTitle={col.name}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111315]/90 via-[#111315]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h3 className="font-serif text-2xl text-[#F8F8F6]">{col.name}</h3>
                  <p className="text-xs text-white/75 mt-1.5 leading-relaxed">{col.caption}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Private Advisory & Editorial Process */}
      <section className="max-w-[1320px] mx-auto px-6 md:px-10 py-24 md:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8C7355]">
              Private Advisory
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.2vw,3rem)] leading-[1.1] text-[#111315] mt-3">
              Built for discerning buyers, sellers, and estates.
            </h2>
            <p className="text-[15px] text-[#5A5E63] leading-[1.7] mt-5 max-w-md">
              Every listing undergoes editorial and structural review before reaching our private
              client registry, ensuring complete discretion throughout acquisition and placement.
            </p>
            <button
              onClick={() => onNavigate('advisory')}
              className="mt-8 inline-flex items-center gap-2.5 px-6 py-3 border border-[#111315] text-[#111315] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#111315] hover:text-[#F8F8F6] transition-colors cursor-pointer"
            >
              Learn About Advisory
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#E4E4E0] border-t border-b border-[#E4E4E0]">
            {[
              {
                num: '01',
                title: 'Curated Buyer Representation',
                body: 'Shortlist residences, compare square-foot valuations across currencies, and arrange direct private viewings inside your dedicated Buyer Dashboard.',
              },
              {
                num: '02',
                title: 'Discreet Seller Placement',
                body: 'Submit architectural mandates with full material details, track review status in real time, and respond to verified acquisition inquiries from one workspace.',
              },
              {
                num: '03',
                title: 'Editorial Oversight & Governance',
                body: 'Administrators review every submission, manage featured mandates, oversee client accounts, and inspect live portfolio composition.',
              },
            ].map((item) => (
              <div key={item.num} className="py-8 flex items-start gap-6 md:gap-8">
                <span className="font-mono text-xs text-[#8C7355] pt-1.5 shrink-0 tabular-nums">
                  {item.num}.
                </span>
                <div>
                  <h3 className="font-serif text-2xl text-[#111315]">{item.title}</h3>
                  <p className="text-sm text-[#5A5E63] leading-relaxed mt-2 max-w-xl">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
