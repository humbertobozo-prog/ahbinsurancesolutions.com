import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  updateDoc,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { Language } from '../types';
import type { ProductInterest, ConsultationMode } from './floridaZipValidator';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const ADMIN_EMAIL = 'humbertobozo@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testConnection(): Promise<void> {
  if (typeof window === 'undefined' || connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export type LeadStatus = 'new' | 'contacted' | 'closed';
export type EmailDeliveryStatus = 'pending' | 'sent' | 'failed';
export type LeadSourceForm = 'eligibility_wizard' | 'direct_contact';

export interface CreateLeadInput {
  name: string;
  email: string;
  phone: string;
  zipCode?: string;
  county: string;
  birthYear?: string;
  region?: string;
  product: ProductInterest;
  consultationMode: ConsultationMode;
  message?: string;
  language: Language;
  sourceForm: LeadSourceForm;
  sourcePath?: string;
  emailDeliveryStatus: EmailDeliveryStatus;
}

export interface LeadRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  zipCode: string;
  county: string;
  birthYear: string;
  region: string;
  product: ProductInterest;
  consultationMode: ConsultationMode;
  message: string;
  language: Language;
  sourceForm: LeadSourceForm;
  sourcePath: string;
  emailDeliveryStatus: EmailDeliveryStatus;
  status: LeadStatus;
  adminNotes: string;
  followUpDate: string;
  createdAt: Timestamp | null;
  updatedAt?: Timestamp | null;
}

const VALID_PRODUCTS: ReadonlySet<string> = new Set([
  'medicare',
  'final-expense',
  'iul',
  'annuities',
  'dental-vision',
  'general',
]);

const VALID_MODES: ReadonlySet<string> = new Set([
  'in_person_scheduled',
  'phone',
  'video',
]);

function clampString(value: string | undefined, maxLength: number): string {
  return (value || '').trim().slice(0, maxLength);
}

function generateSafeLeadId(): string {
  const randomSuffix = Math.random().toString(36).slice(2, 10).replace(/[^a-zA-Z0-9]/g, 'x');
  return `lead_${Date.now()}_${randomSuffix}`.slice(0, 128);
}

export async function saveLeadToFirestore(input: CreateLeadInput): Promise<string> {
  const leadId = generateSafeLeadId();
  const path = `leads/${leadId}`;

  const cleanZip = (input.zipCode || '').replace(/\D/g, '');
  const validZip = /^[0-9]{5}$/.test(cleanZip) ? cleanZip : '';

  const cleanYear = (input.birthYear || '').replace(/\D/g, '');
  const validYear = /^[0-9]{4}$/.test(cleanYear) ? cleanYear : '';

  const safeProduct: ProductInterest = VALID_PRODUCTS.has(input.product) ? input.product : 'general';
  const safeMode: ConsultationMode = VALID_MODES.has(input.consultationMode) ? input.consultationMode : 'phone';
  const safeLanguage: Language = input.language === 'es' ? 'es' : 'en';
  const safeSourceForm: LeadSourceForm =
    input.sourceForm === 'direct_contact' ? 'direct_contact' : 'eligibility_wizard';
  const safeEmailStatus: EmailDeliveryStatus =
    input.emailDeliveryStatus === 'sent' || input.emailDeliveryStatus === 'failed'
      ? input.emailDeliveryStatus
      : 'pending';

  const docData = {
    name: clampString(input.name, 120),
    email: clampString(input.email.toLowerCase(), 160),
    phone: clampString(input.phone, 30),
    zipCode: validZip,
    county: clampString(input.county || 'Alachua', 60),
    birthYear: validYear,
    region: clampString(input.region || 'Florida Resident', 120),
    product: safeProduct,
    consultationMode: safeMode,
    message: clampString(input.message, 2000),
    language: safeLanguage,
    sourceForm: safeSourceForm,
    sourcePath: clampString(
      input.sourcePath || (typeof window !== 'undefined' ? window.location.pathname : '/'),
      160
    ),
    emailDeliveryStatus: safeEmailStatus,
    status: 'new' as const,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'leads', leadId), docData);
    return leadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToAdminLeads(
  onData: (leads: LeadRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const leadsQuery = query(
    collection(db, 'leads'),
    orderBy('createdAt', 'desc'),
    limit(200)
  );

  return onSnapshot(
    leadsQuery,
    (snapshot) => {
      const items: LeadRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: String(d.name || ''),
          email: String(d.email || ''),
          phone: String(d.phone || ''),
          zipCode: String(d.zipCode || ''),
          county: String(d.county || ''),
          birthYear: String(d.birthYear || ''),
          region: String(d.region || ''),
          product: (VALID_PRODUCTS.has(d.product) ? d.product : 'general') as ProductInterest,
          consultationMode: (VALID_MODES.has(d.consultationMode)
            ? d.consultationMode
            : 'phone') as ConsultationMode,
          message: String(d.message || ''),
          language: d.language === 'es' ? 'es' : 'en',
          sourceForm:
            d.sourceForm === 'direct_contact' ? 'direct_contact' : 'eligibility_wizard',
          sourcePath: String(d.sourcePath || '/'),
          emailDeliveryStatus: (d.emailDeliveryStatus || 'pending') as EmailDeliveryStatus,
          status: (d.status || 'new') as LeadStatus,
          adminNotes: typeof d.adminNotes === 'string' ? d.adminNotes : '',
          followUpDate: typeof d.followUpDate === 'string' ? d.followUpDate : '',
          createdAt: d.createdAt instanceof Timestamp ? d.createdAt : null,
          updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt : null,
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'leads');
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function updateLeadStatus(leadId: string, status: LeadStatus): Promise<void> {
  const path = `leads/${leadId}`;
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateLeadCrm(
  leadId: string,
  updates: { adminNotes: string; followUpDate: string }
): Promise<void> {
  const path = `leads/${leadId}`;
  const cleanNotes = clampString(updates.adminNotes, 2000);
  const cleanDateRaw = updates.followUpDate.trim();
  const cleanDate = /^(|[0-9]{4}-[0-9]{2}-[0-9]{2})$/.test(cleanDateRaw)
    ? cleanDateRaw.slice(0, 10)
    : '';
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      adminNotes: cleanNotes,
      followUpDate: cleanDate,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function signInWithGoogleAdmin() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, provider);
}

export async function signOutAdmin() {
  return signOut(auth);
}
