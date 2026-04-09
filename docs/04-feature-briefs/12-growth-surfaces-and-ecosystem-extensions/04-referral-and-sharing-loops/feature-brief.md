# Referral and Sharing Loops

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | Referral and Sharing Loops |
| Parent stage | Stage 12: Growth Surfaces and Ecosystem Extensions |
| Sub-stage | Word-of-mouth growth mechanisms |
| Status | Draft |
| Priority | Low |
| Owner | Marking.ai Product |

---

## 2\. Overview

### What is this feature?

Referral and sharing loops are mechanisms to amplify word-of-mouth growth. They allow users to easily share the product with colleagues, administrators, and beyond.

Mechanisms include:

- **Teacher referral programme** — Teachers invite colleagues, earn credits or account benefits (e.g. 10% discount per referral, free month of premium marking assistant)  
- **Shareable insights** — Teachers can share anonymised class summaries or insights with parents, admin, or colleagues (e.g. "Class feedback summary", "Grade distribution report")  
- **Powered by Marking.ai** — Student-facing output pages include attribution and link back to Marking.ai (e.g. shared feedback report, exported transcript)  
- **Colleague invitation** — Direct "Invite colleague" flow from the app (teachers can invite other teachers at their school to try Marking.ai)  
- **Social sharing** — Optional buttons to share accomplishments or insights on social media (Twitter, LinkedIn) in a teacher-appropriate way

All sharing is **opt-in**. Teachers should never feel spammed or pressured. Sharing should feel natural and aligned with how the product delivers value.

### Why are we building it?

Marking.ai's best marketing is word-of-mouth from teachers who have seen the product work. Referral and sharing loops lower the friction for teachers to introduce colleagues and amplify organic growth.

Unlike paid acquisition, word-of-mouth is more credible and brings higher-intent users (teachers recommended by trusted colleagues are more likely to adopt).

### Primary user

Teachers who love Marking.ai and want to introduce it to colleagues or share successes with school leadership.

### Secondary users

- Colleagues discovering Marking.ai through teacher referral  
- School administrators seeing insights or reports shared by teachers  
- Parents (if viewing shared student feedback)

---

## 3\. Problem to solve

### User problem

- Teachers find the product useful but have no easy way to tell colleagues about it  
- School leaders are unaware of Marking.ai or its impact (no data shared)  
- Teachers have no incentive to refer colleagues (no clear benefit)  
- Potential users discover Marking.ai mostly through paid search, not word-of-mouth

### User outcome

Teachers can easily invite colleagues, share successes with leadership, and feel rewarded for spreading the word. Word-of-mouth referrals become a significant portion of new signups.

### Business / product outcome

- 20–30% of new signups come from referrals within 12 months (vs mostly paid channels now)  
- Reduced customer acquisition cost (referral signups are cheaper than paid)  
- Improved retention (users referred by trusted colleagues are more engaged)  
- Foundation for viral growth loops

---

## 4\. Product context

### Where this sits in the workflow

Sharing and referral mechanisms are woven into the user experience:

- **Referral program** — Accessed from account settings or onboarding  
- **Shareable insights** — Available after assessments are completed or reports are generated  
- **Powered by branding** — Automatically included in all student-facing shared outputs  
- **Colleague invites** — Available from class management (invite other teachers at your school)  
- **Social sharing** — Optional buttons on achievement milestones (e.g. "Share your time saved this week\!")

### Dependencies

- Core product must be strong enough that teachers want to refer it (product-market fit)  
- Reports and insights generation (Stage 11\)  
- Student-facing sharing/export (Stage 11\)  
- Account and credits system (if offering incentives)  
- Email sending capability (for referral invitations)

### Related product areas

- **Onboarding** — First-time users are primed to refer after first success  
- **Reporting and insights** — Shareable reports drive word-of-mouth  
- **Student-facing outputs** — Shared pages show Marking.ai branding  
- **Account management** — Referral balance, settings, incentive redemption

---

## 5\. Scope

### In scope

- **Referral program:**  
    
  - Teachers receive unique referral link or code  
  - Teacher shares link/code with colleague  
  - Colleague signs up via link; signup is attributed to referrer  
  - Referrer earns credit (discount, free month, or internal currency)  
  - Referrer can see their referral balance and pending/completed referrals


