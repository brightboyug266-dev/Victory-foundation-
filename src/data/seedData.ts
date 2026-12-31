import type {
  FoundationMetrics,
  ImpactCategory,
  ScholarCategory,
  ScholarStatus,
  UrgencyLevel,
} from '../types/foundation';

export const FOUNDATION_IMAGES = {
  heroClassroom: '/src/assets/images/hero_victory_classroom_1798711438076.jpg',
  programSchoolFees: '/src/assets/images/program_school_fees_1798711439100.jpg',
  programNutrition: '/src/assets/images/program_nutrition_care_1798711439172.jpg',
  programMentorship: '/src/assets/images/program_mentorship_1798711439206.jpg',
  storyPortrait: '/src/assets/images/story_community_hope_1798711439564.jpg',
} as const;

export const PROGRAM_PILLARS = [
  {
    index: '01',
    title: 'School Fees & Scholarships',
    subtitle: 'Direct bursar tuition payments worldwide',
    description:
      'Every term across partner countries, Victory Foundation settles tuition, national exam registration fees, and required uniforms directly with local schools so no child is sent home for unpaid balances.',
    image: FOUNDATION_IMAGES.programSchoolFees,
    imageAlt: 'Textbooks, exercise notebooks, geometry set, and folded forest-green school uniforms',
    metric: '100% direct-to-school receipts',
  },
  {
    index: '02',
    title: 'Daily Meals & Learning Supplies',
    subtitle: 'Nutrition and classroom readiness',
    description:
      'Children learn best when nourished and equipped. We fund warm midday meals, solar study lamps, textbooks, and essential care kits across underserved communities globally.',
    image: FOUNDATION_IMAGES.programNutrition,
    imageAlt: 'Young school children happily sharing warm lunches beneath a shade tree',
    metric: '20 warm meals per child monthly',
  },
  {
    index: '03',
    title: 'Orphan Care & Mentorship',
    subtitle: 'Family-style support and home visits',
    description:
      'Beyond school fees, local coordinators and international volunteers support guardian check-ins, healthcare referrals, and remote or on-site literacy and math tutoring.',
    image: FOUNDATION_IMAGES.programMentorship,
    imageAlt: 'A caring teacher leaning beside two primary students reviewing classwork',
    metric: 'Local chapters & global mentors',
  },
] as const;

export const FUND_LABELS: Record<string, string> = {
  scholar_fees: 'Specific Scholar School Fees',
  orphan_care: 'Orphan Care & Guardian Support',
  meals_books: 'School Meals, Books & Uniforms',
  emergency_relief: 'Emergency Family Relief',
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  bank_transfer: 'International Bank Wire (SWIFT / IBAN)',
  mobile_money: 'Mobile Money / Digital Wallet (M-Pesa, MTN, Wise)',
  direct_school_bursar: 'Direct School / Bursar Transfer',
  pledge_invoice: 'International Pledge Invoice (USD / EUR / GBP)',
};

export interface SeedScholarPayload {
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
}

