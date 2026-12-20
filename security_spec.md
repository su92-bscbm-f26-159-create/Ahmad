# ESTORA Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Identity Isolation**: Users may only read and update their own `/users/{userId}` document (admins may read all). PII (`email`, `phone`) is never publicly exposed or listable by non-admins.
2. **No Self-Assigned Admin**: On profile creation, `role` is restricted to `'buyer'` or `'seller'`. On update, `role` is immutable for non-admins.
3. **Property Moderation Integrity**: Listings created by sellers must start with `status: 'pending'` and `featured: false`. Sellers cannot self-approve listings or modify `sellerId` or `createdAt`.
4. **Public Visibility Gate**: Unauthenticated or third-party users can only `get` or `list` `/properties/{propertyId}` where `status == 'approved'`. Sellers see their own listings; admins see all.
5. **Relational Integrity**: Saved properties (`/savedProperties/{savedId}`) and inquiries (`/inquiries/{inquiryId}`) require the referenced `propertyId` document to exist in `/properties/{propertyId}`, and `inquiries.sellerId` must match the target property's `sellerId`.
6. **Terminal State Locking**: Once a property reaches `status == 'sold'` or an inquiry reaches `'completed'` or `'cancelled'`, non-admins cannot mutate it.
7. **Temporal & Volumetric Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time`. Every string and list enforces explicit `.size()` boundaries.

## 2. The Dirty Dozen Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Admin Registration**: `POST /users/{uid}` with `{ role: "admin" }`.
2. **Role Escalation Update**: `PATCH /users/{uid}` updating `{ role: "admin" }` as non-admin.
3. **PII Blanket List**: `LIST /users` as a signed-in buyer or seller.
4. **Shadow Ghost Field**: `POST /properties/{id}` adding undeclared field `{ isVerified: true }`.
5. **Seller Self-Approval**: `POST /properties/{id}` with `{ status: "approved", featured: true }` as seller.
6. **Owner Spoofing**: `POST /properties/{id}` setting `{ sellerId: "victim-uid" }`.
7. **ID Poisoning**: `PUT /properties/invalid!id$with*spaces` or ID > 128 chars.
8. **Value Poisoning**: `PATCH /properties/{id}` setting `description` to a 10,000-character string.
9. **Draft Listing Leak**: `GET /properties/{pendingId}` as an unrelated buyer.
10. **Cross-Tenant Inquiry Read**: `GET /inquiries/{otherId}` where caller is neither `buyerId`, `sellerId`, nor admin.
11. **Client Timestamp Forgery**: `POST /inquiries/{id}` with `{ createdAt: "2020-01-01T00:00:00Z" }` instead of `request.time`.
12. **Terminal State Override**: `PATCH /inquiries/{completedId}` changing `status` back to `'scheduled'` as non-admin.
