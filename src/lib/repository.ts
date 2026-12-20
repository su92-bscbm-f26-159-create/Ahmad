import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { SHOWCASE_PROPERTIES } from './data';
import {
  FIELD_LIMITS,
  type CollectionName,
  type CurrencyCode,
  type InquiryRecord,
  type InquiryStatus,
  type PropertyRecord,
  type PropertyStatus,
  type PropertyType,
  type SavedPropertyRecord,
  type UserProfile,
  type UserRole,
} from '../types';

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, FIELD_LIMITS.ID_MAX);
}

export interface PropertyInput {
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
}

export function sanitizePropertyPayload(
  input: PropertyInput
): Record<string, unknown> {
  const cleanFeatures = input.features
    .map((f) => clampString(f, FIELD_LIMITS.FEATURE_ITEM_MAX))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.FEATURES_MAX_COUNT);

  const cleanGallery = input.galleryImages
    .map((g) => clampString(g, FIELD_LIMITS.IMAGE_URL_MAX))
    .filter(Boolean)
    .slice(0, FIELD_LIMITS.GALLERY_MAX_COUNT);

  const payload: Record<string, unknown> = {
    title: clampString(input.title, FIELD_LIMITS.TITLE_MAX),
    location: clampString(input.location, FIELD_LIMITS.LOCATION_MAX),
    city: clampString(input.city, FIELD_LIMITS.CITY_MAX),
    country: clampString(input.country, FIELD_LIMITS.COUNTRY_MAX),
    price: Math.min(Math.max(Number(input.price) || 0, 1), FIELD_LIMITS.MAX_PRICE),
    currency: input.currency,
    bedrooms: Math.min(Math.max(Number(input.bedrooms) || 0, 0), 50),
    bathrooms: Math.min(Math.max(Number(input.bathrooms) || 0, 0), 50),
    areaSqFt: Math.min(
      Math.max(Number(input.areaSqFt) || FIELD_LIMITS.MIN_AREA, FIELD_LIMITS.MIN_AREA),
      FIELD_LIMITS.MAX_AREA
    ),
    propertyType: input.propertyType,
    collection: input.collection,
    description: clampString(input.description, FIELD_LIMITS.DESCRIPTION_MAX),
    features: cleanFeatures,
    imageUrl: clampString(input.imageUrl, FIELD_LIMITS.IMAGE_URL_MAX),
    galleryImages: cleanGallery.length > 0 ? cleanGallery : [clampString(input.imageUrl, FIELD_LIMITS.IMAGE_URL_MAX)],
  };

  if (input.subtitle && input.subtitle.trim()) {
    payload.subtitle = clampString(input.subtitle, FIELD_LIMITS.SUBTITLE_MAX);
  }
  if (input.lotSize && input.lotSize.trim()) {
    payload.lotSize = clampString(input.lotSize, FIELD_LIMITS.LOT_SIZE_MAX);
  }
  if (input.architect && input.architect.trim()) {
    payload.architect = clampString(input.architect, FIELD_LIMITS.ARCHITECT_MAX);
  }
  if (typeof input.yearBuilt === 'number' && !Number.isNaN(input.yearBuilt)) {
    payload.yearBuilt = Math.min(Math.max(Math.round(input.yearBuilt), FIELD_LIMITS.MIN_YEAR), FIELD_LIMITS.MAX_YEAR);
  }

  return payload;
}

export async function fetchApprovedProperties(): Promise<PropertyRecord[]> {
  try {
    const q = query(
      collection(db, 'properties'),
      where('status', '==', 'approved'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PropertyRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'properties');
  }
}

export async function fetchSellerProperties(sellerId: string): Promise<PropertyRecord[]> {
  try {
    const q = query(
      collection(db, 'properties'),
      where('sellerId', '==', sellerId),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PropertyRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'properties');
  }
}

export async function fetchAllPropertiesAdmin(): Promise<PropertyRecord[]> {
  try {
    const q = query(collection(db, 'properties'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PropertyRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'properties');
  }
}

export async function createPropertyListing(
  input: PropertyInput,
  seller: { uid: string; fullName: string },
  asAdmin: boolean
): Promise<string> {
  const id = makeDocId('est');
  const sanitized = sanitizePropertyPayload(input);
  const payload: Record<string, unknown> = {
    ...sanitized,
    status: asAdmin ? 'approved' : 'pending',
    featured: false,
    sellerId: seller.uid,
    sellerName: clampString(seller.fullName || 'ESTORA Seller', FIELD_LIMITS.NAME_MAX),
    viewsCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'properties', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `properties/${id}`);
  }
}

export async function updateSellerProperty(
  propertyId: string,
  input: PropertyInput
): Promise<void> {
  const sanitized = sanitizePropertyPayload(input);
  const payload: Record<string, unknown> = {
    ...sanitized,
    status: 'pending',
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, 'properties', propertyId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `properties/${propertyId}`);
  }
}

export async function markPropertySold(propertyId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'properties', propertyId), {
      status: 'sold',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `properties/${propertyId}`);
  }
}

