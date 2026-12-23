/**
 * Canonical RBAC permission keys and 12 system roles aligned with docs/ROLE_PERMISSION_MATRIX.md.
 * Least-privilege by default; users may NEVER self-assign privileged roles.
 */
export const PERMISSIONS = [
  // Grievances
  { key: 'grievances:create', module: 'grievances', description: 'Submit new grievances' },
  {
    key: 'grievances:read_own',
    module: 'grievances',
    description: 'View own submitted grievances',
  },
  {
    key: 'grievances:read_ward',
    module: 'grievances',
    description: 'View grievances in assigned ward(s)',
  },
  {
    key: 'grievances:read_all',
    module: 'grievances',
    description: 'View all grievances across Panchayat',
  },
  {
    key: 'grievances:assign',
    module: 'grievances',
    description: 'Assign grievances to officers/departments',
  },
  {
    key: 'grievances:update_status',
    module: 'grievances',
    description: 'Update grievance workflow status',
  },
  {
    key: 'grievances:notes_internal',
    module: 'grievances',
    description: 'Read/write internal staff grievance notes',
  },
  {
    key: 'grievances:escalate',
    module: 'grievances',
    description: 'Escalate overdue or critical grievances',
  },
  // Wards & Representatives
  {
    key: 'wards:write_own',
    module: 'wards',
    description: 'Update assigned ward profile and announcements',
  },
  { key: 'wards:manage', module: 'wards', description: 'Create and manage all wards' },
  {
    key: 'reps:manage',
    module: 'representatives',
    description: 'Manage public representative directory',
  },
  // Schemes & Content
  {
    key: 'schemes:write',
    module: 'schemes',
    description: 'Create and edit government scheme drafts',
  },
  { key: 'content:draft', module: 'content', description: 'Create and edit public content drafts' },
  { key: 'content:publish', module: 'content', description: 'Approve and publish public content' },
  { key: 'media:write', module: 'media', description: 'Upload and manage media assets' },
  { key: 'docs:write', module: 'documents', description: 'Upload and manage public documents' },
  // Legal Awareness (Maker-Checker)
  { key: 'legal:draft', module: 'legal', description: 'Draft tribal rights & legal articles' },
  {
    key: 'legal:verify',
    module: 'legal',
    description: 'Verify and publish legal articles against primary sources',
  },
  // Governance & Transparency
  {
    key: 'gramsabha:manage',
    module: 'gramsabha',
    description: 'Manage Gram Sabha notices, minutes & resolutions',
  },
  {
    key: 'projects:write',
    module: 'projects',
    description: 'Create and update development projects',
  },
  {
    key: 'finance:write',
    module: 'finance',
    description: 'Manage publishable financial disclosures',
  },
  // Verification & Community
  {
    key: 'verification:submit',
    module: 'verification',
    description: 'Submit records for verification review',
  },
  {
    key: 'verification:approve',
    module: 'verification',
    description: 'Approve or reject verification records',
  },
  {
    key: 'community:moderate',
    module: 'community',
    description: 'Moderate community proposals and feedback',
  },
  // Administration & Security
  { key: 'users:read', module: 'users', description: 'View user accounts (non-secret fields)' },
  { key: 'users:manage', module: 'users', description: 'Manage citizen accounts and suspensions' },
  {
    key: 'roles:manage',
    module: 'roles',
    description: 'Create/edit roles and assign privileged roles',
  },
  {
    key: 'analytics:read',
    module: 'analytics',
    description: 'View internal administrative analytics',
  },
  {
    key: 'audit:read',
    module: 'audit',
    description: 'View append-only security and admin audit logs',
  },
  {
    key: 'settings:manage',
    module: 'settings',
    description: 'Modify platform configuration and feature flags',
  },
];

const ALL_PERMISSION_KEYS = PERMISSIONS.map((p) => p.key);

