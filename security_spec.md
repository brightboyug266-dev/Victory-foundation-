# Victory Foundation Security Specification

## 1. Data Invariants
1. No minor PII (`surname`, `phone`, `address`, `schoolName`, `guardianEmail`) may exist in `/scholars/{scholarId}`.
2. Donor pledges (`/donations/{donationId}`) must always bind `donorUid == request.auth.uid` on create, start with `status == 'pledged'`, and use server timestamp `request.time`.
3. Volunteer sign-ups (`/volunteers/{volunteerId}`) must bind `applicantUid == request.auth.uid` on create and start with `status == 'new'`.
4. Aid referrals (`/aidRequests/{requestId}`) must bind `submittedByUid == request.auth.uid` on create and start with `status == 'pending'`.
5. Only verified foundation admins (`isAdmin()` — verified bootstrap founder email `brightboyug266@gmail.com` with `email_verified == true` OR membership in `/admins/{uid}`) may mutate `/scholars`, `/impactUpdates`, `/foundationConfig/metrics`, `/admins`, or update donation/volunteer/aidRequest statuses.
6. Every document ID path variable must satisfy `isValidId()` (`^[a-zA-Z0-9_-]+$`, `size <= 128`).
7. All collection queries enforce rule-side `resource.data` checks (`allow list`).

## 2. Dirty Dozen Adversarial Payloads
1. **Unverified Admin Spoof**: Sign in with `brightboyug266@gmail.com` where `email_verified == false` and write to `/scholars/s1` -> DENIED.
2. **Self-Assigned Admin Role**: Authenticated non-admin creates `/admins/{theirUid}` with `{ role: "admin" }` -> DENIED.
3. **Donation Status Shortcutting**: Donor creates `/donations/d1` with `status: "confirmed"` instead of `"pledged"` -> DENIED.
4. **Donation UID Spoofing**: Donor creates `/donations/d2` with `donorUid: "other-user-uid"` -> DENIED.
5. **Shadow Field Injection**: Donor creates `/donations/d3` with extra field `isApproved: true` -> DENIED.
6. **Orphan Scholar Reference**: Donor creates `/donations/d4` with `scholarId: "nonexistent-scholar-id"` -> DENIED.
7. **Timestamp Forgery**: Donor creates `/donations/d5` with client-provided past `createdAt` instead of `request.time` -> DENIED.
8. **Blanket Donation Scraping**: Non-admin executes `list` on `/donations` without `where('donorUid', '==', uid)` -> DENIED.
9. **Aid Request PII Leak**: Non-admin executes `get` on another user's `/aidRequests/{otherId}` -> DENIED.
10. **Volunteer Status Escalation**: Applicant attempts `update` on own `/volunteers/{id}` setting `status: "active"` -> DENIED.
11. **Path ID Poisoning**: Attacker attempts `create` on `/donations/` with a 200-char ID containing invalid characters -> DENIED.
12. **Array/String Flooding**: Attacker creates `/scholars/s2` with 20 `needs` entries or 5000-char `summary` -> DENIED.