export async function adminUpdatePropertyModeration(
  propertyId: string,
  updates: { status?: PropertyStatus; featured?: boolean; adminNote?: string }
): Promise<void> {
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.featured !== undefined) payload.featured = updates.featured;
  if (updates.adminNote !== undefined) {
    payload.adminNote = clampString(updates.adminNote, FIELD_LIMITS.ADMIN_NOTE_MAX);
  }
  try {
    await updateDoc(doc(db, 'properties', propertyId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `properties/${propertyId}`);
  }
}

export async function deletePropertyListing(propertyId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'properties', propertyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `properties/${propertyId}`);
  }
}

export async function fetchSavedProperties(userId: string): Promise<SavedPropertyRecord[]> {
  try {
    const q = query(
      collection(db, 'savedProperties'),
      where('userId', '==', userId),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SavedPropertyRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'savedProperties');
  }
}

export async function savePropertyForBuyer(
  userId: string,
  property: PropertyRecord
): Promise<void> {
  const savedId = `${userId}_${property.id}`.slice(0, FIELD_LIMITS.ID_MAX);
  try {
    await setDoc(doc(db, 'savedProperties', savedId), {
      userId,
      propertyId: property.id,
      propertyTitle: clampString(property.title, FIELD_LIMITS.TITLE_MAX),
      propertyLocation: clampString(property.location, FIELD_LIMITS.LOCATION_MAX),
      propertyPrice: property.price,
      propertyCurrency: property.currency,
      propertyImageUrl: clampString(property.imageUrl, FIELD_LIMITS.IMAGE_URL_MAX),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `savedProperties/${savedId}`);
  }
}

export async function removeSavedProperty(userId: string, propertyId: string): Promise<void> {
  const savedId = `${userId}_${propertyId}`.slice(0, FIELD_LIMITS.ID_MAX);
  try {
    await deleteDoc(doc(db, 'savedProperties', savedId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `savedProperties/${savedId}`);
  }
}

export async function createInquiry(params: {
  property: PropertyRecord;
  buyer: { uid: string; fullName: string; email: string };
  preferredDate?: string;
  message: string;
}): Promise<string> {
  const id = makeDocId('inq');
  const payload: Record<string, unknown> = {
    propertyId: params.property.id,
    propertyTitle: clampString(params.property.title, FIELD_LIMITS.TITLE_MAX),
    buyerId: params.buyer.uid,
    buyerName: clampString(params.buyer.fullName, FIELD_LIMITS.NAME_MAX),
    buyerEmail: clampString(params.buyer.email, FIELD_LIMITS.EMAIL_MAX),
    sellerId: params.property.sellerId,
    message: clampString(params.message, FIELD_LIMITS.INQUIRY_MESSAGE_MAX),
    status: 'new',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (params.preferredDate && params.preferredDate.trim()) {
    payload.preferredDate = clampString(params.preferredDate, FIELD_LIMITS.PREFERRED_DATE_MAX);
  }
  try {
    await setDoc(doc(db, 'inquiries', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${id}`);
  }
}

export async function fetchBuyerInquiries(buyerId: string): Promise<InquiryRecord[]> {
  try {
    const q = query(
      collection(db, 'inquiries'),
      where('buyerId', '==', buyerId),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function fetchSellerInquiries(sellerId: string): Promise<InquiryRecord[]> {
  try {
    const q = query(
      collection(db, 'inquiries'),
      where('sellerId', '==', sellerId),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function fetchAllInquiriesAdmin(): Promise<InquiryRecord[]> {
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: InquiryStatus,
  sellerNote?: string
): Promise<void> {
  const payload: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (sellerNote !== undefined) {
    payload.sellerNote = clampString(sellerNote, FIELD_LIMITS.SELLER_NOTE_MAX);
  }
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }
}

export async function deleteInquiry(inquiryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${inquiryId}`);
  }
}

export async function fetchAllUsersAdmin(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function adminUpdateUserRole(uid: string, role: UserRole): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function seedShowcasePortfolio(adminUser: {
  uid: string;
  fullName: string;
}): Promise<number> {
  const batch = writeBatch(db);
  for (const item of SHOWCASE_PROPERTIES) {
    const docId = item.id.replace('preview-', 'estora-');
    const ref = doc(db, 'properties', docId);
    batch.set(ref, {
      title: item.title,
      subtitle: item.subtitle ?? '',
      location: item.location,
      city: item.city,
      country: item.country,
      price: item.price,
      currency: item.currency,
      bedrooms: item.bedrooms,
      bathrooms: item.bathrooms,
      areaSqFt: item.areaSqFt,
      lotSize: item.lotSize ?? '',
      yearBuilt: item.yearBuilt ?? 2024,
      architect: item.architect ?? 'ESTORA Atelier',
      propertyType: item.propertyType,
      collection: item.collection,
      description: item.description,
      features: item.features,
      imageUrl: item.imageUrl,
      galleryImages: item.galleryImages,
      status: 'approved',
      featured: item.featured,
      sellerId: adminUser.uid,
      sellerName: clampString(adminUser.fullName || 'ESTORA Private Office', FIELD_LIMITS.NAME_MAX),
      viewsCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
    return SHOWCASE_PROPERTIES.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'properties');
  }
}
