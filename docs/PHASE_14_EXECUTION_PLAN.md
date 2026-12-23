> **Status:** SAVED — NOT STARTED (Project temporarily paused; awaiting explicit user authorization to resume.)
> **Saved At:** December 23, 2026
> **Resume Command:** "Antigravity, resume SALUGU 360° from Phase 14."

---

# APPROVED — START PHASE 14: CULTURE, HERITAGE, MEDIA, RESPONSIBLE TOURISM & INTERACTIVE GIS

Phase 13 is approved. Proceed immediately with Phase 14 of SALUGU 360° according to the original master blueprint.

Act as a senior MERN architect, tribal heritage researcher, digital archivist, GIS engineer, cultural preservation specialist, creative UI/UX designer, media security engineer and QA specialist.

Build a visually outstanding, culturally respectful and geographically accurate digital heritage ecosystem.

## 1. Mandatory Previous Phase Audit

- Verify live MongoDB Atlas connectivity with strict TLS.
- Preserve all functionality and existing records from Phases 0–13.
- Reconfirm 18 schemes, 15 citizen services, 12 legal guides, 14 legal sources and 21 community resources.
- Preserve all unresolved verification issues.
- Recheck concurrent financial reversal protection.
- Verify that reversal creation and original transaction updates remain consistent if an operation fails midway.
- Recheck financial publication integrity, RBAC, ward isolation and grievance privacy.
- Audit specialist review permissions for health and legal content.
- Correct any oversimplification suggesting that all sickle cell disease cases are exclusively HbSS. Other disease genotypes exist, including HbSC and HbS/beta-thalassemia.
- Keep health content pending qualified professional review.
- Resolve genuine regression defects before proceeding.

## 2. Digital Tribal Heritage Museum

Create a comprehensive bilingual digital heritage archive covering:

- Tribal history
- Community histories
- Traditional languages and dialects
- Oral traditions
- Folk stories
- Traditional knowledge
- Indigenous architecture
- Traditional agricultural practices
- Handicrafts
- Bamboo craftsmanship
- Traditional clothing
- Food culture
- Folk music
- Traditional dance
- Community festivals
- Intergenerational knowledge preservation
- Tribal contributions to society
- Constitutional protection of tribal culture

Distinguish general ASR regional information from verified Salugu-specific heritage.

Never fabricate historical events, tribal identities, community customs, oral histories or sacred traditions.

Obtain appropriate community consent before publishing community-owned or restricted cultural knowledge.

## 3. Culture & Festivals Centre

Build a dedicated cultural awareness experience featuring:

- Dhimsa dance awareness
- Regional folk dances
- Traditional musical instruments
- Cultural festivals
- Traditional arts
- Community celebrations
- Tribal literature
- Cultural education for children
- Heritage preservation awareness

Support cultural event listings with verified dates, organizers, locations and sources.

Do not invent upcoming events or assign regional traditions to Salugu without evidence.

Do not publish restricted ceremonies, sacred practices or private community information without authorization.

## 4. Digital Oral History Archive

Design an extensible archive for voluntarily contributed:

- Elder interviews
- Village memories
- Traditional stories
- Historical photographs
- Community experiences
- Local language recordings
- Agricultural knowledge
- Cultural preservation narratives

Implement consent metadata, attribution, language information, transcription support, publication approval and withdrawal requests.

Do not automatically publish contributed recordings.

Do not collect or publish sensitive personal information unnecessarily.

Require appropriate guardian consent and additional safeguards for any permitted media involving minors.

## 5. Responsible Tourism & Environmental Awareness

Create a responsible tourism information centre covering:

- Eastern Ghats landscapes
- Forest conservation
- Regional waterfalls
- Coffee plantations
- Rural tourism
- Tribal handicrafts
- Community-based tourism
- Environmental responsibility
- Waste reduction
- Local livelihoods
- Respectful visitor behaviour
- Cultural etiquette

Use verified official tourism information.

Clearly distinguish attractions elsewhere in ASR district from attractions within Salugu Gram Panchayat.

Never fabricate tourism destinations, entry fees, routes, opening hours, accommodation availability or transport schedules.

Do not expose sensitive sacred locations, protected wildlife locations or restricted forest areas.

Do not implement booking or payment functionality without explicit approval.

## 6. Interactive GIS & Village Mapping

Use React Leaflet and Leaflet with an appropriate OpenStreetMap-compatible tile provider.

Follow the selected provider's attribution, usage and caching policies.

