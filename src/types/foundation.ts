import type { Timestamp } from 'firebase/firestore';

export type ScholarCategory =
  | 'Primary School'
  | 'Secondary School'
  | 'Vocational'
  | 'Supplies & Care';

export type ScholarStatus = 'open' | 'partially_funded' | 'funded';
export type UrgencyLevel = 'normal' | 'priority';

export type DonationFrequency = 'one_time' | 'monthly';
export type DonationFund =
  | 'scholar_fees'
  | 'orphan_care'
  | 'meals_books'
  | 'emergency_relief';
export type PaymentMethod =
  | 'bank_transfer'
  | 'mobile_money'
  | 'direct_school_bursar'
  | 'pledge_invoice';
export type DonationStatus = 'pledged' | 'confirmed' | 'disbursed';

export type VolunteerSkill =
  | 'Tutoring & Teaching'
  | 'Medical & Wellness'
  | 'Fundraising & Outreach'
  | 'Mentorship & Home Visits'
  | 'Logistics & Supplies';
export type VolunteerStatus = 'new' | 'contacted' | 'active' | 'archived';

export type AidRequestStatus = 'pending' | 'under_review' | 'approved' | 'declined';

export type ImpactCategory =
  | 'School Fees'
  | 'Orphan Care'
  | 'Meals & Books'
  | 'Foundation Report';
export type ImpactStatus = 'published' | 'draft';

export type PageRoute = 'home' | 'scholars' | 'involved' | 'portal';

export interface Scholar {
  id: string;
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
  status: ScholarStatus;
  urgency: UrgencyLevel;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface Donation {
  id: string;
  referenceCode: string;
  donorUid: string;
  donorName: string;
  donorEmail: string;
  amount: number;
  frequency: DonationFrequency;
  fund: DonationFund;
  paymentMethod: PaymentMethod;
  scholarId: string;
  scholarLabel: string;
  dedicationNote: string;
  status: DonationStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface Volunteer {
  id: string;
  applicantUid: string;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  skillsArea: VolunteerSkill;
  availability: string;
  message: string;
  status: VolunteerStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AidRequest {
  id: string;
  submittedByUid: string;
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
  status: AidRequestStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ImpactUpdate {
  id: string;
  title: string;
  category: ImpactCategory;
  dateLabel: string;
  summary: string;
  status: ImpactStatus;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface FoundationMetrics {
  childrenSupported: number;
  termsFunded: number;
  monthlyMeals: number;
  activeSchools: number;
  totalConfirmedUsd: number;
  updatedAt?: Timestamp | null;
}

export interface MobileMoneyAccount {
  id: string;
  network: string;
  number: string;
  accountName: string;
  country: string;
}

export interface MobileMoneyConfig {
  enabled: boolean;
  accounts: MobileMoneyAccount[];
  defaultNote: string;
  updatedAt?: Timestamp | null;
}

export const BOOTSTRAP_FOUNDER_EMAIL = 'brightboyug266@gmail.com';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const CASE_CODE_REGEX = /^VF-[A-Z0-9-]+$/;
export const DONATION_REF_REGEX = /^VFD-[A-Z0-9-]+$/;

export const LIMITS = {
  caseCode: { min: 4, max: 24 },
  firstName: { min: 1, max: 40 },
  gradeLevel: { min: 2, max: 40 },
  district: { min: 2, max: 60 },
  termLabel: { min: 2, max: 40 },
  summary: { min: 10, max: 600 },
  needsMaxItems: 10,
  needItemMaxLen: 80,
  fullName: { min: 2, max: 100 },
  email: { min: 5, max: 120 },
  phone: { min: 6, max: 30 },
  location: { min: 2, max: 80 },
  availability: { min: 2, max: 60 },
  messageMax: 600,
  dedicationMax: 400,
  schoolName: { min: 2, max: 100 },
  relationship: { min: 2, max: 50 },
  story: { min: 15, max: 1000 },
  updateTitle: { min: 4, max: 120 },
  updateDateLabel: { min: 3, max: 40 },
  updateSummary: { min: 10, max: 800 },
} as const;
