# Feature Brief: Attribution and Source Tracking

| Metadata | Details |
|----------|---------|
| Feature | Attribution and Source Tracking |
| Scope | Tracking user discovery and acquisition sources |
| Priority | Low |
| Status | Baseline V3 |
| Owned by | Analytics / Growth |
| Related docs | Lifecycle stage framework, event-triggered CRM sync |

---

## 1. Purpose and motivation

Understanding how teachers discover and arrive at Marking.ai is critical for growth:

- **Marketing effectiveness:** Which campaigns, referrals, and channels drive signups?
- **Budget allocation:** Which channels have best ROI? Which to double down on?
- **Product insights:** Do different acquisition sources have different retention and usage patterns?
- **Sales insights:** Inbound leads, partner referrals, word-of-mouth tracking
- **Analytics foundation:** Attribution data feeds into CRM, guides product decisions

This feature tracks first-touch (how they first heard about us) and last-touch (what they clicked to sign up) attribution.

---

## 2. In scope

- UTM parameter capture (utm_source, utm_medium, utm_campaign, utm_content, utm_term)
- Referral source tracking (referral URLs, partner links)
- Direct traffic detection
- Search keyword tracking (from referer header, if available)
- Social media and paid ads tracking
- First-touch and last-touch attribution
- Storage on user record for analytics and CRM
- Admin dashboard for attribution reporting

---

## 3. Out of scope

- Complex multi-touch attribution models (first and last touch only for V3)
- Real-time attribution dashboards (reports generated daily)
- Tracking of page-level or interaction-level attribution (user-level only)
- Integration with third-party analytics platforms (Google Analytics integration optional)
- Tracking of user behaviour after signup (focus on acquisition)

---

## 4. Attribution sources

### UTM parameters

Standard URL parameters for tracking campaigns:

**utm_source** (required)
- Where the traffic came from
- Examples: "google", "facebook", "producthunn", "direct", "email"

**utm_medium** (required)
- Type of marketing channel
- Examples: "cpc" (cost-per-click), "organic", "social", "email", "referral", "display", "affiliate"

**utm_campaign** (required)
- Campaign name or ID
- Examples: "summer_promo", "teachers_newsletter", "webinar_may2026"

**utm_content** (optional)
- For A/B testing or identifying specific creative
- Examples: "hero_banner", "sidebar_ad_v2"

**utm_term** (optional)
- Search keywords (used in paid search)
- Examples: "ai marking tool", "student assessment software"

**Example URL:**
```
https://marking.ai/signup?utm_source=google&utm_medium=cpc&utm_campaign=uk_schools_spring&utm_content=hero_banner&utm_term=ai%20marking%20tool
```

### Referral source

**Referral header** (from browser)
- Full referrer URL from previous page
- Extract domain and path
- Examples:
  - "producthunt.com" (Product Hunt listing)
  - "reddit.com/r/teachers" (Reddit post)
  - "twitter.com/markingai" (Twitter/X link)
  - "partner-school.edu/recommended-tools" (partner referral)

### Direct traffic

- No UTM parameters
- No referrer header
- Assume direct (bookmark, typed URL, shared link without tracking)

### Search traffic

- Referrer from search engines (google.com, bing.com, etc.)
- Extract search keywords from referer if available
- UTM parameters override (if both present)

### Email campaigns

- UTM parameters in email links
- utm_source="email", utm_medium="newsletter" or "broadcast"
- utm_campaign = campaign name from email platform

---

## 5. Data model

### User record fields

```
user_id (PK)
email
...existing fields...

// First-touch attribution (how they first heard about us)
first_touch_source: string (e.g., "google", "producthunn", "twitter")
first_touch_medium: string (e.g., "cpc", "organic", "social", "direct")
first_touch_campaign: string (e.g., "uk_schools_spring")
first_touch_content: nullable string
first_touch_referrer: nullable string (full referrer URL)
first_touch_at: timestamp

// Last-touch attribution (what they clicked to sign up)
last_touch_source: string
last_touch_medium: string
last_touch_campaign: string
last_touch_content: nullable string
last_touch_referrer: nullable string
last_touch_at: timestamp

// Derived fields for analysis
primary_source: string (simplified, e.g., "google", "email", "social", "direct", "referral")
primary_campaign: string
attributed_channel: enum(organic_search, paid_search, paid_social, email, referral, direct, partner, other)
```