- **Shareable insights:**  
    
  - After assessment marking is complete, teacher can share a summary (class grade distribution, feedback trends, time saved)  
  - Share link is unique and can be shared via email, link copy, or (optionally) social media  
  - Shared page shows anonymised insights only (no student names, ages, or identifying info)  
  - Shared page includes "Powered by Marking.ai" footer and signup CTA


- **Powered by Marking.ai attribution:**  
    
  - All student-facing exports (feedback PDFs, shared transcripts, grade reports) include Marking.ai logo/footer  
  - Footer includes link to Marking.ai (optional CTA: "Learn about Marking.ai")  
  - Attribution is tasteful and not distracting (not overly prominent)


- **Colleague invitations:**  
    
  - Teacher can invite specific colleagues by email from class settings  
  - Invitation email is personalized ("Your colleague \[name\] is using Marking.ai and thinks you'd find it helpful")  
  - Invitation includes unique signup link and 2-week free trial or account credit  
  - Invitee can accept or decline

### Out of scope

- Aggressive gamification (no leaderboards, no points bloat)  
- Mandatory sharing (all sharing must be opt-in)  
- Partner referral programs (B2B referrals, e.g. schools referring schools)  
- Influencer programs or paid sponsorships  
- Affiliate marketing or publisher networks  
- Viral multiplier mechanics (e.g. "Refer 3 friends, unlock a feature")

### V1 product decisions

- **Referral incentive: Credit/discount** — Teachers earn a small discount or credit per referral (e.g. 10% off next month, or £5 credit). No cash payouts in V1.  
- **Referral program is simple** — No complex rules or tiers; straightforward "refer, earn credit" model  
- **Shareable insights: Summary only** — Teachers can share class summary (grade distribution, time saved, feedback count). No detailed breakdowns of individual feedback.  
- **Social sharing: Optional and tasteful** — Optional buttons to share on LinkedIn/Twitter, but not pushy. No gamification.  
- **Powered by branding: Subtle** — "Made with Marking.ai" or similar; 1-2 lines max in footer.  
- **Colleague invites: Email-based** — Direct email invitations with personalized message.

---

## 6\. User stories

1. As a teacher who loves Marking.ai, I want to invite my colleague to try it so they can also save time marking, and I'd like a small reward for the referral.  
     
2. As a school leader, I want to see how much time Marking.ai saved our department so I can justify the cost or expand adoption.  
     
3. As a teacher with high-quality feedback generated by Marking.ai, I want to share a summary of feedback trends with my class without revealing individual student identities.  
     
4. As a student viewing feedback shared by my teacher, I want to see it came from Marking.ai so I know it's from a proper system (not just generic AI feedback).  
     
5. As a teacher, I want a simple way to copy my referral code and share it on email or Slack so I can tell colleagues about Marking.ai.

---

## 7\. Functional requirements

### Core behaviour

**Referral program:**

- Each teacher gets a unique referral code (e.g. TEACHER\_ABC123) on signup or from account settings  
    
- Teacher can view their referral link: `marking.ai/invite?code=TEACHER_ABC123`  
    
- Teacher can copy code/link to clipboard  
    
- When a colleague signs up via the link or code, they receive account credit (e.g. 10% off, or £5 credit) as a new-user bonus  
    
- Original referrer earns credit (e.g. 10% off next invoice, or £5 credit)  
    
- Referrer can see:  
    
  - Total referrals: X colleagues referred  
  - Pending referrals: Y colleagues signed up, credit pending  
  - Completed referrals: Z colleagues who are now paying customers, referrer earned credit  
  - Current referral balance: Total credit available


- Referral balance can be redeemed at next billing (auto-applied discount) or gifted to an invitee

**Shareable insights:**

- After an assessment is marked, "Share insights" button is available (in marking summary or export screen)  
- Teacher clicks "Share insights"  
- A summary page is generated:  
  - Class name (e.g. "GCSE English, Class 2A") — optional, teacher can anonymize  
  - Total submissions marked  
  - Time saved (calculated based on marks and feedback)  
  - Grade distribution (anonymised: e.g. "30% A, 25% B, 20% C, 25% D")  
  - Feedback metrics (e.g. "Average feedback word count: 150 words")  
  - Optional quote from teacher (e.g. "Marking.ai helped us provide better feedback faster")  
