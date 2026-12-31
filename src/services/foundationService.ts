import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_METRICS,
  STARTER_SCHOLARS,
  STARTER_UPDATES,
} from '../data/seedData';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BOOTSTRAP_FOUNDER_EMAIL,
  CASE_CODE_REGEX,
  DONATION_REF_REGEX,
  EMAIL_REGEX,
  LIMITS,
  type AidRequest,
  type AidRequestStatus,
  type Donation,
  type DonationFrequency,
  type DonationFund,
  type DonationStatus,
  type FoundationMetrics,
  type ImpactCategory,
  type ImpactStatus,
  type ImpactUpdate,
  type MobileMoneyAccount,
  type MobileMoneyConfig,
  type PaymentMethod,
  type Scholar,
  type ScholarCategory,
  type ScholarStatus,
  type UrgencyLevel,
  type Volunteer,
  type VolunteerSkill,
  type VolunteerStatus,
} from '../types/foundation';

function cleanStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function generateDonationRef(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `VFD-${stamp}-${rand}`;
}

export function computeScholarStatus(raisedAmount: number, tuitionGoal: number): ScholarStatus {
  if (raisedAmount >= tuitionGoal) return 'funded';
  if (raisedAmount > 0) return 'partially_funded';
  return 'open';
}

export async function checkIsAdmin(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (emailVerified && email === BOOTSTRAP_FOUNDER_EMAIL) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    // Non-admins may not have access or doc may not exist; return false silently.
    return false;
  }
}

/* -------------------- PUBLIC READS -------------------- */