Create an extensible interactive map supporting:

- Gram Panchayat boundaries
- Ward boundaries
- Habitations
- Village settlements
- Public roads
- Government schools
- Anganwadi centres
- Healthcare facilities
- Drinking water infrastructure
- Public government offices
- Community halls
- Agricultural infrastructure
- Verified development projects
- Public emergency facilities
- Public cultural landmarks

Every geographic record must include:

- Bilingual name
- Geographic feature type
- Latitude and longitude or valid GeoJSON geometry
- Source reference
- Geographic accuracy metadata
- Verification status
- Last verified date
- Public visibility status

Use WGS84 coordinates and correct GeoJSON longitude-latitude ordering.

Validate coordinate ranges and geometry integrity.

Never invent coordinates, ward boundaries, habitation locations or institutional markers.

## 7. Geographic Verification & Privacy

- Keep KI-01 open until official Salugu boundaries, ward count and geographic records are verified.
- Do not assume that 18 wards are officially confirmed.
- Distinguish revenue village boundaries from Gram Panchayat administrative boundaries.
- Use authoritative LGD, government GIS, Panchayat records and properly licensed geographic sources.
- Clearly label regional map views as regional, not verified Salugu boundaries.
- Display an honest empty-map state when verified local coordinates are unavailable.
- Never place fictional markers on the production map.
- Do not publicly map private residences, vulnerable households, individual health records or sensitive grievance locations.
- Do not collect continuous citizen location data.

## 8. Premium GIS User Experience

Implement:

- Interactive map navigation
- Zoom controls
- Layer toggles
- Category filters
- Ward filters
- Searchable verified locations
- Marker clustering where necessary
- Accessible marker details
- Full-screen map mode
- Responsive mobile map layout
- Map legends
- Source attribution
- Last verification information
- Accessible list-based alternatives to the map

Integrate existing ward, development and community institution records without duplicating inconsistent geographic data.

Handle map tile failures gracefully.

Avoid paid GIS services unless explicitly approved.

## 9. Photo & Video Media Gallery

Build a premium digital media gallery with:

- Responsive masonry photo grid
- Photo albums
- Cultural event albums
- Village development albums
- Nature and landscape albums
- Heritage collections
- Video gallery
- Historical document archive
- Image lightbox
- Full-screen viewing
- Bilingual captions
- Photographer attribution
- Copyright and licensing information
- Search and category filters
- Lazy loading
- Optimized image delivery

Use only appropriately licensed or authorized media.

Do not present stock or AI-generated imagery as genuine photographs of Salugu residents, buildings, events or development works.

Clearly label illustrative imagery.

## 10. Secure Media Management

Inspect the existing media architecture before implementation.

Support secure media metadata management and, where safely configured, authorized uploads.

Implement:

- File size restrictions
- File type allowlists
- Magic-byte validation
- Safe image decoding
- Metadata and EXIF location removal
- Randomized storage identifiers
- Upload rate limiting
- Access controls
- Moderation queues
- Copyright information
- Consent tracking
- Publication approval
- Safe deletion and withdrawal workflows

Prevent executable uploads, path traversal, SVG-based XSS and malicious file handling.

Never accept arbitrary remote URLs for server-side fetching without SSRF protections.

Do not store large binary media files directly in ordinary MongoDB documents.

If Cloudinary or another media provider is not configured, create a secure adapter and document setup requirements.

Do not create paid accounts or request secret credentials through chat.

## 11. Premium Cultural UI/UX

This phase must deliver a major visual improvement while preserving the established SALUGU 360° identity.

Use:

- Eastern Ghats-inspired visual elements
- Nature-inspired colour palettes
- Culturally respectful decorative motifs
- Cinematic heritage sections
- High-quality licensed imagery
- Elegant typography
- Responsive galleries
- Historical timelines
- Interactive heritage cards
- Subtle scroll animations
- Smooth page transitions
- Accessible micro-interactions
- Reduced-motion support

Use existing Tailwind CSS and React architecture.

Use Three.js only if it provides meaningful visual value without harming accessibility or mobile performance.

Avoid heavy decorative effects, excessive dependencies and stereotypical tribal imagery.

## 12. Frontend Routes

Implement or extend appropriate routes such as:

- `/culture`
- `/heritage`
- `/heritage/:slug`
- `/festivals`
- `/tourism`
- `/gallery`
- `/gallery/:slug`
- `/map`

Inspect the original blueprint and existing routes before implementation.