- Unique share link is generated: `marking.ai/insights/SHARE_ID`  
- Share link can be shared via:  
  - Copy to clipboard (for email, messaging)  
  - Email (teacher composes email, system sends)  
  - LinkedIn/Twitter (optional, if implemented; pre-populated message, teacher can customize)  
- Link is public but not indexed by search engines (no-index header)  
- Shared page includes "Powered by Marking.ai" footer with CTA to learn more or signup

**Powered by Marking.ai attribution:**

- All exported outputs (PDF feedback, shared grade reports, exported transcript) include footer:  
  - Marking.ai logo or text  
  - "Feedback generated by Marking.ai" or similar  
  - Optional link to Marking.ai landing page or signup  
- Attribution is in footer, subtle, not distracting (not on every page of a long PDF; once is fine)  
- Teachers can optionally toggle off attribution (to maintain their own branding) if they're paying for premium; attribution is on by default for free users

**Colleague invitation:**

- Teacher navigates to class settings and clicks "Invite colleagues"  
- Teacher enters email address(es) of colleague(s)  
- Optional personalized message (pre-filled with suggestion: "You should try Marking.ai for marking \[subject\]. It's saved me hours.")  
- Preview email before sending  
- System sends email with:  
  - Personalized message from inviting teacher  
  - "Join \[teacher name\] on Marking.ai"  
  - Signup link with referral code pre-filled  
  - 2-week free trial or £10 credit offer  
  - Clear opt-out link (colleague can unsubscribe from invites)

**Settings and opt-out:**

