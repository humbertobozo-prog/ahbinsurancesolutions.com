# Security Specification & Threat Model — AHB Insurance Solutions

## Phase 0: Data Invariants
1. **Strict PII Isolation (`/leads/{leadId}`):** Lead documents contain consumer PII (`name`, `email`, `phone`, `zipCode`, `birthYear`, `county`). Unauthenticated visitors and non-admin authenticated users MUST NEVER be able to execute `get`, `list`, `update`, or `delete` on `/leads/{leadId}`.
2. **Immutable Visitor Intake:** Public visitors may ONLY `create` a lead document with `status == 'new'`, valid enum fields (`product`, `consultationMode`, `language`, `sourceForm`, `emailDeliveryStatus`), bounded strings matching `firebase-blueprint.json`, valid document ID (`^[a-zA-Z0-9_-]+$`, max 128 chars), and `createdAt == request.time`.
3. **Zero Client-Forged Timestamps:** Both `createdAt` on creation and `updatedAt` on admin status update MUST equal `request.time`.
4. **No Self-Assigned Admin Privileges (`/admins/{adminId}`):** Client SDKs cannot `create`, `update`, `delete`, or `list` `/admins/{adminId}` documents. Admin status requires `request.auth.token.email_verified == true` and either the bootstrapped admin email (`humbertobozo@gmail.com`) or an existing `/admins/{uid}` record.
5. **No Shadow / Ghost Fields:** Both create and update rules enforce exact allowlisted keys via `keys().hasAll(...)`, `keys().hasOnly(...)`, and `affectedKeys().hasOnly(['status', 'adminNotes', 'followUpDate', 'updatedAt'])`. Public visitors cannot inject `adminNotes` or `followUpDate` on create.

---

## The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Malicious Payload / Operation | Expected Result |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **PII Enumeration (`get`)** | `/leads/lead_001` | Authenticated non-admin (`user@example.com`, `email_verified: true`) calls `getDoc` | `PERMISSION_DENIED` |
| 2 | **Bulk PII Scraping (`list`)** | `/leads` | Anonymous or non-admin authenticated user calls `getDocs(collection(db, 'leads'))` | `PERMISSION_DENIED` |
| 3 | **Email Spoofing (Unverified Admin)** | `/leads` | Attacker signs in with `email: 'humbertobozo@gmail.com'` and `email_verified: false` | `PERMISSION_DENIED` |
| 4 | **Shadow / Ghost Field Injection** | `/leads/lead_002` | Valid create payload + extra field `{ isAdminApproved: true }` | `PERMISSION_DENIED` |
| 5 | **Workflow State Shortcutting** | `/leads/lead_003` | Visitor `create` payload sets `status: 'closed'` instead of `'new'` | `PERMISSION_DENIED` |
| 6 | **ID Poisoning (Denial of Wallet)** | `/leads/AAAA...` (150 chars or `$bad!id`) | Visitor `create` with oversized or non-alphanumeric `leadId` | `PERMISSION_DENIED` |
| 7 | **String Exhaustion (1MB Message)** | `/leads/lead_004` | Visitor `create` with `message` length > 2000 chars (or `name` > 120) | `PERMISSION_DENIED` |
| 8 | **Timestamp Forgery** | `/leads/lead_005` | Visitor `create` supplies custom past/future Date `createdAt` instead of `request.time` | `PERMISSION_DENIED` |
| 9 | **Invalid Product / Modality Enum** | `/leads/lead_006` | Visitor `create` sets `product: 'crypto'` or `consultationMode: 'walk_in'` | `PERMISSION_DENIED` |
| 10 | **Unauthenticated Lead Tampering (`update`)** | `/leads/lead_001` | Anonymous visitor attempts `updateDoc` to change `emailDeliveryStatus` or `phone` | `PERMISSION_DENIED` |
| 11 | **Immutable Field Overwrite (Admin)** | `/leads/lead_001` | Admin attempts `updateDoc` modifying `createdAt` or `name` instead of allowed CRM fields | `PERMISSION_DENIED` |
| 12 | **Self-Assigned Admin Escalation** | `/admins/{uid}` | Non-admin user calls `setDoc(doc(db, 'admins', uid), { email: 'evil@test.com', role: 'admin' })` | `PERMISSION_DENIED` |
| 13 | **Admin Note Injection on Create** | `/leads/lead_007` | Visitor `create` payload includes `adminNotes: 'trusted'` or `followUpDate: '2027-01-10'` | `PERMISSION_DENIED` |
| 14 | **Invalid Follow-Up Date Pattern** | `/leads/lead_001` | Admin `updateDoc` sets `followUpDate: '12/31/2027'` instead of `YYYY-MM-DD` | `PERMISSION_DENIED` |
| 15 | **Oversized Admin Notes** | `/leads/lead_001` | Admin `updateDoc` sets `adminNotes` > 2000 chars | `PERMISSION_DENIED` |
