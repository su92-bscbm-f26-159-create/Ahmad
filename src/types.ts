import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'buyer' | 'seller' | 'admin';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CHF';

export type PropertyType =
  | 'Villa'
  | 'Penthouse'
  | 'Alpine Residence'
  | 'Estate'
  | 'Waterfront Pavilion'
  | 'Townhouse';

export type CollectionName =
  | 'Coastal'
  | 'Urban Sanctuary'
  | 'Alpine'
  | 'Heritage'
  | 'Waterfront'
  | 'Architectural';

export type PropertyStatus = 'pending' | 'approved' | 'rejected' | 'sold';

export type InquiryStatus = 'new' | 'scheduled' | 'completed' | 'declined' | 'cancelled';

export type AppView =
  | 'home'
  | 'residences'
  | 'property'
  | 'auth'
  | 'dashboard'
  | 'submit'
  | 'advisory';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'su92-bscbm-f26-159@superior.edu.pk';

export const PROPERTY_TYPES: PropertyType[] = [
  'Villa',
  'Penthouse',
  'Alpine Residence',
  'Estate',
  'Waterfront Pavilion',
  'Townhouse',
];

export const COLLECTIONS: CollectionName[] = [
  'Coastal',
  'Urban Sanctuary',
  'Alpine',
  'Heritage',
  'Waterfront',
  'Architectural',
];

export const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'CHF'];

// Synced verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  ID_MAX: 128,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  NAME_MAX: 100,
  EMAIL_MAX: 160,
  PHONE_MAX: 40,
  COMPANY_MAX: 120,
  TITLE_MIN: 3,
  TITLE_MAX: 120,
  SUBTITLE_MAX: 180,
  LOCATION_MAX: 120,
  CITY_MAX: 80,
  COUNTRY_MAX: 80,
  LOT_SIZE_MAX: 60,
  ARCHITECT_MAX: 100,
  DESCRIPTION_MIN: 20,
  DESCRIPTION_MAX: 2500,
  FEATURES_MAX_COUNT: 12,
  FEATURE_ITEM_MAX: 80,
  GALLERY_MAX_COUNT: 6,
  IMAGE_URL_MAX: 500,
  ADMIN_NOTE_MAX: 500,
  INQUIRY_MESSAGE_MIN: 5,
  INQUIRY_MESSAGE_MAX: 1200,
  SELLER_NOTE_MAX: 500,
  PREFERRED_DATE_MAX: 32,
  MAX_PRICE: 500000000,
  MIN_AREA: 100,
  MAX_AREA: 500000,
  MIN_YEAR: 1600,
  MAX_YEAR: 2035,
} as const;

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  phone?: string;
  company?: string;
  role: UserRole;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PropertyRecord {
  id: string;
  title: string;
  subtitle?: string;
  location: string;
  city: string;
  country: string;
  price: number;
  currency: CurrencyCode;
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  lotSize?: string;
  yearBuilt?: number;
  architect?: string;
  propertyType: PropertyType;
  collection: CollectionName;
  description: string;
  features: string[];
  imageUrl: string;
  galleryImages: string[];
  status: PropertyStatus;
  featured: boolean;
  sellerId: string;
  sellerName: string;
  adminNote?: string;
  viewsCount: number;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
  /** True only for local portfolio preview items before persisted by an admin */
  isPreview?: boolean;
}

export interface SavedPropertyRecord {
  id: string;
  userId: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string;
  propertyPrice: number;
  propertyCurrency: CurrencyCode;
  propertyImageUrl: string;
  createdAt?: Timestamp;
}

export interface InquiryRecord {
  id: string;
  propertyId: string;
  propertyTitle: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  sellerId: string;
  preferredDate?: string;
  message: string;
  status: InquiryStatus;
  sellerNote?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ToastItem {
  id: string;
  kind: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}

export interface PropertyFilterState {
  search: string;
  collection: CollectionName | 'All';
  propertyType: PropertyType | 'All';
  minBeds: number;
  maxPrice: number | null;
  sortBy: 'featured' | 'price-desc' | 'price-asc' | 'area-desc';
}
