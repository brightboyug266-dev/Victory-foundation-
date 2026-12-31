import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  createAidRequest,
  createVolunteerApplication,
} from '../services/foundationService';
import type {
  ScholarCategory,
  UrgencyLevel,
  VolunteerSkill,
} from '../types/foundation';

interface GetInvolvedPageProps {
  user: User | null;
  onSignIn: () => Promise<void>;
  onToast: (message: string) => void;
}

const VOLUNTEER_SKILLS: VolunteerSkill[] = [
  'Tutoring & Teaching',
  'Medical & Wellness',
  'Fundraising & Outreach',
  'Mentorship & Home Visits',
  'Logistics & Supplies',
];

const CATEGORIES: ScholarCategory[] = [
  'Primary School',
  'Secondary School',
  'Vocational',
  'Supplies & Care',
];

export const GetInvolvedPage: React.FC<GetInvolvedPageProps> = ({
  user,
  onSignIn,
  onToast,
}) => {
  const [tab, setTab] = useState<'volunteer' | 'referral'>('volunteer');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState('');

  // Volunteer form state
  const [volName, setVolName] = useState('');
  const [volEmail, setVolEmail] = useState('');
  const [volPhone, setVolPhone] = useState('');
  const [volLocation, setVolLocation] = useState('');
  const [volSkill, setVolSkill] = useState<VolunteerSkill>('Tutoring & Teaching');
  const [volAvail, setVolAvail] = useState('Weekends · 4 hrs/week');
  const [volMessage, setVolMessage] = useState('');

  // Aid request / referral state
  const [refName, setRefName] = useState('');
  const [refEmail, setRefEmail] = useState('');
  const [refPhone, setRefPhone] = useState('');
  const [relationship, setRelationship] = useState('Teacher / Head Teacher');
  const [childFirstName, setChildFirstName] = useState('');
  const [childAge, setChildAge] = useState('11');
  const [gradeLevel, setGradeLevel] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [district, setDistrict] = useState('');
  const [estimatedFee, setEstimatedFee] = useState('120');
  const [category, setCategory] = useState<ScholarCategory>('Primary School');
  const [urgency, setUrgency] = useState<UrgencyLevel>('normal');
  const [story, setStory] = useState('');

  useEffect(() => {
    if (!user) return;
    setVolName((p) => p || user.displayName || '');
    setVolEmail((p) => p || user.email || '');
    setRefName((p) => p || user.displayName || '');
    setRefEmail((p) => p || user.email || '');
  }, [user]);

  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedNotice('');
    if (!user) {
      setError('Please sign in with Google above to submit your application.');
      return;
    }
    setSubmitting(true);
    try {
      await createVolunteerApplication({
        fullName: volName,
        email: volEmail,
        phone: volPhone,
        location: volLocation,
        skillsArea: volSkill,
        availability: volAvail,
        message: volMessage,
      });
      setSubmittedNotice('Your volunteer application has been received. Our coordinator will follow up soon.');
      onToast('Volunteer application saved.');
      setVolPhone('');
      setVolLocation('');
      setVolMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReferralSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedNotice('');
    if (!user) {
      setError('Please sign in with Google above to submit a private referral.');
      return;
    }
    setSubmitting(true);
    try {
      await createAidRequest({
        submitterName: refName,
        submitterEmail: refEmail,
        submitterPhone: refPhone,
        relationship,
        childFirstName,
        childAge: Number(childAge),
        gradeLevel,
        schoolName,
        district,
        estimatedFee: Number(estimatedFee),
        category,
        urgency,
        story,
      });
      setSubmittedNotice('Referral received privately. Only authorized Victory Foundation staff can review guardian and school details.');
      onToast('Aid referral submitted privately.');
      setChildFirstName('');
      setGradeLevel('');
      setSchoolName('');
      setDistrict('');
      setStory('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit referral.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-[#F8F7F4] min-h-[75vh] py-12 lg:py-16">
      <div className="max-w-4xl mx-auto px-6 lg:px-10">
        <div className="mb-8">
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-500 mb-2">
            Worldwide Community Participation
          </p>
          <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-zinc-900 mb-3">
            Volunteer globally or refer a student anywhere
          </h1>
          <p className="text-sm text-zinc-600 leading-relaxed max-w-2xl">
            Join remotely or on the ground from any country, or submit a private school-fee
            referral. All contact details remain strictly visible only to you and
            authorized Victory Foundation administrators.
          </p>
        </div>

        {/* Interactive Tab Switcher */}
        <div className="flex bg-white border border-[#E4E1DA] p-1 w-fit mb-8">
          <button
            type="button"
            onClick={() => {
              setTab('volunteer');
              setError('');
              setSubmittedNotice('');
            }}
            className={`px-5 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === 'volunteer'
                ? 'bg-[#14532D] text-white'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Volunteer With Us
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('referral');
              setError('');
              setSubmittedNotice('');
            }}
            className={`px-5 py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === 'referral'
                ? 'bg-[#14532D] text-white'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Refer a Child / Request Fees
          </button>
        </div>

        {!user && (
          <div className="bg-white border border-[#E4E1DA] p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-zinc-700">
              Sign in with Google before submitting so your contact details remain private and trackable in your Portal.
            </p>
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="px-5 py-2.5 bg-zinc-900 text-white text-sm font-medium whitespace-nowrap shrink-0 hover:bg-zinc-800 cursor-pointer"
            >
              Sign In with Google
            </button>
          </div>
        )}

        {submittedNotice && (
          <div className="bg-white border border-[#14532D]/40 p-5 mb-6 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#14532D] shrink-0 mt-0.5" />
            <p className="text-sm text-zinc-800 leading-relaxed">{submittedNotice}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 px-4 py-3 mb-6 text-sm text-red-800">
            {error}
          </div>
        )}

        {tab === 'volunteer' ? (
          <form onSubmit={handleVolunteerSubmit} className="bg-white border border-[#E4E1DA] p-6 md:p-8 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-zinc-900 pb-4 border-b border-[#E4E1DA]">
              Volunteer Registration
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="vol-name" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="vol-name"
                  type="text"
                  required
                  maxLength={100}
                  value={volName}
                  onChange={(e) => setVolName(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="vol-email" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Email Address
                </label>
                <input
                  id="vol-email"
                  type="email"
                  required
                  maxLength={120}
                  value={volEmail}
                  onChange={(e) => setVolEmail(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="vol-phone" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Phone / WhatsApp Number
                </label>
                <input
                  id="vol-phone"
                  type="tel"
                  required
                  maxLength={30}
                  value={volPhone}
                  onChange={(e) => setVolPhone(e.target.value)}
                  placeholder="+1 555 234 5678 / +44 / +256..."
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="vol-location" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  City, Country (or Remote)
                </label>
                <input
                  id="vol-location"
                  type="text"
                  required
                  maxLength={80}
                  value={volLocation}
                  onChange={(e) => setVolLocation(e.target.value)}
                  placeholder="London, UK · Nairobi, Kenya · Remote"
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="vol-skill" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Primary Area of Service
                </label>
                <select
                  id="vol-skill"
                  value={volSkill}
                  onChange={(e) => setVolSkill(e.target.value as VolunteerSkill)}
                  className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                >
                  {VOLUNTEER_SKILLS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="vol-avail" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Availability
                </label>
                <input
                  id="vol-avail"
                  type="text"
                  required
                  maxLength={60}
                  value={volAvail}
                  onChange={(e) => setVolAvail(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="vol-msg" className="block text-xs font-medium text-zinc-700 mb-1.5">
                How would you like to help? (Optional)
              </label>
              <textarea
                id="vol-msg"
                rows={4}
                maxLength={600}
                value={volMessage}
                onChange={(e) => setVolMessage(e.target.value)}
                placeholder="Share your skills, experience with children, or ideas for supporting school terms..."
                className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || !user}
                className="px-6 py-3 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Volunteer Form'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleReferralSubmit} className="bg-white border border-[#E4E1DA] p-6 md:p-8 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-zinc-900 pb-4 border-b border-[#E4E1DA]">
              Private Child Support &amp; School-Fee Referral
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ref-name" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Your Full Name (Guardian / Referrer)
                </label>
                <input
                  id="ref-name"
                  type="text"
                  required
                  maxLength={100}
                  value={refName}
                  onChange={(e) => setRefName(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="ref-rel" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Relationship to Child
                </label>
                <input
                  id="ref-rel"
                  type="text"
                  required
                  maxLength={50}
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="Grandmother, Teacher, Pastor..."
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="ref-email" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Your Email
                </label>
                <input
                  id="ref-email"
                  type="email"
                  required
                  maxLength={120}
                  value={refEmail}
                  onChange={(e) => setRefEmail(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="ref-phone" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Contact Phone
                </label>
                <input
                  id="ref-phone"
                  type="tel"
                  required
                  maxLength={30}
                  value={refPhone}
                  onChange={(e) => setRefPhone(e.target.value)}
                  placeholder="Include country code (+1, +44, +91, +256...)"
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E4E1DA] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label htmlFor="child-first" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Child&apos;s First Name
                </label>
                <input
                  id="child-first"
                  type="text"
                  required
                  maxLength={50}
                  value={childFirstName}
                  onChange={(e) => setChildFirstName(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="child-age" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Age
                </label>
                <input
                  id="child-age"
                  type="number"
                  required
                  min={3}
                  max={24}
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm font-mono tabular-nums text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="child-grade" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Current Class / Grade
                </label>
                <input
                  id="child-grade"
                  type="text"
                  required
                  maxLength={40}
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                  placeholder="Grade 6, Primary 5, Year 1..."
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="school-name" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  School Name (Kept Private)
                </label>
                <input
                  id="school-name"
                  type="text"
                  required
                  maxLength={100}
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="ref-district" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  City / Region &amp; Country
                </label>
                <input
                  id="ref-district"
                  type="text"
                  required
                  maxLength={60}
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g., Nairobi, Kenya"
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="ref-fee" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Estimated Term Need (USD)
                </label>
                <input
                  id="ref-fee"
                  type="number"
                  required
                  min={1}
                  max={50000}
                  value={estimatedFee}
                  onChange={(e) => setEstimatedFee(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm font-mono tabular-nums text-zinc-900 focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label htmlFor="ref-cat" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Support Category
                </label>
                <select
                  id="ref-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ScholarCategory)}
                  className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ref-urgency" className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Urgency Level
                </label>
                <select
                  id="ref-urgency"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                  className="w-full px-3 py-2.5 bg-white border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
                >
                  <option value="normal">Standard Upcoming Term</option>
                  <option value="priority">Priority (At Risk of Dropping Out)</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ref-story" className="block text-xs font-medium text-zinc-700 mb-1.5">
                Situation &amp; Specific School-Fee / Care Needs
              </label>
              <textarea
                id="ref-story"
                rows={4}
                required
                minLength={15}
                maxLength={1000}
                value={story}
                onChange={(e) => setStory(e.target.value)}
                placeholder="Briefly describe the child's household circumstances, tuition balance, and required books or uniform items..."
                className="w-full px-3 py-2.5 border border-[#E4E1DA] text-sm text-zinc-900 focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || !user}
                className="px-6 py-3 bg-[#14532D] text-white text-sm font-medium hover:bg-[#0F3F22] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit Private Referral'}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
};
