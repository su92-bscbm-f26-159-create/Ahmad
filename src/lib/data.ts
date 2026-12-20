import type { CurrencyCode, PropertyRecord } from '../types';

export const ESTORA_IMAGES = {
  heroVilla: '/src/assets/images/hero_villa_twilight_1797752828930.jpg',
  penthouseLondon: '/src/assets/images/prop_penthouse_london_1797752827732.jpg',
  alpineChalet: '/src/assets/images/prop_alpine_chalet_1797752827941.jpg',
  courtyardEstate: '/src/assets/images/prop_courtyard_estate_1797752829303.jpg',
  waterfrontPavilion: '/src/assets/images/prop_waterfront_pavilion_1797752828732.jpg',
  interiorKitchen: '/src/assets/images/prop_interior_kitchen_1797752827812.jpg',
} as const;

export const IMAGE_GALLERY_CHOICES = [
  { label: 'Coastal Limestone Villa', url: ESTORA_IMAGES.heroVilla },
  { label: 'London Sky Penthouse', url: ESTORA_IMAGES.penthouseLondon },
  { label: 'Swiss Alpine Chalet', url: ESTORA_IMAGES.alpineChalet },
  { label: 'Concrete Courtyard Estate', url: ESTORA_IMAGES.courtyardEstate },
  { label: 'Lake Como Pavilion', url: ESTORA_IMAGES.waterfrontPavilion },
  { label: 'Calacatta Marble Kitchen', url: ESTORA_IMAGES.interiorKitchen },
];

