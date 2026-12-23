/**
 * OpenAPI 3.1 specification for SALUGU 360° API (v1.0.0-rc.1).
 */
export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'SALUGU 360° API',
    version: '1.0.0-rc.1',
    description:
      'RESTful API for SALUGU 360° — independent bilingual digital governance platform for Salugu Gram Panchayat (Release Candidate v1.0.0-rc.1, Phases 0–20). Covers auth/RBAC, wards, grievances, tribal legal rights, Gram Sabha, welfare schemes & citizen services, development & exact-paise financial transparency, community development hubs, heritage/culture/media/GIS, unified admin governance, bilingual search, owner-scoped notifications, and SALUGU AI SAHAYAKUDU.',
  },
  servers: [{ url: '/api/v1', description: 'API v1 Base Path' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  tags: [
    { name: 'System', description: 'Health and readiness' },
    { name: 'Auth', description: 'JWT + HttpOnly refresh & password reset' },
    { name: 'Users (Admin)', description: 'RBAC-protected user/role governance' },
    { name: 'Wards', description: 'Public ward profiles & ward-scoped dashboard' },
    { name: 'Grievances', description: 'Smart citizen grievance lifecycle & analytics' },
    { name: 'Legal Rights', description: 'Bilingual tribal constitutional & legal rights centre' },
    {
      name: 'Governance & Gram Sabha',
      description: 'Meetings, resolutions, proposals, GPDP & directory',
    },
    {
      name: 'Schemes & Services',
      description: '18-category welfare schemes, advisory eligibility & citizen services',
    },
    {
      name: 'Development & Finance',
      description: 'Projects, exact integer-paise dashboard & append-only ledger',
    },
    {
      name: 'Community Development',
      description:
        'Education, Youth, Agriculture, Livelihoods, Health, Women, Child & Institutions',
    },
    {
      name: 'Heritage & Culture',
      description: 'Heritage Museum, Festivals, Oral History consent/withdrawal, Tourism & Anthem',
    },
    {
      name: 'Community Media',
      description: 'Moderated community photos, videos, albums, consent, likes, comments & reports',
    },
    {
      name: 'Salugu Connect',
      description: 'Authenticated WebRTC + Socket.IO signaling, appointments, blocks & reports',
    },
    {
      name: 'Media Gallery',
      description: 'Albums, magic-byte/SVG/SSRF upload security & consent withdrawal',
    },
    {
      name: 'Interactive GIS',
      description: 'WGS84 GeoJSON verified public features & honest KI-01 summary',
    },
    {
      name: 'Admin Console',
      description:
        'Unified Overview, Verification Centre, Moderation, Audit Logs, Anthem & Launch settings',
    },
    {
      name: 'Search, Notifications & AI',
      description: 'Bilingual search, owner-scoped notifications & SALUGU AI SAHAYAKUDU',
    },
    { name: 'Public', description: 'Verified-first Panchayat metadata' },
  ],
  paths: {
    '/health': {
      get: { tags: ['System'], summary: 'Health check', responses: { 200: { description: 'OK' } } },
    },
    '/status': {
      get: {
        tags: ['System'],
        summary: 'Readiness summary',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register citizen',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/auth/login': {
      post: { tags: ['Auth'], summary: 'Sign in', responses: { 200: { description: 'OK' } } },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rotate refresh cookie',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoke session',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/auth/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request single-use reset token',
        responses: { 200: { description: 'Accepted' } },
      },
    },
    '/auth/reset-password': {
      post: {
        tags: ['Auth'],
        summary: 'Reset password with token',
        responses: { 200: { description: 'Reset' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Current user',
        responses: { 200: { description: 'OK' } },
      },
      patch: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Update profile',
        responses: { 200: { description: 'OK' } },
      },
      delete: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'DPDP delete',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/users': {
      get: {
        tags: ['Users (Admin)'],
        security: [{ bearerAuth: [] }],
        summary: 'List users',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/users/roles': {
      get: {
        tags: ['Users (Admin)'],
        security: [{ bearerAuth: [] }],
        summary: 'List roles',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/users/{id}': {
      get: {
        tags: ['Users (Admin)'],
        security: [{ bearerAuth: [] }],
        summary: 'Get user',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/users/{id}/status': {
      patch: {
        tags: ['Users (Admin)'],
        security: [{ bearerAuth: [] }],
        summary: 'Update status',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/users/{id}/role': {
      patch: {
        tags: ['Users (Admin)'],
        security: [{ bearerAuth: [] }],
        summary: 'Update role & wards',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/wards': {
      get: {
        tags: ['Wards'],
        summary: 'Public ward directory',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Wards'],
        security: [{ bearerAuth: [] }],
        summary: 'Create ward',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/wards/{wardNumber}': {
      get: {
        tags: ['Wards'],
        summary: 'Public ward profile',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/wards/{id}': {
      patch: {
        tags: ['Wards'],
        security: [{ bearerAuth: [] }],
        summary: 'Update ward',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/wards/{id}/dashboard': {
      get: {
        tags: ['Wards'],
        security: [{ bearerAuth: [] }],
        summary: 'Ward dashboard',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/grievances/guest': {
      post: {
        tags: ['Grievances'],
        summary: 'Guest grievance submit (returns one-time PIN)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/grievances/track': {
      post: {
        tags: ['Grievances'],
        summary: 'Track grievance by code + PIN (strips internal notes)',
        responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
      },
    },
    '/grievances/mine': {
      get: {
        tags: ['Grievances'],
        security: [{ bearerAuth: [] }],
        summary: 'Own grievances',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/grievances/analytics': {
      get: {
        tags: ['Grievances'],
        security: [{ bearerAuth: [] }],
        summary: 'Real MongoDB grievance analytics',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/grievances': {
      get: {
        tags: ['Grievances'],
        security: [{ bearerAuth: [] }],
        summary: 'Staff queue (auto-scoped for Ward Rep)',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Grievances'],
        security: [{ bearerAuth: [] }],
        summary: 'Authenticated submit',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/grievances/{id}': {
      get: {
        tags: ['Grievances'],
        security: [{ bearerAuth: [] }],
        summary: 'View grievance',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/grievances/{id}/assign': {
      patch: {
        tags: ['Grievances'],
        security: [{ bearerAuth: [] }],
        summary: 'Assign officer/dept',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/grievances/{id}/status': {
      patch: {
        tags: ['Grievances'],
        security: [{ bearerAuth: [] }],
        summary: 'Transition status',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/grievances/{id}/notes': {
      post: {
        tags: ['Grievances'],
        security: [{ bearerAuth: [] }],
        summary: 'Add staff note',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/grievances/{id}/feedback': {
      post: {
        tags: ['Grievances'],
        summary: 'Submit 1..5 resolution feedback',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/grievances/{id}/reopen': {
      post: {
        tags: ['Grievances'],
        security: [{ bearerAuth: [] }],
        summary: 'Reopen resolved/closed grievance',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/legal/articles': {
      get: {
        tags: ['Legal Rights'],
        summary: 'Search published legal articles (drafts hidden)',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Legal Rights'],
        security: [{ bearerAuth: [] }],
        summary: 'Create legal article draft (legal:draft)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/legal/articles/{slug}': {
      get: {
        tags: ['Legal Rights'],
        summary: 'Published legal article detail with primary sources',
        responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
      },
    },
    '/legal/articles/{id}': {
      patch: {
        tags: ['Legal Rights'],
        security: [{ bearerAuth: [] }],
        summary: 'Update legal draft & append versionHistory (legal:draft)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/legal/articles/{id}/submit-review': {
      post: {
        tags: ['Legal Rights'],
        security: [{ bearerAuth: [] }],
        summary: 'Submit draft for legal_reviewer review',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/legal/articles/{id}/verify': {
      post: {
        tags: ['Legal Rights'],
        security: [{ bearerAuth: [] }],
        summary: 'Verify against primary sources (blocks author self-verify)',
        responses: { 200: { description: 'OK' }, 403: { description: 'Self-verify blocked' } },
      },
    },
    '/legal/articles/{id}/publish': {
      post: {
        tags: ['Legal Rights'],
        security: [{ bearerAuth: [] }],
        summary: 'Publish verified article (legal:verify)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/legal/manage/articles': {
      get: {
        tags: ['Legal Rights'],
        security: [{ bearerAuth: [] }],
        summary: 'Editorial queue including drafts (legal:draft)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/legal/sources': {
      get: {
        tags: ['Legal Rights'],
        summary: 'Primary legal source registry',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Legal Rights'],
        security: [{ bearerAuth: [] }],
        summary: 'Add primary source (legal:verify)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/legal/constitution': {
      get: {
        tags: ['Legal Rights'],
        summary: 'Interactive constitutional articles index',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/legal/assistance': {
      get: {
        tags: ['Legal Rights'],
        summary: 'Bilingual citizen rights-assistance guide',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/governance/meetings': {
      get: {
        tags: ['Governance & Gram Sabha'],
        summary: 'Published Gram Sabha meetings (drafts hidden)',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Governance & Gram Sabha'],
        security: [{ bearerAuth: [] }],
        summary: 'Schedule draft Gram Sabha meeting (gramsabha:manage)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/governance/meetings/{id}': {
      get: {
        tags: ['Governance & Gram Sabha'],
        summary: 'Published meeting details + linked resolutions',
        responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
      },
      patch: {
        tags: ['Governance & Gram Sabha'],
        security: [{ bearerAuth: [] }],
        summary: 'Update meeting & append versionHistory (gramsabha:manage)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/governance/meetings/{id}/publish': {
      post: {
        tags: ['Governance & Gram Sabha'],
        security: [{ bearerAuth: [] }],
        summary: 'Publish meeting notice / approved minutes (gramsabha:manage)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/governance/resolutions': {
      get: {
        tags: ['Governance & Gram Sabha'],
        summary: 'Published Gram Sabha resolutions',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Governance & Gram Sabha'],
        security: [{ bearerAuth: [] }],
        summary: 'Create resolution draft (gramsabha:manage)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/governance/proposals': {
      get: {
        tags: ['Governance & Gram Sabha'],
        summary: 'Approved informal citizen suggestions (non-binding)',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Governance & Gram Sabha'],
        summary: 'Submit informal citizen suggestion (returns PRP tracking code)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/governance/proposals/track': {
      post: {
        tags: ['Governance & Gram Sabha'],
        summary: 'Track non-binding citizen proposal (requires code + CSPRNG PIN)',
        responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
      },
    },
    '/governance/proposals/{id}/review': {
      patch: {
        tags: ['Governance & Gram Sabha'],
        security: [{ bearerAuth: [] }],
        summary: 'Moderate & respond to proposal (community:moderate)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/governance/directory': {
      get: {
        tags: ['Governance & Gram Sabha'],
        summary: '9-tier Panchayat, Mandal, District & ITDA governance hierarchy',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/governance/gpdp-priorities': {
      get: {
        tags: ['Governance & Gram Sabha'],
        summary: '12 bilingual GPDP thematic priority domains',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/governance/social-audit': {
      get: {
        tags: ['Governance & Gram Sabha'],
        summary: '4-step social audit & RTI awareness guide',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/schemes': {
      get: {
        tags: ['Schemes & Services'],
        summary: 'Search published schemes across 18 categories (drafts hidden)',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Schemes & Services'],
        security: [{ bearerAuth: [] }],
        summary: 'Create scheme draft (schemes:write)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/schemes/categories': {
      get: {
        tags: ['Schemes & Services'],
        summary: '18 scheme categories with published counts',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/schemes/services': {
      get: {
        tags: ['Schemes & Services'],
        summary: 'Verified Digital Citizen Services directory',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/schemes/eligibility': {
      post: {
        tags: ['Schemes & Services'],
        summary: 'Stateless advisory eligibility guide (zero PII stored)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/schemes/{slug}': {
      get: {
        tags: ['Schemes & Services'],
        summary: 'Published scheme detail',
        responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
      },
    },
    '/schemes/{id}': {
      patch: {
        tags: ['Schemes & Services'],
        security: [{ bearerAuth: [] }],
        summary: 'Update scheme draft (schemes:write)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/schemes/{id}/verify': {
      post: {
        tags: ['Schemes & Services'],
        security: [{ bearerAuth: [] }],
        summary: 'Verify scheme against official portal (blocks author self-verify)',
        responses: { 200: { description: 'OK' }, 403: { description: 'Self-verify blocked' } },
      },
    },
    '/schemes/{id}/publish': {
      post: {
        tags: ['Schemes & Services'],
        security: [{ bearerAuth: [] }],
        summary: 'Publish verified scheme',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/development/categories': {
      get: {
        tags: ['Development & Finance'],
        summary: '18 development project categories with published counts',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/development/funding-info': {
      get: {
        tags: ['Development & Finance'],
        summary: '9 bilingual funding source guides (eGramSwaraj, AuditOnline, FinCom, MGNREGA)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/development/dashboard': {
      get: {
        tags: ['Development & Finance'],
        summary: 'Strict integer-paise financial dashboard (null ≠ ₹0, zero double-counting)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/development/projects': {
      get: {
        tags: ['Development & Finance'],
        summary: 'Search published development projects (drafts hidden)',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Development & Finance'],
        security: [{ bearerAuth: [] }],
        summary: 'Create project draft (projects:write, ward-scoped)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/development/projects/{slug}': {
      get: {
        tags: ['Development & Finance'],
        summary: 'Published project detail + ledger transactions',
        responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
      },
    },
    '/development/projects/{id}': {
      patch: {
        tags: ['Development & Finance'],
        security: [{ bearerAuth: [] }],
        summary: 'Update project draft (preserves omitted paise fields)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/development/projects/{id}/verify': {
      post: {
        tags: ['Development & Finance'],
        security: [{ bearerAuth: [] }],
        summary: 'Verify project (blocks author self-verification)',
        responses: { 200: { description: 'OK' }, 403: { description: 'Self-verify blocked' } },
      },
    },
    '/development/projects/{id}/publish': {
      post: {
        tags: ['Development & Finance'],
        security: [{ bearerAuth: [] }],
        summary: 'Publish verified project',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/development/transactions': {
      post: {
        tags: ['Development & Finance'],
        security: [{ bearerAuth: [] }],
        summary: 'Append integer-paise financial ledger entry (idempotencyKey unique)',
        responses: { 201: { description: 'Created' }, 409: { description: 'Duplicate' } },
      },
    },
    '/development/transactions/{id}/reverse': {
      post: {
        tags: ['Development & Finance'],
        security: [{ bearerAuth: [] }],
        summary: 'Create traceable reversal entry (never silently overwrites)',
        responses: { 200: { description: 'Reversed' } },
      },
    },
    '/community/resources': {
      get: {
        tags: ['Community Development'],
        summary: 'Search 7-domain bilingual community knowledge resources (drafts hidden)',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Community Development'],
        security: [{ bearerAuth: [] }],
        summary: 'Create community resource draft (content:draft)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/community/resources/{id}/verify': {
      post: {
        tags: ['Community Development'],
        security: [{ bearerAuth: [] }],
        summary: 'Independently verify resource (blocks self-verify)',
        responses: { 200: { description: 'OK' }, 403: { description: 'Self-verify blocked' } },
      },
    },
    '/community/institutions': {
      get: {
        tags: ['Community Development'],
        summary: 'Verified local community institutions directory (honest empty until populated)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/heritage/articles': {
      get: {
        tags: ['Heritage & Culture'],
        summary: 'Search public non-restricted heritage, culture & tourism records',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Heritage & Culture'],
        security: [{ bearerAuth: [] }],
        summary: 'Draft heritage article (requires guardianConsentRef for minors)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/heritage/articles/{slug}': {
      get: {
        tags: ['Heritage & Culture'],
        summary: 'Public heritage article detail',
        responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
      },
    },
    '/heritage/articles/{id}/withdraw': {
      post: {
        tags: ['Heritage & Culture'],
        security: [{ bearerAuth: [] }],
        summary: 'Withdraw cultural/oral history consent immediately',
        responses: { 200: { description: 'Withdrawn' } },
      },
    },
    '/heritage/events': {
      get: {
        tags: ['Heritage & Culture'],
        summary: 'Verified public cultural events',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/heritage/sources': {
      get: {
        tags: ['Heritage & Culture'],
        summary: 'Official heritage, tourism & GIS source registry',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/heritage/anthem': {
      get: {
        tags: ['Heritage & Culture'],
        summary: 'Official Mana Salugu Anthem slot status (no autoplay)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/media/albums': {
      get: {
        tags: ['Media Gallery'],
        summary: 'Published public media albums',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/media/adapter-status': {
      get: {
        tags: ['Media Gallery'],
        summary: 'Storage adapter configuration status (no secrets)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/media/validate-upload': {
      post: {
        tags: ['Media Gallery'],
        security: [{ bearerAuth: [] }],
        summary: 'Validate MIME allowlist, size, filename traversal & magic bytes',
        responses: { 200: { description: 'Accepted' }, 400: { description: 'Rejected' } },
      },
    },
    '/gis/summary': {
      get: {
        tags: ['Interactive GIS'],
        summary: 'Honest GIS coverage summary (KI-01 pending) & OSM attribution',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/gis/features': {
      get: {
        tags: ['Interactive GIS'],
        summary: 'Public non-sensitive WGS84 GeoJSON features',
        responses: { 200: { description: 'OK' } },
      },
      post: {
        tags: ['Interactive GIS'],
        security: [{ bearerAuth: [] }],
        summary: 'Draft validated WGS84 GeoJSON feature (content:draft)',
        responses: { 201: { description: 'Created' } },
      },
    },
    '/admin/overview': {
      get: {
        tags: ['Admin Console'],
        security: [{ bearerAuth: [] }],
        summary: 'Real live collection stats & system health (analytics:read)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/admin/verification-queue': {
      get: {
        tags: ['Admin Console'],
        security: [{ bearerAuth: [] }],
        summary: 'Unified pending verification queue (separate verification/editorial/consent)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/admin/moderation': {
      get: {
        tags: ['Admin Console'],
        security: [{ bearerAuth: [] }],
        summary: 'Pending proposals, media drafts & withdrawn heritage items',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/admin/audit-logs': {
      get: {
        tags: ['Admin Console'],
        security: [{ bearerAuth: [] }],
        summary: 'Read-only filtered audit trail (audit:read, PII redacted)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/admin/audit-logs/export': {
      get: {
        tags: ['Admin Console'],
        security: [{ bearerAuth: [] }],
        summary: 'Formula-injection-safe CSV audit export (audit:read)',
        responses: { 200: { description: 'CSV' } },
      },
    },
    '/admin/anthem': {
      get: {
        tags: ['Admin Console'],
        security: [{ bearerAuth: [] }],
        summary: 'Get anthem configuration',
        responses: { 200: { description: 'OK' } },
      },
      patch: {
        tags: ['Admin Console'],
        security: [{ bearerAuth: [] }],
        summary: 'Update authorized anthem config (settings:manage, autoplay always false)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/admin/settings/launch-intro': {
      patch: {
        tags: ['Admin Console'],
        security: [{ bearerAuth: [] }],
        summary: 'Toggle optional skippable Grand Launch Welcome overlay',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/search': {
      get: {
        tags: ['Search, Notifications & AI'],
        summary: 'Bilingual public search (excludes private grievances & restricted culture)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/search/suggestions': {
      get: {
        tags: ['Search, Notifications & AI'],
        summary: 'Bilingual suggested search queries',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/notifications': {
      get: {
        tags: ['Search, Notifications & AI'],
        security: [{ bearerAuth: [] }],
        summary: 'List owner-scoped in-app notifications',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/notifications/unread-count': {
      get: {
        tags: ['Search, Notifications & AI'],
        security: [{ bearerAuth: [] }],
        summary: 'Unread count for authenticated user',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/notifications/{id}/read': {
      patch: {
        tags: ['Search, Notifications & AI'],
        security: [{ bearerAuth: [] }],
        summary: 'Mark own notification as read',
        responses: { 200: { description: 'OK' }, 404: { description: 'Not found' } },
      },
    },
    '/notifications/read-all': {
      post: {
        tags: ['Search, Notifications & AI'],
        security: [{ bearerAuth: [] }],
        summary: 'Mark all own notifications read',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/ai/status': {
      get: {
        tags: ['Search, Notifications & AI'],
        summary: 'SALUGU AI SAHAYAKUDU provider mode & privacy status',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/ai/ask': {
      post: {
        tags: ['Search, Notifications & AI'],
        summary: 'KB-only RAG query (prompt-injection & PII guarded, abstains when unsupported)',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/public/panchayat': {
      get: {
        tags: ['Public'],
        summary: 'Salugu GP profile',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/public/verification-summary': {
      get: {
        tags: ['Public'],
        summary: 'Real verification counts',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/public/settings': {
      get: {
        tags: ['Public'],
        summary: 'Public feature flags',
        responses: { 200: { description: 'OK' } },
      },
    },
    '/public/announcements': {
      get: {
        tags: ['Public'],
        summary: 'Public announcements',
        responses: { 200: { description: 'OK' } },
      },
    },
  },
};
