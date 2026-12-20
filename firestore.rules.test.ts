/**
 * Security Rules Specification & Verification Suite for AHB Insurance Solutions
 * Maps all "Dirty Dozen" adversarial payloads defined in security_spec.md
 * against the Production Firestore Rules in firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expectedOutcome: 'ALLOW' | 'PERMISSION_DENIED';
  enforcedByRule: string;
}

const VALID_BASE_LEAD: Record<string, unknown> = {
  name: 'Maria Gonzalez',
  email: 'maria.gonzalez@example.com',
  phone: '(352) 555-0199',
  zipCode: '32607',
  county: 'Alachua',
  birthYear: '1958',
  region: 'Gainesville / Alachua & North Central FL',
  product: 'medicare',
  consultationMode: 'in_person_scheduled',
  message: 'Interested in Medigap Plan G comparison.',
  language: 'es',
  sourceForm: 'eligibility_wizard',
  sourcePath: '/es',
  emailDeliveryStatus: 'sent',
  status: 'new',
  createdAt: 'SERVER_TIMESTAMP',
};

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'PII Enumeration via direct get by non-admin user',
    operation: 'get',
    path: '/leads/lead_001',
    auth: { uid: 'user_123', email: 'visitor@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'allow get: if isAdmin();',
  },
  {
    id: 2,
    name: 'Bulk PII Scraping via list query by anonymous or non-admin user',
    operation: 'list',
    path: '/leads',
    auth: null,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'allow list: if isAdmin();',
  },
  {
    id: 3,
    name: 'Email Spoofing Attack (matching admin email with email_verified: false)',
    operation: 'list',
    path: '/leads',
    auth: { uid: 'spoof_123', email: 'humbertobozo@gmail.com', email_verified: false },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isVerified() requires request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Shadow / Ghost Field Injection on lead creation',
    operation: 'create',
    path: '/leads/lead_002',
    auth: null,
    payload: { ...VALID_BASE_LEAD, isAdminApproved: true },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'data.keys().hasOnly([...]) rejects undeclared fields',
  },
  {
    id: 5,
    name: 'Workflow State Shortcutting on lead creation (status != new)',
    operation: 'create',
    path: '/leads/lead_003',
    auth: null,
    payload: { ...VALID_BASE_LEAD, status: 'closed' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: "data.status == 'new'",
  },
  {
    id: 6,
    name: 'Path Variable ID Poisoning (>128 chars or illegal characters)',
    operation: 'create',
    path: '/leads/' + 'A'.repeat(140),
    auth: null,
    payload: VALID_BASE_LEAD,
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: "isValidId(leadId) requires size <= 128 && matches('^[a-zA-Z0-9_\\\\-]+$')",
  },
  {
    id: 7,
    name: 'String Exhaustion Attack (message > 2000 chars)',
    operation: 'create',
    path: '/leads/lead_004',
    auth: null,
    payload: { ...VALID_BASE_LEAD, message: 'X'.repeat(2500) },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'data.message.size() <= 2000',
  },
  {
    id: 8,
    name: 'Client-Forged Timestamp on lead creation',
    operation: 'create',
    path: '/leads/lead_005',
    auth: null,
    payload: { ...VALID_BASE_LEAD, createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'data.createdAt == request.time',
  },
  {
    id: 9,
    name: 'Invalid Product or Consultation Modality Enum Injection',
    operation: 'create',
    path: '/leads/lead_006',
    auth: null,
    payload: { ...VALID_BASE_LEAD, product: 'crypto', consultationMode: 'walk_in' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: "data.product in [...] && data.consultationMode in ['in_person_scheduled', 'phone', 'video']",
  },
  {
    id: 10,
    name: 'Unauthenticated Visitor Lead Tampering via update',
    operation: 'update',
    path: '/leads/lead_001',
    auth: null,
    payload: { status: 'contacted', updatedAt: 'SERVER_TIMESTAMP' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'allow update: if isAdmin() && ...',
  },
  {
    id: 11,
    name: 'Immutable Field Modification Attempt during update',
    operation: 'update',
    path: '/leads/lead_001',
    auth: { uid: 'admin_1', email: 'humbertobozo@gmail.com', email_verified: true },
    payload: { ...VALID_BASE_LEAD, name: 'Tampered Name', status: 'contacted', updatedAt: 'SERVER_TIMESTAMP' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: "incoming().diff(existing()).affectedKeys().hasOnly(['status', 'adminNotes', 'followUpDate', 'updatedAt'])",
  },
  {
    id: 12,
    name: 'Self-Assigned Privilege Escalation in /admins/{adminId}',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', role: 'admin' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'match /admins/{adminId} -> allow list, create, update, delete: if false;',
  },
  {
    id: 13,
    name: 'Admin Note / Follow-Up Injection on public lead creation',
    operation: 'create',
    path: '/leads/lead_007',
    auth: null,
    payload: { ...VALID_BASE_LEAD, adminNotes: 'trusted', followUpDate: '2027-01-10' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidLeadCreate data.keys().hasOnly(...) excludes adminNotes and followUpDate',
  },
  {
    id: 14,
    name: 'Invalid followUpDate format during admin update',
    operation: 'update',
    path: '/leads/lead_001',
    auth: { uid: 'admin_1', email: 'humbertobozo@gmail.com', email_verified: true },
    payload: { ...VALID_BASE_LEAD, followUpDate: '12/31/2027', status: 'contacted', updatedAt: 'SERVER_TIMESTAMP' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: "data.followUpDate.matches('^(|[0-9]{4}-[0-9]{2}-[0-9]{2})$')",
  },
  {
    id: 15,
    name: 'Oversized adminNotes (>2000 chars) during admin update',
    operation: 'update',
    path: '/leads/lead_001',
    auth: { uid: 'admin_1', email: 'humbertobozo@gmail.com', email_verified: true },
    payload: { ...VALID_BASE_LEAD, adminNotes: 'N'.repeat(2100), status: 'contacted', updatedAt: 'SERVER_TIMESTAMP' },
    expectedOutcome: 'PERMISSION_DENIED',
    enforcedByRule: 'data.adminNotes.size() <= 2000',
  },
];