Provide complete English and Telugu localization, mobile responsiveness, keyboard navigation, loading states, empty states and error handling.

Ensure all newly implemented pages are discoverable through the main navigation or appropriate category navigation.

## 13. MERN Backend Architecture

Reuse existing collections wherever practical.

Implement or extend appropriate models for:

- HeritageArticle
- CulturalEvent
- OralHistory
- MediaAsset
- MediaAlbum
- GeographicFeature
- TourismResource
- ConsentRecord
- SourceReference

Avoid unnecessary collection duplication.

Implement:

- Secure REST APIs
- Zod validation
- Pagination
- Search
- Category filters
- MongoDB geospatial indexes
- GeoJSON validation
- Editorial workflows
- Independent verification
- Publication restrictions
- Audit logs
- Idempotent seed scripts
- OpenAPI documentation

Never seed fictional local heritage, events, photographs or geographic records into live Atlas.

## 14. Administrative Management

Provide secure administrative workflows for:

- Heritage content creation
- Bilingual translation management
- Cultural event management
- Media album management
- Media moderation
- Geographic record management
- Source management
- Consent management
- Verification requests
- Independent approval
- Publication
- Corrections
- Archival and withdrawal

Reuse existing RBAC permissions where appropriate.

Prevent self-verification and unauthorized cross-ward modifications.

Maintain traceable audit history.

## 15. Official Research & Cultural Sources

Research appropriate sources including:

- Ministry of Tribal Affairs
- Tribal Research Institutes
- Anthropological Survey of India
- Andhra Pradesh Tribal Welfare Department
- ASR District official resources
- Andhra Pradesh Tourism
- Ministry of Culture
- Local Government Directory
- Authoritative geographic datasets
- OpenStreetMap licensing and attribution documentation

Recognize that government sources alone may not establish community consent for publishing traditional knowledge.

Maintain separate source verification, cultural consent and editorial publication statuses.

## 16. Security, GIS & Media Testing

Execute tests covering:

- Invalid coordinates
- Invalid GeoJSON
- Unauthorized geographic modifications
- Private geographic data exposure
- Map layer filtering
- Empty map behaviour
- Map tile failure handling
- Unsafe media uploads
- Invalid file signatures
- Oversized files
- Malicious filenames
- Unsafe external links
- Media publication restrictions
- Consent withdrawal
- Maker-checker verification
- RBAC restrictions
- Duplicate seed prevention
- Financial regression tests
- English–Telugu translation parity
- Responsive gallery layouts
- Keyboard accessibility
- Reduced-motion support

Run the complete backend regression suite, frontend tests, Playwright E2E tests, lint checks, production build, dependency vulnerability audit and live Atlas API verification.

Fix actual defects rather than suppressing diagnostics.

## 17. Documentation

Update:

- PROJECT_STATUS.md
- KNOWN_ISSUES.md
- TEST_REPORT.md
- SECURITY_AUDIT.md
- CHANGELOG.md
- IMAGE_ATTRIBUTION_REGISTRY.md

Create:

- CULTURAL_HERITAGE_SOURCE_REGISTRY.md
- CULTURAL_CONSENT_POLICY.md
- GIS_DATA_DICTIONARY.md
- GIS_VERIFICATION_CHECKLIST.md
- MEDIA_UPLOAD_SECURITY_POLICY.md
- RESPONSIBLE_TOURISM_GUIDELINES.md
- SALUGU_FIELD_DATA_COLLECTION_TEMPLATE.md

Document all unresolved local geographic, cultural and media verification requirements.

## 18. Execution Authorization

You are authorized to perform routine workspace edits, necessary dependency installation, local server restarts, testing, browser verification and bug fixes.

Do not unnecessarily pause during Phase 14.

If a non-critical blocker occurs, document it and continue independent work.

Never expose secrets, weaken TLS, delete existing records, fabricate official information, purchase services or deploy without explicit approval.

## 19. Completion Report

After completing Phase 14, provide:

- Complete implementation summary
- All new frontend routes
- Live Atlas record counts
- Heritage verification status
- Media attribution evidence
- Cultural consent status
- GIS source and boundary verification status
- Map provider and attribution details
- Desktop and mobile screenshots
- English and Telugu screenshots
- Security test evidence
- Complete regression test results
- Production build performance
- Remaining known issues
- Next phase deliverables according to the original master blueprint

Finally, explicitly ask:

“Phase 14 is completed. May I proceed with Phase 15?”

START PHASE 14 NOW.