### Attribution source reference table

Optional: Maintain lookup table for campaign classification

```
attribution_source_id (PK)
source_code: string (utm_source value)
source_name: string (human-readable, e.g., "Google Search")
medium_code: string
medium_name: string
channel: enum (organic_search, paid_search, paid_social, email, etc.)
campaign_category: enum (product_marketing, brand, partnership, influencer, etc.)
active: boolean
```

---

## 6. Attribution capture flow

### Signup page implementation

1. **Capture on page load:**
   - Read URL query parameters (utm_source, utm_medium, etc.)
   - Read referrer header (if available)
   - Store in session or local storage

2. **Store with signup event:**
   - When user submits signup form, include attribution data
   - Send to backend with email and password

3. **Save to user record:**
   - On user creation, store first_touch fields
   - Set first_touch_at to current timestamp

4. **If user visits again before signup:**
   - Compare first_touch_at to current session
   - Update last_touch fields (overwrite)
   - Keep first_touch unchanged

### Flow diagram

```
User clicks marketing link
  ↓
(e.g., google.com?utm_source=google)
  ↓
Landing page loaded
  ↓
Extract UTM params
  ↓
Store in session/storage
  ↓
User navigates to signup page
  ↓
User signs up
  ↓
Backend receives signup + attribution data
  ↓
User record created with:
  - first_touch_source: "google"
  - last_touch_source: "google"
  - Both timestamps set to now
```

### Return visit (before/after signup)

If user visits again with different attribution:

1. Session 1: utm_source=google
   - first_touch_source = "google", timestamp = Jan 1

2. Session 2 (7 days later): utm_source=email
   - first_touch_source = "google" (unchanged)
   - last_touch_source = "email", timestamp = Jan 8

3. User signs up on Session 2:
   - Attribution data sent with signup
   - first_touch preserved, last_touch updated

---

## 7. Attribution classification

### High-level channels

Simplify UTM data into broad categories for easier analysis:

| Channel | utm_medium | utm_source examples |
|---------|-----------|---------------------|
| Organic Search | organic | google, bing, duckduckgo |
| Paid Search | cpc | google, bing, facebook |
| Paid Social | cpc, social, display | facebook, linkedin, tiktok, instagram |
| Email | email | email, newsletter, broadcast |
| Referral | referral | producthunn, reddit, twitter, partner sites |
| Direct | direct, none, empty | direct, typed, bookmark |
| Affiliate / Partner | affiliate, partner | affiliate networks, partnerships |
| Other | other values | other |

### Automatic classification

On signup, derive `attributed_channel` from utm_medium and utm_source:

```
if utm_source in [google, bing] and utm_medium = "organic" → organic_search
if utm_source in [google, bing] and utm_medium = "cpc" → paid_search
if utm_source in [facebook, linkedin, tiktok, instagram] → paid_social
if utm_source = "email" → email
if utm_medium = "referral" → referral
if utm_source empty or "direct" → direct
if utm_source = "affiliate_network" → affiliate
else → other
```

---

## 8. UTM campaign structure

### Naming conventions

Consistent UTM naming enables better analysis:

**Format:** `[audience]_[season/region]_[iteration]`

**Examples:**
- `uk_schools_spring` - UK schools, spring campaign
- `us_tutors_jan` - US tutors, January campaign
- `teachers_newsletter_wk15` - Newsletter, week 15
- `product_hunt_launch` - Product Hunt launch
- `partner_referral_acme_schools` - Partnership with Acme Schools

**Guidelines:**
- Use lowercase and underscores
- Keep short but descriptive
- Avoid spaces and special characters
- Consistent date format (mon, q1, wk15) if recurring

### Campaign registry

Maintain a simple registry to track active campaigns:

```
Campaign: uk_schools_spring
Status: active
Start: 2026-04-01
End: 2026-06-30
Channel: Paid Search + Email
Channels: Google Ads, Teacher Newsletter
Budget: £5,000
Owned by: Growth
Expected signups: 150
```

---

## 9. Admin reporting and dashboards

### Attribution report

Daily or weekly report showing:

