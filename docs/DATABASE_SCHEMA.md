# Database Schema Specification (Tier-1 MVP) — SALUGU 360°

> **Engine:** MongoDB (Atlas M0 `ap-south-1` recommended) · **ODM:** Mongoose 9 (`timestamps: true`, strict mode)
> **Privacy Rule:** Never store Aadhaar numbers, private land records, caste certificates, OTPs, banking details, or medical records.

## Shared Embedded Sub-Schemas

### `localizedTextSchema` (`{ _id: false }`)

```js
{
  en: { type: String, required: true, trim: true },
  te: { type: String, default: '', trim: true } // UI shows fallback badge if empty
}
```

### `verificationMetaSchema` (`{ _id: false }`)

```js
{
  status: {
    type: String,
    enum: ['verified', 'pending_verification', 'outdated', 'development_sample', 'archived'],
    default: 'pending_verification',
    index: true
  },
  sourceTitle: { type: String, trim: true },
  sourceUrl: { type: String, trim: true },
  publisher: { type: String, trim: true },
  publishedDate: Date,
  lastVerifiedDate: Date,
  reviewerId: { type: ObjectId, ref: 'User' },
  reviewNotes: { type: String, trim: true },
  nextReviewDate: Date
}
```

---

## Tier-1 MVP Collections (15 Core)