export const STARTER_SCHOLARS: SeedScholarPayload[] = [
  {
    id: 'scholar-vf-2027-01',
    caseCode: 'VF-2027-01',
    firstName: 'Amina',
    age: 11,
    gradeLevel: 'Primary 5',
    category: 'Primary School',
    district: 'Kampala, Uganda',
    termLabel: 'Term 1 · 2027',
    tuitionGoal: 120,
    raisedAmount: 45,
    summary:
      'Living with her elderly grandmother after losing both parents, Amina loves reading science books and consistently ranks near the top of her class. This term covers tuition, school lunch, and two exercise book packs.',
    needs: ['Full term tuition ($85)', 'Daily lunch contribution ($20)', 'Notebooks & geometry set ($15)'],
    status: 'partially_funded',
    urgency: 'priority',
  },
  {
    id: 'scholar-vf-2027-02',
    caseCode: 'VF-2027-02',
    firstName: 'Daniel',
    age: 15,
    gradeLevel: 'Grade 10',
    category: 'Secondary School',
    district: 'Nairobi, Kenya',
    termLabel: 'Term 1 · 2027',
    tuitionGoal: 240,
    raisedAmount: 0,
    summary:
      'Daniel aspires to become a civil engineer. A bright mathematics student, he faces a term-fee gap after his foster family lost seasonal income. Funding secures his day-scholar tuition and science lab supplies.',
    needs: ['Secondary tuition ($175)', 'Science lab & library fee ($40)', 'Uniform sweater & shoes ($25)'],
    status: 'open',
    urgency: 'priority',
  },
  {
    id: 'scholar-vf-2027-03',
    caseCode: 'VF-2027-03',
    firstName: 'Priya',
    age: 10,
    gradeLevel: 'Grade 5',
    category: 'Primary School',
    district: 'Jaipur, India',
    termLabel: 'Spring Term · 2027',
    tuitionGoal: 110,
    raisedAmount: 110,
    summary:
      'Priya joined Victory Foundation two terms ago and reads aloud confidently for her younger classmates. Her upcoming term tuition, textbooks, and midday meal plan have been fully pledged by global supporters.',
    needs: ['Primary tuition ($70)', 'Term school meals ($25)', 'Stationery & uniform ($15)'],
    status: 'funded',
    urgency: 'normal',
  },
  {
    id: 'scholar-vf-2027-04',
    caseCode: 'VF-2027-04',
    firstName: 'Mateo',
    age: 16,
    gradeLevel: 'Year 1 Vocational',
    category: 'Vocational',
    district: 'Cusco, Peru',
    termLabel: 'Term 1 · 2027',
    tuitionGoal: 195,
    raisedAmount: 70,
    summary:
      'Mateo is training in electrical maintenance so he can support himself and his younger sister. His tuition covers technical workshop fees, a multimeter kit, and safety footwear.',
    needs: ['Workshop tuition ($125)', 'Safety boots & gloves ($40)', 'Starter tool kit ($30)'],
    status: 'partially_funded',
    urgency: 'normal',
  },
  {
    id: 'scholar-vf-2027-05',
    caseCode: 'VF-2027-05',
    firstName: 'Joy',
    age: 13,
    gradeLevel: 'Grade 7',
    category: 'Supplies & Care',
    district: 'Cebu, Philippines',
    termLabel: 'School Year · 2027',
    tuitionGoal: 150,
    raisedAmount: 30,
    summary:
      'Cared for by her aunt, Joy needs exam preparation workbooks, uniform replacements, a rechargeable study lamp, and household food-basket support through her national assessment year.',
    needs: ['Exam registration & review ($45)', 'Textbooks & study lamp ($55)', 'Family care & food pack ($50)'],
    status: 'partially_funded',
    urgency: 'priority',
  },
  {
    id: 'scholar-vf-2027-06',
    caseCode: 'VF-2027-06',
    firstName: 'Kwame',
    age: 9,
    gradeLevel: 'Primary 4',
    category: 'Primary School',
    district: 'Accra, Ghana',
    termLabel: 'Term 1 · 2027',
    tuitionGoal: 115,
    raisedAmount: 0,
    summary:
      'Kwame walks happily to school each morning with enthusiasm for art and football. Covering his fees ensures uninterrupted classroom attendance, a neat uniform, and warm daily lunches.',
    needs: ['Primary tuition ($80)', 'Uniform shirt & shorts ($20)', 'Exercise books ($15)'],
    status: 'open',
    urgency: 'normal',
  },
];

export interface SeedImpactUpdate {
  id: string;
  title: string;
  category: ImpactCategory;
  dateLabel: string;
  summary: string;
  status: 'published';
}

export const STARTER_UPDATES: SeedImpactUpdate[] = [
  {
    id: 'update-2026-term3-receipts',
    title: 'Direct School Bursar Settlements Across 4 Countries',
    category: 'School Fees',
    dateLabel: 'November 2026',
    summary:
      'All partner primary, secondary, and vocational tuition balances in Uganda, Kenya, Ghana, and India were settled directly with stamped school receipts shared with active sponsors worldwide.',
    status: 'published',
  },
  {
    id: 'update-2026-nutrition-drive',
    title: 'Global School Lunch & Study Kit Drive Reaches Milestone',
    category: 'Meals & Books',
    dateLabel: 'October 2026',
    summary:
      'International donors funded warm midday meals, solar lamps, and textbooks across partner community kitchens in East Africa, South Asia, and Latin America ahead of exams.',
    status: 'published',
  },
  {
    id: 'update-2026-guardian-outreach',
    title: 'International Volunteer Mentors Launch 2027 Term Prep',
    category: 'Orphan Care',
    dateLabel: 'December 2026',
    summary:
      'Local coordinators and remote tutors connected with caregiving families across four time zones to confirm uniform sizes, textbook lists, and priority school-fee gaps.',
    status: 'published',
  },
];

export const DEFAULT_METRICS: Omit<FoundationMetrics, 'updatedAt'> = {
  childrenSupported: 6,
  termsFunded: 28,
  monthlyMeals: 1200,
  activeSchools: 11,
  totalConfirmedUsd: 255,
};