- Teacher can disable referral program (don't show referral code or interface)  
- Teacher can disable sharing of insights (don't offer "Share insights" button)  
- Teacher can disable colleague invitations (don't show "Invite colleagues" option)  
- All are optional; default is to show (but teachers don't feel pressured to use)

### Rules and constraints

- Referral codes are unique per teacher  
- Referral credit is non-transferable and non-refundable  
- Referral only counts as "completed" when invitee becomes a paying customer or activates a trial  
- Teachers cannot refer themselves or create fake accounts to game the referral system (monitor for suspicious patterns)  
- Attribution in student-facing outputs is required for free users; optional for paid users  
- Shareable insights must anonymise student names and IDs  
- Colleague invitations are rate-limited (no spam; max 20 invites per day, per teacher)

### Status / lifecycle behaviour

- **Referral code:** Generated on signup; never changes; can be reset if compromised  
- **Referral credit:** Earned when referral is completed (invitee pays); credit is pending until transaction confirms; once confirmed, credit is available  
- **Share links:** Permanent (don't expire); can be revoked by teacher  
- **Invitation emails:** Sent once; invitee can click link or ignore; no follow-up reminders (unless teacher opts for that)

---

## 8\. Data and system implications

### Core entities involved

- **Referral code** — teacher\_id, code (unique), created\_at, reset\_at  
- **Referral** — referrer\_id, invitee\_id, code\_used, status (pending, completed, expired), credited\_at, credit\_amount  
- **Referral balance** — teacher\_id, balance\_amount, balance\_currency, updated\_at  
- **Share token** — creator\_id, share\_token (unique), assessment\_id, summary (JSON), created\_at, accessed\_count, last\_accessed\_at  
- **Invitation** — inviter\_id, invitee\_email, message, sent\_at, accepted\_at, status

### Data inputs

- Referral code (generated)  
- Assessment summary data (marks, feedback, time spent)  
- Teacher message (optional, in invitation)  
- Social media share intent (if implemented)

### Data outputs

- Referral link / code  
- Shareable insights page (HTML)  
- Shared insights page (public-facing)  
- Invitation email  
- Referral balance and transaction history

### Schema / backend implications

- New tables: `referral_codes`, `referrals`, `referral_balances`, `share_tokens`, `invitations`  
- Updated `teachers` table: add `referral_disabled`, `attribution_disabled` flags  
- API endpoints for:  
  - Generating/resetting referral code  
  - Fetching referral balance and history  
  - Creating share token and summary  
  - Sending invitations  
  - Recording share/invite metrics  
- Background job: Check for completed referrals (when invitee becomes paying customer) and credit referrer

### Permissions / access rules

- Teacher can only view their own referral code and balance  
- Teacher can only create invitations from their own account  
- Share tokens are public (no auth required to view shared insights)  
- Referral history is private to the referrer

### Privacy / security considerations

- Referral codes should not be guessable (use random, long strings)  
- Share tokens should not be guessable  
- Shared insights pages must not expose student PII  
- Invitation emails should include clear unsubscribe/opt-out link  
- Referral data must comply with GDPR (teacher can request export of referral history)  
- Monitor for referral fraud (same email used multiple times, bot signups, etc.)

---

## 9\. Edge cases and failure modes

**Referral edge cases:**

- Teacher shares referral code publicly (e.g. on social media) → Code works; anyone can use it (acceptable risk; teachers who do this are willing)  
- Referred user signs up but doesn't pay → Referral stays in "pending" state; no credit issued  
- Referred user cancels after 1 month → Credit may need to be clawed back (or policy: credit is issued once, non-refundable)  
- Teacher resets their referral code → Old code still works? (decide: old code remains active or is deactivated)  
- Teacher refers the same person twice (via different codes) → Second referral doesn't count (system detects duplicate invitee)

**Sharing edge cases:**

- Teacher creates share link but then deletes the assessment → Share link still works? (decide: link remains accessible, or shows "assessment deleted")  
- Share link is accessed 1000s of times by bot / scraper → Rate-limit the page, or prevent indexing  
- Teacher shares insights about a class with sensitive context (e.g. "Class with behaviour issues") → Not prevented, but privacy guidance should discourage this  
- Student sees "Powered by Marking.ai" on shared feedback and googles the company → Landing page should be ready for this discovery

**Invitation edge cases:**

- Invited colleague already has a Marking.ai account → Invitation email still sends; they can click link; system detects account exists (no duplicate)  
- Invited colleague's email is invalid → Email bounces; system logs bounce; no follow-up  
- Invited colleague signs up but with a different email → Referral may not be attributed (acceptable; email-based linking is imperfect)

---

## 10\. Screen impact

### New screens required

- **Referral dashboard** (in account settings or under "Growth")  
    
  - Referral code display (with copy button)  
  - Referral link display (with copy button)  
  - Referral balance summary  
  - Referral history (table of referrals, status, credit earned)  
  - Redemption options (auto-apply discount, gift credit to colleague)


- **Share insights modal/form**  
    
  - Summary preview (grade distribution, time saved, etc.)  
  - Optional teacher quote / message  
  - Anonymisation controls (hide class name, etc.)  
  - Generate share link  
  - Copy link button  
  - Social share buttons (LinkedIn, Twitter)


- **Shared insights landing page**  
    
  - Summary display  
  - Grade distribution visualization  
  - Metrics (time saved, feedback count)  
  - Powered by Marking.ai footer  
  - Signup CTA


- **Invite colleague modal**  
    
  - Email input (multi-input for multiple colleagues)  
  - Personalized message (pre-filled, editable)  
  - Preview email before send  
  - Send button  
  - Confirmation after send

### Existing screens impacted

- **Account settings** — Add "Referrals" or "Growth" tab/section  
- **Marking summary/export screen** — Add "Share insights" button  
- **Class settings** — Add "Invite colleagues" button  
- **PDF export / student-facing outputs** — Add Marking.ai footer/attribution

### New UI states introduced

- Referral code copied (toast notification)  
- Share link generated (show link and copy button)  
- Invitation sent (confirmation message with option to send more)  
- Invitation email preview  
- Share link copied to clipboard

### Screen briefs to create or update

- `18-referral-and-sharing-loops/referral-dashboard.md`  
- `18-referral-and-sharing-loops/share-insights-modal.md`  
- `18-referral-and-sharing-loops/shared-insights-page.md`  
- `18-referral-and-sharing-loops/invite-colleague-modal.md`

---

## 11\. Component implementation notes

### Reuse guidance

- Use existing `Button` and `Card` components for referral dashboard layout  
- Reuse `Modal` or `Dialog` component for share and invite flows  
- Reuse `Input` and `Textarea` components for email/message entry  
- Reuse `Badge` or `Tag` component for status indicators (completed, pending, expired)  
- Reuse `Table` component for referral history  
- Reuse `Toast` component for notifications (code copied, link generated, etc.)  
- Reuse `Alert` component for any errors or warnings

### Likely reusable patterns

- **Copy-to-clipboard button** — Button with icon, shows confirmation (used for code, link, etc.)  
- **Share button group** — Buttons for email, copy link, social (reusable across share flows)  
- **Metrics card** — Shows single metric (time saved, referral balance, etc.)  
- **Status badge** — Pending, completed, expired (reusable across lists)  
- **Modal with preview** — Show preview before action (email preview, share preview)

### New components to create

- `ReferralDashboard` — Overview of referral code, balance, and history  
- `ReferralHistoryTable` — List of referrals with status and credit earned  
- `ShareInsightsModal` — Form to create and configure shareable insights  
- `SharedInsightsPage` — Public-facing page showing shared assessment insights  
- `InviteColleagueModal` — Form to invite colleagues by email  
- `ReferralCreditCard` — Display current referral balance and redemption options  
- `SocialShareButtons` — Group of social share buttons (LinkedIn, Twitter, copy link)

---

## 12\. Observability and supportability

### Logging / monitoring needs

- **Referral metrics:**  
    
  - Referral code generation count (per teacher, aggregate)  
  - Referral conversions (tracked via attribution)  
  - Average credit per referral  
  - Referral conversion rate (% of shared codes that result in signup)  
  - Top referrers (leaderboard data for internal use only)


- **Sharing metrics:**  
    
  - Share links created (per assessment, per teacher)  
  - Share link access count (unique and total)  
  - Social share clicks (if implemented)  
  - Share link lifespan (how long is link accessed after creation?)


- **Invitation metrics:**  
    
  - Invitations sent (per day, per teacher)  
  - Invitation acceptance rate  
  - Email bounce rate  
  - Invitee signup rate via invitation

### Support / admin considerations

- Teachers may ask about referral balance or credit redemption  
- Monitor for referral fraud (multiple signups from same IP, obvious bots)  
- Have a process for manually crediting teachers if there's a referral tracking error  
- Share metrics should not expose individual student data to support team  
- Invitation email delivery should be monitored (bounce rate, spam reports)

### Audit trail requirements

- Referral transactions (code used, signup attributed, credit issued) are auditable  
- Invitation emails are logged (sent to, timestamp, bounce status)  
- Share tokens are logged (created, accessed, revoked)  
- Referral balance changes are auditable (when credit is applied, redeemed, etc.)

---

## 13\. Acceptance criteria

1. **Referral program setup** — Each teacher has a unique referral code on signup; code is visible in account settings; teacher can copy code and link; code works to attribute signups.  
     
2. **Referral credit and balance** — When a referred user becomes a paying customer, referrer receives credit; credit is displayed in account settings; credit can be viewed and applied at next billing.  
     
3. **Shareable insights generation** — After marking, teacher can generate a shareable summary (grade distribution, time saved, feedback metrics); summary is anonymised (no student names); unique share link is generated.  
     
4. **Shared insights page** — Share link displays assessment summary on a public-facing page; page includes Marking.ai attribution and signup CTA; page is not indexed by search engines.  
     
5. **Colleague invitation** — Teacher can invite colleagues by email; invitation includes personalized message and signup link; invitee receives email; invitee can sign up via link; invitation is rate-limited to prevent spam.  
     
6. **Powered by branding** — All exported student-facing outputs (PDFs, shared pages) include Marking.ai attribution in footer; attribution is subtle and not distracting; teachers can optionally disable attribution (if paid).  
     
7. **Settings and opt-out** — Teachers can disable referral program, sharing, and colleague invites globally; all mechanisms are opt-in, not forced.

---

## 14\. QA scenarios

### Happy path

1. Teacher signs up and receives referral code (TEACHER\_ABC123)  
2. Teacher copies code and shares in Slack to colleague  
3. Colleague clicks link `marking.ai/invite?code=TEACHER_ABC123` and signs up  
4. Colleague signs up and receives £10 account credit as new user  
5. After colleague's first payment (month 2), referrer receives £5 credit  
6. Referrer views referral dashboard and sees:  
   - Total referrals: 1  
   - Completed referrals: 1 (£5 credit earned)  
   - Current balance: £5  
7. At next billing, referrer's £5 credit is applied as a discount

### Edge cases

1. Teacher creates share link but deletes assessment → Share link shows "This assessment is no longer available"  
2. Teacher shares referral code publicly → Code is used by random person; referrer earns credit anyway (acceptable)  
3. Teacher invites 50 colleagues in one day → Rate limiting kicks in; some invites are queued for next day  
4. Invited colleague already has account → Invitation email is sent; when they click link, system recognizes they have an account; no duplicate created  
5. Teacher disables attributions → Student-facing PDFs no longer show "Powered by Marking.ai"

### Permission / security checks

1. Teacher can only see their own referral code and balance  
2. Shared insights page has no auth (publicly accessible)  
3. Shared insights are anonymised (no student names, IDs, or identifying info)  
4. Referral data is private to the referrer (not visible to other teachers)  
5. Invitation emails include clear unsubscribe link

### Failure / recovery checks

1. Referral code reset fails → Clear error message; teacher can retry  
2. Share link generation fails → Clear error message; teacher can retry  
3. Invitation email fails to send → Clear error (invalid email); user can correct and resend  
4. Social share fails (e.g. Twitter not loading) → Graceful fallback (copy-to-clipboard still works)

---

## 15\. Open questions

1. **Referral incentive amount** — Should it be a fixed amount (£5) or percentage (10% discount)? Fixed is simpler; percentage scales with plan cost.  
     
2. **Referral cap** — Is there a maximum credit per teacher per month? Should we cap referrals to prevent gaming?  
     
3. **Invite frequency limits** — What's a reasonable rate limit for colleague invites (20/day, 100/week)?  
     
4. **Shared insights retention** — How long should share links remain active? Forever, or auto-expire after 90 days?  
     
5. **Social media branding** — If implementing LinkedIn/Twitter share, should the share message mention Marking.ai explicitly, or be teacher-authored only?  
     
6. **Premium attribution toggle** — Should paid users be able to disable "Powered by Marking.ai" attribution? (This could reduce discovery.)  
     
7. **Referral tiers** — Should we implement tiered referral incentives (e.g. refer 5, get 20% off)? Likely out of scope for V1.  
     
8. **Attribution for partners** — If Marking.ai partners with a school or integrator, should they customize the attribution?

---

## 16\. Final implementation brief

**Objective:** Create organic, word-of-mouth growth loops that incentivize teachers to share Marking.ai with colleagues and allow schools/leaders to discover the product's impact.

**V1 scope:**

- Teacher referral program (unique code, credit incentive)  
- Referral dashboard (code, balance, history)  
- Shareable class insights (anonymised summary, unique share link)  
- Powered by Marking.ai attribution (in exports, shared pages)  
- Colleague email invitations (personalized, rate-limited)  
- Settings to opt in/out of each mechanism

**Technical approach:**

- Unique, non-guessable referral codes and share tokens  
- Attribution tracking on signup (via code/token)  
- Background job to detect completed referrals and issue credit  
- Public share pages (no auth required)  
- Email-based invitations (personalized, unsubscribe link)

**Launch criteria:**

- Referral code generation and tracking working  
- Credit issued and redeemable at billing  
- Share insights page live and anonymised  
- Colleague invitations sent and tracked  
- Rate limiting in place  
- Attribution appears in all student-facing exports

**Success metrics:**

- Referral signups: target 15%+ of new signups from referrals by month 6  
- Referral engagement: target 20%+ of teachers activate referral code within first month  
- Share link creation: target 1+ share per 10 completed assessments  
- Invitation acceptance: target 30%+ of invited colleagues sign up

**Future iterations:**

- Tiered referral rewards (refer 5, earn more)  
- Affiliate program (school referrals, publisher partnerships)  
- Teacher testimonial videos (shared on website)  
- Viral loops (referral multiplier: "Refer 3, unlock feature")  
- Integration with school admin tools (show referral stats in school dashboard)