| Collection                 | Required Fields & Core Shape                                                                                                                                                                                                                                                                                                                                                                                                                                      | Indexes / Unique                                                                                           | Security / Retention                                                                    |
| :------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- |
| **`panchayats`**           | `name{en,te}`, `slug`, `lgdCode`, `mandal`, `district`, `state`, `pincode`, `declaredWardCount`, `isIndependentInitiative` (`true`), `demographics` (aggregate only), `location` (GeoJSON Point), `verification`                                                                                                                                                                                                                                                  | Unique `slug`; unique sparse `lgdCode`                                                                     | Public read; Super Admin write                                                          |
| **`permissions`**          | `key` (`module:action`), `module`, `description`                                                                                                                                                                                                                                                                                                                                                                                                                  | Unique `key`                                                                                               | Admin read; seeded                                                                      |
| **`roles`**                | `key`, `name{en,te}`, `permissions[]` (String keys), `wardScoped` (`Boolean`), `isSystemRole`                                                                                                                                                                                                                                                                                                                                                                     | Unique `key`                                                                                               | Admin read; Super Admin write                                                           |
| **`users`**                | `fullName`, `email`, `phone`, `passwordHash`, `roleId` (ref Role), `panchayatId`, `assignedWardIds[]` (ref Ward), `preferredLang` (`en`/`te`), `status` (`active`/`suspended`), `refreshTokenHash`, `consent{privacyAcceptedAt, emailUpdates}`, `lastLoginAt`                                                                                                                                                                                                     | Unique `email`; idx `roleId`, `assignedWardIds`                                                            | **Never public.** Self/Admin only; delete anonymizes PII per DPDP                       |
| **`wards`**                | `panchayatId`, `wardNumber` (`Number >= 1`), `name{en,te}`, `habitations[]`, `geoBoundary` (nullable GeoJSON Polygon), `aggregateStats` (`households`, `population`, `note`), `infrastructureSummary`, `priorities[]`, `verification`                                                                                                                                                                                                                             | Unique `(panchayatId, wardNumber)`                                                                         | Public read (zero household PII); WardRep scoped write                                  |
| **`representatives`**      | `panchayatId`, `wardId` (nullable), `userId` (nullable), `roleTitle{en,te}`, `name`, `termStart`, `termEnd`, `publicContact`, `isCurrent`, `verification`                                                                                                                                                                                                                                                                                                         | Idx `(panchayatId, wardId, isCurrent)`                                                                     | Only verified official contacts public                                                  |
| **`grievances`**           | `trackingCode` (`SLG-YYYY-NNNNNN`), `lookupTokenHash`, `panchayatId`, `wardId`, `category` (15 enum), `title`, `description`, `attachments[]` (`url, publicId, mimeType, sizeBytes`), `geoPoint` (optional + `geoConsent`), `isGuest`, `submittedBy` (nullable), `contactEmailRedacted`, `status` (enum lifecycle), `priority`, `department`, `assignedTo`, `slaDueDate`, `resolutionEvidence[]`, `satisfactionRating` (`1..5`), `isOfficialGovtLinked` (`false`) | Unique `trackingCode`; idx `(wardId, status, createdAt: -1)`, `(submittedBy, createdAt: -1)`, `slaDueDate` | **Zero public PII.** Guest lookup requires `trackingCode + lookupToken`. Retain 3–5 yrs |
| **`grievance_histories`**  | `grievanceId`, `actorId`, `action`, `fromStatus`, `toStatus`, `note`, `isInternal` (`Boolean`), `attachments[]`                                                                                                                                                                                                                                                                                                                                                   | Idx `(grievanceId, createdAt: 1)`                                                                          | Append-only; `isInternal: true` stripped for citizens                                   |
| **`schemes`**              | `panchayatId`, `slug`, `title{en,te}`, `category` (18 enum), `department`, `objective{en,te}`, `eligibility{en,te}`, `benefits{en,te}`, `requiredDocs[]`, `applicationProcess{en,te}`, `officialUrl`, `helpline`, `deadline`, `status` (`active`/`expired`/`inactive`/`unverified`), `keywords[]`, `verification`                                                                                                                                                 | Unique `slug`; idx `(category, status)`, text idx EN/TE                                                    | Public read; Content/Admin write                                                        |
| **`legal_sources`**        | `title`, `officialUrl`, `publisher`, `actNumber`, `year`, `documentType`, `lastCheckedAt`                                                                                                                                                                                                                                                                                                                                                                         | Idx `year`, `publisher`                                                                                    | Public read; Legal Reviewer write                                                       |
| **`legal_articles`**       | `slug`, `title{en,te}`, `category`, `provisionType`, `statutoryRef`, `simpleExplanation{en,te}`, `example{en,te}`, `applicability{en,te}`, `limitations{en,te}`, `faqs[]`, `responsibleInstitution`, `sourceIds[]` (ref `LegalSource`), `disclaimerRequired` (`true`), `verification`                                                                                                                                                                             | Unique `slug`; idx `(category, 'verification.status')`                                                     | Public read; Maker-Checker publish via `legal_reviewer`                                 |
| **`development_projects`** | `panchayatId`, `wardId`, `title{en,te}`, `category`, `financialYear`, `approvedBudget`, `sanctionedAmount`, `allocatedAmount`, `releasedAmount`, `actualExpenditure`, `startDate`, `expectedEndDate`, `progressPercent` (`0..100`), `status`, `contractorPublicInfo`, `beforePhotos[]`, `afterPhotos[]`, `docIds[]`, `verification`                                                                                                                               | Idx `(wardId, financialYear, status)`                                                                      | Public read (publishable data only); Admin write                                        |
| **`announcements`**        | `panchayatId`, `wardId` (nullable), `type` (`notice`/`news`/`emergency`), `title{en,te}`, `body{en,te}`, `isPinned`, `expiresAt`, `attachments[]`, `verification`                                                                                                                                                                                                                                                                                                 | Idx `(type, isPinned, createdAt: -1)`                                                                      | Public read; Content / WardRep (own ward) / Admin                                       |
| **`audit_logs`**           | `actorId`, `actorRole`, `action`, `resourceType`, `resourceId`, `wardId`, `beforeDiff`, `afterDiff`, `ipHash`, `userAgent`                                                                                                                                                                                                                                                                                                                                        | Idx `(createdAt: -1)`, `(actorId, createdAt)`, `(resourceType, resourceId)`                                | Append-only; Super/Panchayat Admin read only; retain 1–3 yrs                            |
| **`verification_records`** | `entityType`, `entityId`, `sourceTitle`, `sourceUrl`, `status`, `reviewerId`, `notes`, `checkedAt`, `nextReviewDate`                                                                                                                                                                                                                                                                                                                                              | Idx `(entityType, entityId)`, `(status, nextReviewDate)`                                                   | Admin/Reviewer write; summary public on `/data-sources`                                 |

_(MVP also includes lightweight `settings` key-value collection for public banner/feature flags, plus Tier-2/3 collections documented in the Master Blueprint added in Phases 10–16.)_

## Example `Development Sample` Ward Document (Seed Only!)

```json
{
  "wardNumber": 1,
  "name": { "en": "Ward 1 (Development Sample)", "te": "వార్డు 1 (అభివృద్ధి నమూనా)" },
  "habitations": ["Sample Habitation A"],
  "geoBoundary": null,
  "aggregateStats": {
    "households": null,
    "population": null,
    "note": "Pending official verification"
  },
  "verification": {
    "status": "development_sample",
    "reviewNotes": "Replace with official Paderu MPDO ward record before production."
  }
}
```