| Metric | Value |
|--------|-------|
| Total signups (period) | 245 |
| By first-touch source: | |
| - Google | 98 (40%) |
| - Email | 67 (27%) |
| - Product Hunt | 45 (18%) |
| - Direct | 25 (10%) |
| - Twitter | 10 (4%) |

### Campaign performance

```
Campaign: uk_schools_spring
Signups: 145
Cost: £5,200
Cost per signup: £35.86
Channel breakdown:
  - Google Ads: 87 signups
  - Email: 58 signups

Retention (28 days):
  - Onboarded: 124 (86%)
  - Active (marked submissions): 98 (68%)
```

### Channel performance

```
Channel: Paid Search
Total signups: 220
Active users (30 days): 155
Retention: 70%
Avg marks per user: 12.5
LTV: $480 (estimated)
```

### Trends over time

- Signups by week, by channel
- Attribution shift (is email becoming more important than search?)
- Seasonal patterns

---

## 10. Integration with CRM

### Fields synced to CRM

When user is created, sync to CRM:
- first_touch_source
- first_touch_campaign
- attributed_channel
- first_touch_at

This enables:
- Segmentation by channel (email campaigns to users acquired via paid search)
- Attribution reporting in CRM
- Campaign ROI analysis (cost per signup vs. LTV by channel)

---

## 11. User experience and product implications

### Privacy considerations

- UTM parameters and referrer data are not personal (no names, IDs)
- Do not surface attribution data in user-facing UI (admin only)
- Cookie policy should disclose tracking

### No product-facing changes required

Attribution is purely backend/analytics. Teachers don't see this data.

---

## 12. Technical considerations

### Storage and indexing

- Attribution fields stored on users table (avoid extra lookups)
- Index on first_touch_source and attributed_channel for efficient reporting
- No separate attribution history table needed (snapshot model)

### Client-side capture

- UTM parameters read client-side and sent with signup request
- Avoid revealing UTM params in user-facing URLs after signup
- Strip from browser history if possible

### Referrer privacy

- Referrer header stripped in some privacy-focused browsers/plugins
- Treat missing referrer as "direct" or "unknown"
- Do not rely solely on referrer (UTM params are more reliable)

### Analytics database

- Sync user attribution to data warehouse daily
- Enable BI tool queries (Looker, Tableau, etc.)
- Aggregate reporting (Google Sheets, dashboards)

---

## 13. Content and comms

No user-facing content for this feature.

---

## 14. Edge cases and error handling

### Malformed or spam UTM parameters

- Ignore obviously fake utm_source values
- Examples to block: "xxxxxxxxxxxx", "test", "click here", "1234567890"
- Store as-is but flag for review if suspicious

### Very long referrer URLs

- Truncate referrer to 500 chars max (prevent database issues)
- Store full URL in optional overflow field if needed

### Multiple attribute sources on same click

If user has both UTM params AND referrer:
- Prefer UTM (explicit, intentional)
- Use referrer as fallback if UTM missing

### User clears cookies before signup

- Attribution data lost from session
- User treated as direct traffic (no UTM available)
- This is acceptable; some user data loss is expected

### Fake signups / bot traffic

- Filter out obvious bot signups (tools like IP blocklists)
- Do not attribute to campaign if signup is bot
- Review suspicious channels (100+ signups from unknown utm_source)

---

## 15. Testing and validation

### Unit tests

- UTM parameter parsing
- Attribution classification logic
- Referrer parsing

### Integration tests

- Full signup flow with UTM parameters
- User record created with correct attribution fields
- Data synced to CRM correctly

### Manual testing

- Test various URL formats (with/without UTM, with referrer, etc.)
- Test campaign registry and reporting
- Verify CRM sync includes attribution fields

### Data validation

- Sample 100 signups, verify attribution makes sense
- Check for obvious errors (utm_source = "test", missing campaigns)

---

## 16. Success metrics

- **Coverage:** 90%+ of signups have attribution data (first_touch_source not null)
- **Data quality:** 95%+ of attribution values match known campaigns/channels
- **CRM sync:** 100% of attribution data synced to CRM same day
- **Reporting:** Monthly attribution report generated and reviewed (identify top channels)
- **ROI tracking:** Able to calculate cost per signup and LTV by channel (within 10% accuracy)
- **Marketing impact:** Attribution insights lead to 2x improvement in campaign ROAS (return on ad spend)