export async function fetchPublicScholars(): Promise<Scholar[]> {
  const path = 'scholars';
  try {
    const q = query(
      collection(db, path),
      where('status', 'in', ['open', 'partially_funded', 'funded']),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Scholar, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllScholarsAdmin(): Promise<Scholar[]> {
  const path = 'scholars';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Scholar, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedUpdates(): Promise<ImpactUpdate[]> {
  const path = 'impactUpdates';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(20),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ImpactUpdate, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllUpdatesAdmin(): Promise<ImpactUpdate[]> {
  const path = 'impactUpdates';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ImpactUpdate, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchFoundationMetrics(): Promise<FoundationMetrics | null> {
  const path = 'foundationConfig/metrics';
  try {
    const snap = await getDoc(doc(db, 'foundationConfig', 'metrics'));
    if (!snap.exists()) return null;
    return snap.data() as FoundationMetrics;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/* -------------------- SCOPED USER & ADMIN READS -------------------- */

export async function fetchMyDonations(uid: string): Promise<Donation[]> {
  const path = 'donations';
  try {
    const q = query(collection(db, path), where('donorUid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Donation, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllDonationsAdmin(): Promise<Donation[]> {
  const path = 'donations';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Donation, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyVolunteers(uid: string): Promise<Volunteer[]> {
  const path = 'volunteers';
  try {
    const q = query(collection(db, path), where('applicantUid', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Volunteer, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllVolunteersAdmin(): Promise<Volunteer[]> {
  const path = 'volunteers';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Volunteer, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyAidRequests(uid: string): Promise<AidRequest[]> {
  const path = 'aidRequests';
  try {
    const q = query(collection(db, path), where('submittedByUid', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AidRequest, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAidRequestsAdmin(): Promise<AidRequest[]> {
  const path = 'aidRequests';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AidRequest, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/* -------------------- MUTATIONS -------------------- */

export interface CreateDonationInput {
  donorName: string;
  donorEmail: string;
  amount: number;
  frequency: DonationFrequency;
  fund: DonationFund;
  paymentMethod: PaymentMethod;
  scholarId: string;
  scholarLabel: string;
  dedicationNote: string;
}

export async function createDonationPledge(input: CreateDonationInput): Promise<{ id: string; referenceCode: string }> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to record your pledge.');

  const donorName = cleanStr(input.donorName, LIMITS.fullName.max);
  const donorEmail = cleanStr(input.donorEmail, LIMITS.email.max);
  const scholarId = cleanStr(input.scholarId, 128);
  const scholarLabel = cleanStr(input.scholarLabel, 80);
  const dedicationNote = cleanStr(input.dedicationNote, LIMITS.dedicationMax);
  const amount = Number(input.amount);

  if (donorName.length < LIMITS.fullName.min) throw new Error('Please enter your full name.');
  if (!EMAIL_REGEX.test(donorEmail)) throw new Error('Please enter a valid email address.');
  if (!Number.isFinite(amount) || amount < 1 || amount > 100000) {
    throw new Error('Pledge amount must be between $1 and $100,000.');
  }

  const referenceCode = generateDonationRef();
  if (!DONATION_REF_REGEX.test(referenceCode)) {
    throw new Error('Unable to generate a valid reference code.');
  }

  const id = generateId('don');
  const path = `donations/${id}`;
  try {
    await setDoc(doc(db, 'donations', id), {
      referenceCode,
      donorUid: user.uid,
      donorName,
      donorEmail,
      amount,
      frequency: input.frequency,
      fund: input.fund,
      paymentMethod: input.paymentMethod,
      scholarId,
      scholarLabel,
      dedicationNote,
      status: 'pledged' as DonationStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, referenceCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface CreateVolunteerInput {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  skillsArea: VolunteerSkill;
  availability: string;
  message: string;
}

export async function createVolunteerApplication(input: CreateVolunteerInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to submit your volunteer application.');

  const fullName = cleanStr(input.fullName, LIMITS.fullName.max);
  const email = cleanStr(input.email, LIMITS.email.max);
  const phone = cleanStr(input.phone, LIMITS.phone.max);
  const location = cleanStr(input.location, LIMITS.location.max);
  const availability = cleanStr(input.availability, LIMITS.availability.max);
  const message = cleanStr(input.message, LIMITS.messageMax);

  if (fullName.length < LIMITS.fullName.min) throw new Error('Please enter your full name.');
  if (!EMAIL_REGEX.test(email)) throw new Error('Please enter a valid email address.');
  if (phone.length < LIMITS.phone.min) throw new Error('Please enter a valid phone number.');
  if (location.length < LIMITS.location.min) throw new Error('Please enter your city or district.');
  if (availability.length < LIMITS.availability.min) throw new Error('Please share your availability.');

  const id = generateId('vol');
  const path = `volunteers/${id}`;
  try {
    await setDoc(doc(db, 'volunteers', id), {
      applicantUid: user.uid,
      fullName,
      email,
      phone,
      location,
      skillsArea: input.skillsArea,
      availability,
      message,
      status: 'new' as VolunteerStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export interface CreateAidRequestInput {
  submitterName: string;
  submitterEmail: string;
  submitterPhone: string;
  relationship: string;
  childFirstName: string;
  childAge: number;
  gradeLevel: string;
  schoolName: string;
  district: string;
  estimatedFee: number;
  category: ScholarCategory;
  urgency: UrgencyLevel;
  story: string;
}

export async function createAidRequest(input: CreateAidRequestInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to submit a referral.');

  const submitterName = cleanStr(input.submitterName, LIMITS.fullName.max);
  const submitterEmail = cleanStr(input.submitterEmail, LIMITS.email.max);
  const submitterPhone = cleanStr(input.submitterPhone, LIMITS.phone.max);
  const relationship = cleanStr(input.relationship, LIMITS.relationship.max);
  const childFirstName = cleanStr(input.childFirstName, 50);
  const childAge = Number(input.childAge);
  const gradeLevel = cleanStr(input.gradeLevel, LIMITS.gradeLevel.max);
  const schoolName = cleanStr(input.schoolName, LIMITS.schoolName.max);
  const district = cleanStr(input.district, LIMITS.district.max);
  const estimatedFee = Number(input.estimatedFee);
  const story = cleanStr(input.story, LIMITS.story.max);

  if (submitterName.length < LIMITS.fullName.min) throw new Error('Please enter your name.');
  if (!EMAIL_REGEX.test(submitterEmail)) throw new Error('Please enter a valid email address.');
  if (submitterPhone.length < LIMITS.phone.min) throw new Error('Please enter a valid contact phone.');
  if (childFirstName.length < 1) throw new Error("Please enter the child's first name.");
  if (!Number.isFinite(childAge) || childAge < 3 || childAge > 24) {
    throw new Error('Child age must be between 3 and 24.');
  }
  if (!Number.isFinite(estimatedFee) || estimatedFee <= 0 || estimatedFee > 50000) {
    throw new Error('Estimated fee must be between $1 and $50,000.');
  }
  if (story.length < LIMITS.story.min) {
    throw new Error('Please provide at least 15 characters describing the need.');
  }

  const id = generateId('aid');
  const path = `aidRequests/${id}`;
  try {
    await setDoc(doc(db, 'aidRequests', id), {
      submittedByUid: user.uid,
      submitterName,
      submitterEmail,
      submitterPhone,
      relationship,
      childFirstName,
      childAge,
      gradeLevel,
      schoolName,
      district,
      estimatedFee,
      category: input.category,
      urgency: input.urgency,
      story,
      status: 'pending' as AidRequestStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/* -------------------- ADMIN ACTIONS -------------------- */

export interface SaveScholarInput {
  id?: string;
  caseCode: string;
  firstName: string;
  age: number;
  gradeLevel: string;
  category: ScholarCategory;
  district: string;
  termLabel: string;
  tuitionGoal: number;
  raisedAmount: number;
  summary: string;
  needs: string[];
  urgency: UrgencyLevel;
}

export async function saveScholarAdmin(input: SaveScholarInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');

  const caseCode = cleanStr(input.caseCode.toUpperCase(), LIMITS.caseCode.max);
  if (!CASE_CODE_REGEX.test(caseCode) || caseCode.length < LIMITS.caseCode.min) {
    throw new Error('Case code must start with VF- followed by letters, numbers, or hyphens.');
  }
  const firstName = cleanStr(input.firstName, LIMITS.firstName.max);
  const gradeLevel = cleanStr(input.gradeLevel, LIMITS.gradeLevel.max);
  const district = cleanStr(input.district, LIMITS.district.max);
  const termLabel = cleanStr(input.termLabel, LIMITS.termLabel.max);
  const summary = cleanStr(input.summary, LIMITS.summary.max);
  const age = Number(input.age);
  const tuitionGoal = Number(input.tuitionGoal);
  const raisedAmount = Math.max(0, Number(input.raisedAmount) || 0);
  const needs = input.needs
    .map((n) => cleanStr(n, LIMITS.needItemMaxLen))
    .filter((n) => n.length > 0)
    .slice(0, LIMITS.needsMaxItems);

  if (summary.length < LIMITS.summary.min) throw new Error('Summary must be at least 10 characters.');
  if (!Number.isFinite(tuitionGoal) || tuitionGoal <= 0) throw new Error('Tuition goal must be greater than zero.');

  const status = computeScholarStatus(raisedAmount, tuitionGoal);

  if (input.id) {
    const path = `scholars/${input.id}`;
    try {
      await updateDoc(doc(db, 'scholars', input.id), {
        caseCode,
        firstName,
        age,
        gradeLevel,
        category: input.category,
        district,
        termLabel,
        tuitionGoal,
        raisedAmount,
        summary,
        needs,
        status,
        urgency: input.urgency,
        updatedAt: serverTimestamp(),
      });
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const id = generateId('scholar');
    const path = `scholars/${id}`;
    try {
      await setDoc(doc(db, 'scholars', id), {
        caseCode,
        firstName,
        age,
        gradeLevel,
        category: input.category,
        district,
        termLabel,
        tuitionGoal,
        raisedAmount,
        summary,
        needs,
        status,
        urgency: input.urgency,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteScholarAdmin(scholarId: string): Promise<void> {
  const path = `scholars/${scholarId}`;
  try {
    await deleteDoc(doc(db, 'scholars', scholarId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateDonationStatusAdmin(
  donation: Donation,
  newStatus: DonationStatus,
): Promise<void> {
  const path = `donations/${donation.id}`;
  try {
    await runTransaction(db, async (tx) => {
      const donRef = doc(db, 'donations', donation.id);
      const wasCounted = donation.status === 'confirmed' || donation.status === 'disbursed';
      const nowCounted = newStatus === 'confirmed' || newStatus === 'disbursed';

      let delta = 0;
      if (!wasCounted && nowCounted) delta = donation.amount;
      if (wasCounted && !nowCounted) delta = -donation.amount;

      let scholarRef = null;
      let scholarSnap = null;
      if (delta !== 0 && donation.scholarId) {
        scholarRef = doc(db, 'scholars', donation.scholarId);
        scholarSnap = await tx.get(scholarRef);
      }

      const metricsRef = doc(db, 'foundationConfig', 'metrics');
      const metricsSnap = delta !== 0 ? await tx.get(metricsRef) : null;

      tx.update(donRef, {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });

      if (scholarRef && scholarSnap && scholarSnap.exists()) {
        const sData = scholarSnap.data() as Omit<Scholar, 'id'>;
        const nextRaised = Math.max(0, Math.round((sData.raisedAmount + delta) * 100) / 100);
        tx.update(scholarRef, {
          raisedAmount: nextRaised,
          status: computeScholarStatus(nextRaised, sData.tuitionGoal),
          updatedAt: serverTimestamp(),
        });
      }

      if (delta !== 0 && metricsSnap && metricsSnap.exists()) {
        const mData = metricsSnap.data() as FoundationMetrics;
        tx.update(metricsRef, {
          totalConfirmedUsd: Math.max(0, Math.round((mData.totalConfirmedUsd + delta) * 100) / 100),
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateVolunteerStatusAdmin(
  volunteerId: string,
  status: VolunteerStatus,
): Promise<void> {
  const path = `volunteers/${volunteerId}`;
  try {
    await updateDoc(doc(db, 'volunteers', volunteerId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAidRequestStatusAdmin(
  requestId: string,
  status: AidRequestStatus,
): Promise<void> {
  const path = `aidRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'aidRequests', requestId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface SaveImpactUpdateInput {
  id?: string;
  title: string;
  category: ImpactCategory;
  dateLabel: string;
  summary: string;
  status: ImpactStatus;
}

export async function saveImpactUpdateAdmin(input: SaveImpactUpdateInput): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');

  const title = cleanStr(input.title, LIMITS.updateTitle.max);
  const dateLabel = cleanStr(input.dateLabel, LIMITS.updateDateLabel.max);
  const summary = cleanStr(input.summary, LIMITS.updateSummary.max);
  if (title.length < LIMITS.updateTitle.min) throw new Error('Title must be at least 4 characters.');
  if (summary.length < LIMITS.updateSummary.min) throw new Error('Summary must be at least 10 characters.');

  if (input.id) {
    const path = `impactUpdates/${input.id}`;
    try {
      await updateDoc(doc(db, 'impactUpdates', input.id), {
        title,
        category: input.category,
        dateLabel,
        summary,
        status: input.status,
        updatedAt: serverTimestamp(),
      });
      return input.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const id = generateId('upd');
    const path = `impactUpdates/${id}`;
    try {
      await setDoc(doc(db, 'impactUpdates', id), {
        title,
        category: input.category,
        dateLabel,
        summary,
        status: input.status,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteImpactUpdateAdmin(updateId: string): Promise<void> {
  const path = `impactUpdates/${updateId}`;
  try {
    await deleteDoc(doc(db, 'impactUpdates', updateId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveFoundationMetricsAdmin(
  metrics: Omit<FoundationMetrics, 'updatedAt'>,
): Promise<void> {
  const path = 'foundationConfig/metrics';
  try {
    await setDoc(doc(db, 'foundationConfig', 'metrics'), {
      childrenSupported: Math.max(0, Math.round(Number(metrics.childrenSupported) || 0)),
      termsFunded: Math.max(0, Math.round(Number(metrics.termsFunded) || 0)),
      monthlyMeals: Math.max(0, Math.round(Number(metrics.monthlyMeals) || 0)),
      activeSchools: Math.max(0, Math.round(Number(metrics.activeSchools) || 0)),
      totalConfirmedUsd: Math.max(0, Math.round(Number(metrics.totalConfirmedUsd) * 100) / 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchMobileMoneyConfig(): Promise<MobileMoneyConfig | null> {
  const path = 'foundationConfig/mobileMoney';
  try {
    const snap = await getDoc(doc(db, 'foundationConfig', 'mobileMoney'));
    if (!snap.exists()) return null;
    return snap.data() as MobileMoneyConfig;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveMobileMoneyConfigAdmin(input: {
  enabled: boolean;
  accounts: MobileMoneyAccount[];
  defaultNote: string;
}): Promise<void> {
  const path = 'foundationConfig/mobileMoney';
  const cleanedAccounts = input.accounts
    .map((acc) => ({
      id: cleanStr(acc.id || generateId('momo'), 48),
      network: cleanStr(acc.network, 40),
      number: cleanStr(acc.number, 40),
      accountName: cleanStr(acc.accountName, 80),
      country: cleanStr(acc.country, 40),
    }))
    .filter((acc) => acc.network.length >= 2 && acc.number.length >= 4 && acc.accountName.length >= 2)
    .slice(0, 8);

  try {
    await setDoc(doc(db, 'foundationConfig', 'mobileMoney'), {
      enabled: Boolean(input.enabled),
      accounts: cleanedAccounts,
      defaultNote: cleanStr(input.defaultNote, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Explicitly triggered by founder from Portal — strictly bounded <= 10 docs total.
 */
export async function seedStarterFoundationData(): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Admin sign-in required.');

  const path = 'scholars';
  try {
    const batch = writeBatch(db);
    for (const s of STARTER_SCHOLARS) {
      const { id, ...rest } = s;
      batch.set(doc(db, 'scholars', id), {
        ...rest,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const u of STARTER_UPDATES) {
      const { id, ...rest } = u;
      batch.set(doc(db, 'impactUpdates', id), {
        ...rest,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'foundationConfig', 'metrics'), {
      ...DEFAULT_METRICS,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function exportDonationsCsv(donations: Donation[]): void {
  const headers = [
    'Reference',
    'Donor Name',
    'Donor Email',
    'Amount (USD)',
    'Frequency',
    'Fund',
    'Scholar',
    'Payment Method',
    'Status',
    'Dedication Note',
  ];
  const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const rows = donations.map((d) =>
    [
      d.referenceCode,
      d.donorName,
      d.donorEmail,
      d.amount.toFixed(2),
      d.frequency,
      d.fund,
      d.scholarLabel || 'General Fund',
      d.paymentMethod,
      d.status,
      d.dedicationNote,
    ]
      .map(escapeCsv)
      .join(','),
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `victory-foundation-donations-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