export const SHOWCASE_PROPERTIES: PropertyRecord[] = [
  {
    id: 'preview-villa-solaris-mallorca',
    title: 'Villa Solara',
    subtitle: 'Cantilevered limestone residence perched above the Tramuntana coastline.',
    location: 'Deià, Mallorca',
    city: 'Deià',
    country: 'Spain',
    price: 18500000,
    currency: 'EUR',
    bedrooms: 6,
    bathrooms: 7,
    areaSqFt: 9850,
    lotSize: '1.8 Acres',
    yearBuilt: 2024,
    architect: 'Atelier Maresme',
    propertyType: 'Villa',
    collection: 'Coastal',
    description:
      'Anchored into coastal limestone above a quiet cove, Villa Solara balances structural restraint with uninterrupted horizon views. Floor-to-ceiling bronze-anodized glazing retracts completely into pocket walls, dissolving the boundary between the main salon and the cantilevered black basalt infinity terrace. Every material—from honed Binissalem stone to hand-troweled lime plaster and smoked cedar—was chosen to weather softly in Mediterranean salt air.',
    features: [
      'Cantilevered 24m heated infinity pool',
      'Private rocky cove access path',
      'Subterranean 1,400-bottle wine cellar',
      'Geothermal radiant floor climate',
      'Separate two-bedroom guest pavilion',
      'Private cinema and acoustic lounge',
      'Chef kitchen in honed Pietra Grey',
      'Four-car subterranean gallery garage',
    ],
    imageUrl: ESTORA_IMAGES.heroVilla,
    galleryImages: [ESTORA_IMAGES.heroVilla, ESTORA_IMAGES.interiorKitchen, ESTORA_IMAGES.courtyardEstate],
    status: 'approved',
    featured: true,
    sellerId: 'estora-portfolio',
    sellerName: 'ESTORA Private Office',
    viewsCount: 1420,
    isPreview: true,
  },
  {
    id: 'preview-mayfair-sky-penthouse',
    title: 'The Hanover Sky Residence',
    subtitle: 'Full-floor penthouse wrapped in bronze-framed panoramas above Mayfair.',
    location: 'Mayfair, London',
    city: 'London',
    country: 'United Kingdom',
    price: 14900000,
    currency: 'GBP',
    bedrooms: 4,
    bathrooms: 5,
    areaSqFt: 5420,
    lotSize: 'Full 18th Floor',
    yearBuilt: 2023,
    architect: 'Harrow & Vance',
    propertyType: 'Penthouse',
    collection: 'Urban Sanctuary',
    description:
      'Occupying the entire upper plate of a discreet private address off Hanover Square, this residence pairs quiet gallery proportions with sweeping skyline horizons across Westminster and the Thames. A monolithic honed travertine hearth anchors the living salon, framed by smoked oak herringbone flooring and bespoke fluted walnut joinery that conceals a full catering kitchen and library.',
    features: [
      'Direct key-locked elevator vestibule',
      'Floor-to-ceiling triple acoustic glazing',
      'Honed travertine wood-burning hearth',
      '24-hour dedicated residential concierge',
      'Wrap-around landscaped sky terrace',
      'Primary suite with dual dressing rooms',
      'Integrated Lutron circadian lighting',
      'Temperature-controlled art storage',
    ],
    imageUrl: ESTORA_IMAGES.penthouseLondon,
    galleryImages: [ESTORA_IMAGES.penthouseLondon, ESTORA_IMAGES.interiorKitchen, ESTORA_IMAGES.heroVilla],
    status: 'approved',
    featured: true,
    sellerId: 'estora-portfolio',
    sellerName: 'ESTORA Private Office',
    viewsCount: 980,
    isPreview: true,
  },
  {
    id: 'preview-chalet-kors-verbier',
    title: 'Chalet Kors',
    subtitle: 'Charred larch and alpine granite sanctuary overlooking the Valais peaks.',
    location: 'Verbier, Valais',
    city: 'Verbier',
    country: 'Switzerland',
    price: 16200000,
    currency: 'CHF',
    bedrooms: 5,
    bathrooms: 6,
    areaSqFt: 7180,
    lotSize: '0.62 Acres',
    yearBuilt: 2025,
    architect: 'Büro Halden',
    propertyType: 'Alpine Residence',
    collection: 'Alpine',
    description:
      'Set at 1,620 meters along a quiet sunlit ridge, Chalet Kors reinterprets traditional Valais architecture in charred Swiss larch, hand-dressed granite, and expansive frameless glazing. Inside, double-height living spaces center on an open hearth reflecting snow-dusted alpine peaks at dusk, while a lower stone level houses a private cedar hammam, cold plunge, and ski-in locker room.',
    features: [
      'Unobstructed south-west alpine views',
      'Direct ski-in / ski-out ridge trail',
      'Private stone hammam and cedar sauna',
      'Heated basalt entry court and driveway',
      'Custom oak ski room with boot warmers',
      'Sound-isolated private study',
      'Triple-glazed solar control glass',
      'Private elevator across four levels',
    ],
    imageUrl: ESTORA_IMAGES.alpineChalet,
    galleryImages: [ESTORA_IMAGES.alpineChalet, ESTORA_IMAGES.interiorKitchen, ESTORA_IMAGES.penthouseLondon],
    status: 'approved',
    featured: true,
    sellerId: 'estora-portfolio',
    sellerName: 'ESTORA Private Office',
    viewsCount: 1185,
    isPreview: true,
  },
  {
    id: 'preview-olive-court-montecito',
    title: 'Olive Court Residence',
    subtitle: 'Board-formed concrete courtyard estate enveloped by century-old olive groves.',
    location: 'Montecito, California',
    city: 'Montecito',
    country: 'United States',
    price: 22400000,
    currency: 'USD',
    bedrooms: 5,
    bathrooms: 7,
    areaSqFt: 8340,
    lotSize: '2.4 Acres',
    yearBuilt: 2024,
    architect: 'Studio Caldera',
    propertyType: 'Estate',
    collection: 'Architectural',
    description:
      'Designed around a tranquil slate reflecting court, Olive Court Residence embraces low-slung California modernism with warm western red cedar soffits and pale board-formed concrete walls. Every wing opens inward toward mature olive trees, native grasses, and dappled afternoon shadows, while discreet steel-framed clerestories pull natural coastal light deep into the interior gallery.',
    features: [
      'Central heated slate reflecting pool',
      'Mature grove of 60 heritage olive trees',
      'Detached architectural studio and gym',
      'Outdoor wood-fired dining pergola',
      'Full-estate solar and battery reserve',
      'Drought-tolerant native landscape design',
      'Calacatta Viola monolithic kitchen island',
      'Private gated gravel motor court',
    ],
    imageUrl: ESTORA_IMAGES.courtyardEstate,
    galleryImages: [ESTORA_IMAGES.courtyardEstate, ESTORA_IMAGES.interiorKitchen, ESTORA_IMAGES.waterfrontPavilion],
    status: 'approved',
    featured: false,
    sellerId: 'estora-portfolio',
    sellerName: 'ESTORA Private Office',
    viewsCount: 845,
    isPreview: true,
  },
  {
    id: 'preview-villa-riva-como',
    title: 'Pavilion Riva',
    subtitle: 'Minimalist limestone and glass lakefront retreat with private stone pier.',
    location: 'Torno, Lake Como',
    city: 'Como',
    country: 'Italy',
    price: 11800000,
    currency: 'EUR',
    bedrooms: 4,
    bathrooms: 5,
    areaSqFt: 4860,
    lotSize: '0.85 Acres',
    yearBuilt: 2022,
    architect: 'Bellini & Conti',
    propertyType: 'Waterfront Pavilion',
    collection: 'Waterfront',
    description:
      'Tucked against terraced cypress hillsides along the eastern shore of Lake Como, Pavilion Riva offers rare contemporary waterfront living. A restored dry-stone jetty extends directly into deep navigable water for classic wooden launches, while the glass-wrapped main pavilion frames calm mountain horizons throughout every changing season.',
    features: [
      'Private deep-water stone pier and mooring',
      'Direct lakefront cantilevered terrace',
      'Terraced botanical gardens with cypresses',
      'Automated climate and shading louvers',
      'Primary suite cantilevered over the shore',
      'Bespoke Italian travertine bath sanctuary',
      'Boat house with launch storage',
      'Private funicular parking terrace',
    ],
    imageUrl: ESTORA_IMAGES.waterfrontPavilion,
    galleryImages: [ESTORA_IMAGES.waterfrontPavilion, ESTORA_IMAGES.interiorKitchen, ESTORA_IMAGES.heroVilla],
    status: 'approved',
    featured: false,
    sellerId: 'estora-portfolio',
    sellerName: 'ESTORA Private Office',
    viewsCount: 1030,
    isPreview: true,
  },
  {
    id: 'preview-atelier-kitchen-zurich',
    title: 'Villa Seefeld',
    subtitle: 'Refined townhouse centered on a sculptural Calacatta Viola culinary hall.',
    location: 'Seefeld, Zurich',
    city: 'Zurich',
    country: 'Switzerland',
    price: 9750000,
    currency: 'CHF',
    bedrooms: 4,
    bathrooms: 4,
    areaSqFt: 4380,
    lotSize: '0.28 Acres',
    yearBuilt: 2023,
    architect: 'Keller Architekten',
    propertyType: 'Townhouse',
    collection: 'Heritage',
    description:
      'Steps from Lake Zurich’s quiet promenade, Villa Seefeld pairs a discreet historic stone facade with a serene museum-grade interior transformation. The heart of the home is its double-height culinary hall featuring a monolithic honed Calacatta Viola island, fluted American walnut millwork, brushed unlacquered brass fittings, and clerestory daylight pouring across limestone floors.',
    features: [
      'Honed Calacatta Viola monolithic island',
      'Custom fluted walnut architectural cabinetry',
      'Walled private limestone courtyard garden',
      'Triple-height daylight atrium stair',
      'Minergie-P certified thermal envelope',
      'Top-floor studio overlooking Lake Zurich',
      'Integrated wine and larder vault',
      'Two covered EV charging bays',
    ],
    imageUrl: ESTORA_IMAGES.interiorKitchen,
    galleryImages: [ESTORA_IMAGES.interiorKitchen, ESTORA_IMAGES.penthouseLondon, ESTORA_IMAGES.courtyardEstate],
    status: 'approved',
    featured: false,
    sellerId: 'estora-portfolio',
    sellerName: 'ESTORA Private Office',
    viewsCount: 720,
    isPreview: true,
  },
];

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CHF: 'CHF ',
};

export function formatCurrency(amount: number, currency: CurrencyCode = 'USD'): string {
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${CURRENCY_SYMBOLS[currency]}${formatted}`;
}

export function formatCompactCurrency(amount: number, currency: CurrencyCode = 'USD'): string {
  const sym = CURRENCY_SYMBOLS[currency];
  if (amount >= 1_000_000) {
    return `${sym}${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `${sym}${Math.round(amount / 1_000)}K`;
  }
  return `${sym}${amount}`;
}

export function formatArea(sqFt: number): string {
  return `${new Intl.NumberFormat('en-US').format(sqFt)} sq ft`;
}

export function toUsdEquivalent(amount: number, currency: CurrencyCode): number {
  const rates: Record<CurrencyCode, number> = {
    USD: 1,
    EUR: 1.08,
    GBP: 1.27,
    CHF: 1.13,
  };
  return amount * rates[currency];
}

export function formatDateLabel(value?: { toDate?: () => Date } | string | null): string {
  if (!value) return 'Just now';
  if (typeof value === 'string') {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  if (typeof value.toDate === 'function') {
    return value.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return 'Recent';
}