export const ROLES = [
  {
    key: 'public_visitor',
    name: { en: 'Public Visitor', te: 'సాధారణ సందర్శకుడు' },
    description: 'Unauthenticated reader; may submit and track guest grievances with a token.',
    permissions: ['grievances:create'],
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: true,
  },
  {
    key: 'citizen',
    name: { en: 'Citizen', te: 'పౌరుడు' },
    description: 'Registered resident managing own grievances, profile, and consent preferences.',
    permissions: ['grievances:create', 'grievances:read_own'],
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: true,
  },
  {
    key: 'ward_representative',
    name: { en: 'Ward Representative', te: 'వార్డు ప్రతినిధి' },
    description: 'Manages own assigned ward profile, announcements, and ward grievance queue.',
    permissions: [
      'grievances:create',
      'grievances:read_own',
      'grievances:read_ward',
      'grievances:update_status',
      'grievances:notes_internal',
      'wards:write_own',
    ],
    wardScoped: true,
    isSystemRole: true,
    activeInMvp: true,
  },
  {
    key: 'grievance_officer',
    name: { en: 'Grievance Officer', te: 'ఫిర్యాదుల అధికారి' },
    description: 'Triages, assigns, tracks SLAs, adds internal notes, and resolves grievances.',
    permissions: [
      'grievances:read_all',
      'grievances:assign',
      'grievances:update_status',
      'grievances:notes_internal',
      'grievances:escalate',
      'analytics:read',
    ],
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: true,
  },
  {
    key: 'department_coordinator',
    name: { en: 'Department Coordinator', te: 'శాఖా సమన్వయకర్త' },
    description: 'Coordinates department-tagged grievances and project updates.',
    permissions: [
      'grievances:read_all',
      'grievances:update_status',
      'grievances:notes_internal',
      'projects:write',
    ],
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: false,
  },
  {
    key: 'content_manager',
    name: { en: 'Content Manager', te: 'కంటెంట్ నిర్వాహకుడు' },
    description: 'Drafts schemes, announcements, legal drafts, media, and documents.',
    permissions: [
      'schemes:write',
      'content:draft',
      'legal:draft',
      'media:write',
      'docs:write',
      'verification:submit',
    ],
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: true,
  },
  {
    key: 'legal_reviewer',
    name: { en: 'Legal Content Reviewer', te: 'చట్టపరమైన సమాచార సమీక్షకుడు' },
    description: 'Verifies and publishes tribal rights articles against primary sources.',
    permissions: ['legal:draft', 'legal:verify', 'verification:submit', 'verification:approve'],
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: true,
  },
  {
    key: 'community_moderator',
    name: { en: 'Community Moderator', te: 'కమ్యూనిటీ మోడరేటర్' },
    description: 'Moderates citizen proposals, suggestions, and feedback.',
    permissions: ['community:moderate'],
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: false,
  },
  {
    key: 'panchayat_official',
    name: { en: 'Authorized Panchayat Official', te: 'అధికారిక పంచాయతీ ఉద్యోగి' },
    description: 'Drafts Gram Sabha records, resolutions, and financial disclosures.',
    permissions: [
      'grievances:read_all',
      'gramsabha:manage',
      'projects:write',
      'finance:write',
      'verification:submit',
    ],
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: false,
  },
  {
    key: 'sarpanch',
    name: { en: 'Sarpanch (Upon Authorization)', te: 'సర్పంచ్ (అధికారిక అనుమతితో)' },
    description: 'Executive read/review role enabled only upon formal authorization.',
    permissions: ['grievances:read_all', 'analytics:read', 'verification:submit'],
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: false,
  },
  {
    key: 'panchayat_admin',
    name: { en: 'Panchayat Admin', te: 'పంచాయతీ అడ్మిన్' },
    description: 'Manages wards, content publishing, verification queue, citizens, and audit view.',
    permissions: ALL_PERMISSION_KEYS.filter(
      (k) => !['roles:manage', 'settings:manage'].includes(k)
    ),
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: true,
  },
  {
    key: 'super_admin',
    name: { en: 'Super Admin', te: 'సూపర్ అడ్మిన్' },
    description: 'Full platform governance, role assignment, audit trail, and security settings.',
    permissions: ALL_PERMISSION_KEYS,
    wardScoped: false,
    isSystemRole: true,
    activeInMvp: true,
  },
];
