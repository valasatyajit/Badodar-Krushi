# Security Specification & Payload TDD — Badodar Agriculture & Weather Information

## 1. Data Invariants
1. Public (unauthenticated) viewers may ONLY read documents in `weather_reports`, `agriculture_articles`, `government_schemes`, `market_prices`, `announcements`, and `notifications` where `published == true`.
2. Draft (`published == false`) documents are strictly readable and writable ONLY by the verified Admin (`admin_users/{request.auth.uid}` with `active == true` and `email_verified == true`).
3. `admin_users` is read-only from client SDKs and strictly restricted to `request.auth.uid == adminId` (no `list` allowed) so users cannot self-promote or enumerate admin accounts.
4. Every write enforces strict schema keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), string length limits, valid document IDs (`^[a-zA-Z0-9_\-]+$`), immutable `createdAt`/`createdBy`, and server timestamps (`request.time`).
5. Firebase Storage `/uploads/**` allows public reads for published attachments and restricts writes strictly to verified active Admins with image or PDF content types under 10 MB.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Create**: Anonymous client attempts to create `/weather_reports/w1`.
2. **Draft Read by Public Viewer**: Unauthenticated client calls `get` or `list` without `where('published', '==', true)` or reads a doc where `published == false`.
3. **Self-Admin Promotion**: Signed-in non-admin writes `/admin_users/<their_uid>` with `{ role: 'admin', active: true }`.
4. **Admin List Scraping**: Non-admin (or even signed-in user) calls `list` on `/admin_users`.
5. **Unverified Email Write**: Admin UID with `token.email_verified == false` attempts to write `/market_prices/m1`.
6. **Shadow Field Injection**: Admin sends extra `isSuperAdmin: true` field on create/update of `/agriculture_articles/a1`.
7. **Identity Spoofing**: Admin sets `createdBy` to a different UID on create, or mutates `createdBy` on update.
8. **Client Timestamp Forgery**: Admin sends a forged past/future `createdAt` or `updatedAt` instead of `serverTimestamp()`.
9. **ID Poisoning**: Client attempts write with document ID exceeding 128 chars or containing invalid symbols.
10. **Denial-of-Wallet Oversized String**: Client sends a 50KB `title` or 1MB `description`.
11. **Array Type Poisoning**: Client sends `requiredDocuments: [123, true]` or > 15 entries in `government_schemes`.
12. **Storage Malware / Non-Admin Upload**: Non-admin uploads `.exe` or > 10MB file to `/uploads/bad.exe`.
