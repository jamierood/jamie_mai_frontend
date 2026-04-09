# Content Hub and SEO Surfaces

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | Content Hub and SEO Surfaces |
| Parent stage | Stage 12: Growth Surfaces and Ecosystem Extensions |
| Sub-stage | Public-facing content and organic growth |
| Status | Draft |
| Priority | Low |
| Owner | Marking.ai Product |

---

## 2\. Overview

### What is this feature?

A public-facing content and information hub designed to:

- Drive organic discovery and SEO value to the product  
- Provide educational content to prospective and existing teachers  
- Establish Marking.ai as a thought leader in AI-assisted marking  
- Support teachers in making a case to their school or department for adoption

The hub includes:

- **Landing pages** — Product overview, pricing, case studies, teacher testimonials  
- **Blog and resources section** — Articles on marking efficiency, AI in education, assessment best practice  
- **Subject-specific pages** — Marketing pages for common subjects (e.g. "AI Marking for GCSE English", "Using AI to Mark A-Level Maths")  
- **Help centre / knowledge base** — Self-serve documentation, guides, and FAQs for product users

These pages are separate from the authenticated app and are fully static or ISR-generated for performance.

### Why are we building it?

Teachers are unlikely to discover Marking.ai through paid search alone. SEO-friendly content pages, subject-specific guides, and a knowledge base create multiple entry points for organic discovery and build trust before signup.

The hub also serves teachers who need to justify the tool to their school, department, or examination board.

### Primary user

Prospective teachers discovering the product through search or recommendation.

### Secondary users

- Existing teachers looking for help or trying to understand a feature  
- Educators making purchasing decisions at the school level  
- Parents or administrators researching the tool

---

## 3\. Problem to solve

### User problem

Teachers considering a new marking tool need to:

- Understand what the tool does and whether it fits their context  
- See evidence that the tool works for their subject, level, or assessment type  
- Access help when they get stuck inside the product  
- Make a case to their school or exam board

Current state: Marking.ai has minimal public content. Prospective users have limited discovery paths and little third-party evidence.

### User outcome

Teachers can easily find Marking.ai, understand its value, and access clear guidance on setup and use. Existing users can self-serve help without contacting support.

### Business / product outcome

- Increased organic traffic and qualified signups  
- Reduced support burden (self-serve help centre)  
- Improved brand visibility and authority in the education sector  
- Foundation for school-level and enterprise marketing

---

## 4\. Product context

### Where this sits in the workflow

Content Hub is parallel to the core product. It runs on the same domain (or subdomain) but does not require authentication. Teachers move from content → signup → authenticated app.

### Dependencies

- None on core product for V1 (can launch independently)  
- Depends on clear messaging and brand guidelines from product/marketing  
- Depends on having real use cases and teacher testimonials to draw on

### Related product areas

- **Brand and marketing** — messaging, visual identity, brand voice  
- **Analytics** — tracking signup sources, content engagement  
- **Onboarding** — new users should be guided toward getting value quickly  
- **Help and support** — knowledge base reduces support tickets

---

## 5\. Scope

### In scope

- **Landing page** — Clear, fast-loading homepage explaining the product, with CTA to signup  
- **Subject-specific pages** — 5-10 pages for common subjects (e.g. GCSE English, A-Level Maths, KS2 Primary) optimised for SEO  
- **Blog section** — Archive of articles on marking, assessment, and AI in education (3-5 initial articles)  
- **Help centre** — Searchable knowledge base with guides on: setup, assessment creation, uploading, marking, feedback, exporting, sharing  
- **Testimonials and case studies** — Teacher quotes, school impact stories, time-saved stats  
- **Privacy, terms, contact** — Standard legal and contact pages  
- **Analytics integration** — Basic tracking of signups, page views, time on page

### Out of scope

- Advanced CMS management (initial version can be content-as-code in Next.js)  
- Multi-language support (English only for V1)  
- Paid advertising landing pages (focus on organic)  
- Customer success stories module (testimonials only)  
- Community forum or user-generated content

### V1 product decisions

- Content is static or ISR-rendered for simplicity and performance  
- No admin UI for managing content in V1 (content lives in markdown or structured data, checked into repo)  
- SEO focus: page titles, meta descriptions, structured data (schema.org), sitemaps  
- Mobile-first responsive design using existing Tailwind/Untitled UI patterns  
- No authentication required; pages are fully public  
- CTA on all pages points to signup page; no email capture on content hub itself

---

## 6\. User stories

1. As a teacher discovering Marking.ai through search, I want to see a clear explanation of what the tool does and how it saves time so I can decide whether to try it.  
     
2. As a GCSE English teacher, I want a page that specifically addresses how Marking.ai handles essay marking and feedback so I can see it's relevant to my subject.  
     
3. As a teacher who signed up but is unsure how to upload a marking guide, I want searchable help articles that explain the process step-by-step so I can unblock myself without emailing support.  
     
4. As a deputy headteacher evaluating marking tools for the department, I want case studies and testimonials so I can make an informed case to my leadership team.  
     
5. As a Marking.ai user, I want to see blog articles about marking best practice so I can stay informed and feel like I'm part of an education-focused community.

---

## 7\. Functional requirements

### Core behaviour

**Public pages:**

- All content pages (landing, subject, blog, help centre) are publicly accessible without authentication  
- Pages load quickly (target: \<2s on 3G)  
- All pages have clear, SEO-optimized meta tags and structured data  
- Blog and help centre are searchable with simple keyword search  
- Internal links between related articles and pages

**Landing page:**

- Hero section explaining the product value  
- Feature highlights (time saved, reliability, teacher control)  
- Testimonials or social proof  
- Pricing (if applicable) or CTA to signup  
- Trust signals (security, data privacy)

**Subject-specific pages:**

- Tailored copy for the subject/level (e.g. GCSE vs A-Level vs Primary)  
- Subject-relevant example workflows or screenshots  
- CTA to start a free trial  
- FAQ section specific to the subject

**Blog:**

- Blog post list with publication date, author, read time, tags  
- Individual blog posts with author bio, related articles  
- RSS feed for discoverability

**Help centre / knowledge base:**

- Categorized articles (setup, feature guides, troubleshooting)  
- Search functionality  
- Breadcrumb navigation  
- "Helpful?" feedback widget at the bottom of articles

### Rules and constraints

- No paywalled or gated content in V1 (all public)  
- Help centre articles should not assume prior knowledge; link back to basics  
- Subject pages should not make claims unsupported by product features  
- All content must comply with advertising standards and not make false claims about marking accuracy

### Status / lifecycle behaviour

- Content pages are static (regenerated on deployment or on schedule)  
- Blog posts can be published/unpublished via content file updates  
- Help centre articles are versioned and can be updated without affecting published content

---

## 8\. Data and system implications

### Core entities involved

- **Content page** — metadata (title, slug, meta description, published date), body (markdown or structured)  
- **Blog post** — title, slug, author, publication date, body, tags, featured image  
- **Help article** — title, slug, category, body, search keywords, version  
- **Testimonial** — name, role, school, quote, image (optional), permission status  
- **Analytics event** — page view, signup source, time on page

### Data inputs

- Content authored in markdown or structured data format (checked into repo)  
- Testimonials collected through signup flow or outreach (stored in database or content files)  
- Blog posts authored internally (checked into repo)

### Data outputs

- Rendered HTML pages served via Next.js  
- Analytics events sent to analytics service (e.g. Posthog, Mixpanel, or simple server logs)  
- Sitemaps and RSS feeds for SEO

### Schema / backend implications

- Minimal backend changes; content can be file-based or in a simple database table  
- If using database: tables for blog\_posts, help\_articles, testimonials, analytics\_events  
- No authentication required; all endpoints are public  
- Optional: simple admin API for updating testimonials, blog posts (authenticated separately, not via main app)

### Permissions / access rules

- All content is public; no role-based access needed  
- Internal admin interface (if any) is separate and requires special authentication

### Privacy / security considerations

- Teachers' names and schools are disclosed in testimonials; collect explicit permission  
- Analytics should not track or store PII beyond anonymized view counts  
- Ensure GDPR/privacy policy covers public content collection (testimonials, analytics)  
- No sensitive data stored on public pages

---

## 9\. Edge cases and failure modes

**Content failures:**

- A blog post is deleted but is indexed by search engines → Implement 301 redirects to a blog archive or related post  
- A help centre article is out of date with current product → Implement versioning or deprecation notices  
- A subject page makes a claim that becomes unsupported (e.g. "works with A-Levels" but product changes) → Review cycle and clear process for content updates

**Performance failures:**

- A high-volume blog post causes page slowness → Static rendering or caching should prevent this; monitor via analytics  
- Help centre search is slow → Implement caching or search index

**Analytics failures:**

- Analytics service is down → Gracefully degrade (missing analytics is acceptable; don't block page load)  
- Signup source is not tracked → Fall back to referrer header or simple "signups from content" count

---

## 10\. Screen impact

### New screens required

- Landing page layout (hero, features, testimonials, CTA, footer)  
- Subject-specific page layout (subject-focused copy, examples, FAQ)  
- Blog list page (post cards, filtering, pagination)  
- Blog post detail page (full article, author, related posts)  
- Help centre home / category list  
- Help article detail page (full article, search, breadcrumb, feedback)

### Existing screens impacted

- Signup page (may need to accept `source` parameter from content hub)  
- App header (may need public nav for unauthenticated users to access content hub)

### New UI states introduced

- Loading state for help centre search results  
- "No results" state for search  
- "Helpful?" feedback states (submitted, thank you, error)  
- Help article version selector (if implementing versioning)

### Screen briefs to create or update

- `15-content-hub-and-seo-surfaces/landing-page.md`  
- `15-content-hub-and-seo-surfaces/subject-page-template.md`  
- `15-content-hub-and-seo-surfaces/blog-list.md`  
- `15-content-hub-and-seo-surfaces/blog-post.md`  
- `15-content-hub-and-seo-surfaces/help-centre-home.md`  
- `15-content-hub-and-seo-surfaces/help-article.md`

---

## 11\. Component implementation notes

### Reuse guidance

- Use existing Tailwind and Untitled UI React components for layout, buttons, cards, and navigation  
- Create a shared `ContentLayout` wrapper for consistent page structure, footer, header  
- Reuse `SearchInput` component from feature components for help centre search  
- Reuse `Card` and `Button` components from UI library  
- Create a simple `BlogPostCard` component (reusable for blog list and related posts)  
- Create a `Testimonial` card component (reusable across landing and subject pages)

### Likely reusable patterns

- **Content container** — Standard max-width wrapper with padding (likely already exists in layout components)  
- **CTA button pattern** — Consistent "Get Started" button across all pages  
- **Two-column layout** — For help articles (sidebar nav \+ content)  
- **Image / hero section** — Consistent hero pattern (heading, subheading, image/video, CTA)  
- **Breadcrumb navigation** — For help centre hierarchy

### New components to create

- `BlogPostCard` — Shows title, excerpt, author, date, read time, tags  
- `SubjectPageHero` — Reusable hero for subject pages with subject icon  
- `HelpArticleNav` — Sidebar or breadcrumb for help centre navigation  
- `TestimonialBlock` — Quote, name, role, school (reusable)  
- `ArticleMetadata` — Author, date, read time (reusable across blog and help)

---

## 12\. Observability and supportability

### Logging / monitoring needs

- Page load time for all public pages (target: \<2s)  
- Search query frequency in help centre (to identify gaps in documentation)  
- Signup source attribution (which pages lead to signups)  
- 404 errors (identify broken links or missing pages)  
- Analytics event delivery (ensure tracking is working)

### Support / admin considerations

- Content updates should be simple (no need for complex CMS in V1)  
- Monitor help centre search for common queries; use this to identify knowledge gaps or product UX improvements  
- Testimonials should be manually curated; collect feedback from users during first month  
- Blog posting cadence should be sustainable (aim for 1-2 posts/month; don't overcommit)

### Audit trail requirements

- Blog post and help article edit history (optional in V1; can be done via git commit history)  
- Testimonial approval workflow (who approved, when)  
- Analytics event log (for debugging signup source tracking)

---

## 13\. Acceptance criteria

1. **Landing page** loads and renders correctly on desktop, tablet, and mobile; contains hero, features, testimonials, and CTA; meta tags and structured data are present and valid.  
     
2. **SEO compliance** — All pages have unique, descriptive title tags and meta descriptions; sitemaps are generated and submitted to search engines; internal links are consistent; page load time is \<2s on 3G.  
     
3. **Subject-specific pages** — At least 5 subject pages created and live (e.g. GCSE English, A-Level Maths, KS2 Science, etc.); each page has subject-relevant copy, examples, and FAQ; pages rank on first page of Google within 90 days for target keywords.  
     
4. **Help centre** — Minimum 20 help articles created covering setup, features, troubleshooting; search functionality works and returns relevant results; articles are discoverable from the main app (link from help icon or similar).  
     
5. **Blog** — 3–5 initial blog posts published on topics relevant to marking and education; blog post pages display correctly; RSS feed is available and valid.  
     
6. **Signup attribution** — Signup flow accepts and tracks source parameter from content hub; analytics show which pages drive signups; at least 10% of new signups come from organic/content sources within 3 months.  
     
7. **Performance and accessibility** — All pages pass Google Lighthouse audit with score \>90; pages are keyboard-navigable; images have alt text; forms are labeled correctly.

---

## 14\. QA scenarios

### Happy path

1. User searches for "GCSE English marking" on Google  
2. Subject-specific landing page appears in results  
3. User clicks through, reads the page, and is convinced of value  
4. User clicks "Get Started" CTA  
5. User is directed to signup page with source=content-hub-subject-english tracked  
6. Signup completes; user is onboarded  
7. Later, user visits help centre to understand how to upload a marking guide  
8. User searches "upload marking guide" in help centre  
9. Relevant article appears; user reads and completes the task

### Edge cases

1. User visits old blog post URL that has been removed → sees 301 redirect to blog home or related post  
2. User searches help centre for "plagiarism detection" (not a product feature) → sees "no results" with helpful message suggesting related features (e.g. "feedback review")  
3. Subject page is loaded when analytics service is down → page loads correctly, but analytics event is missed (acceptable)  
4. User clicks "Helpful?" on a help article and network fails → graceful error message, not required to unblock reading

### Permission / security checks

1. Help centre and blog are publicly accessible without authentication  
2. Landing page is publicly accessible  
3. No sensitive data (passwords, API keys, school data) appears on public pages  
4. Testimonials display only with explicit permission

### Failure / recovery checks

1. Blog post or help article fails to load → page shows error message and suggests browsing from home page  
2. Search functionality fails → help centre still navigable via category links  
3. Signup CTA is clicked but signup page is temporarily down → user sees clear error message with retry option

---

## 15\. Open questions

1. **Content strategy** — Who will author content? Is there a content team, or does this fall to product? What's the sustainable cadence (1 post/month, weekly, etc.)?  
     
2. **Subject coverage** — Which subjects should we prioritize in V1? (E.g. GCSE vs A-Level vs Primary, specific subjects like English, Maths, Science?)  
     
3. **Testimonials** — How do we collect and source real teacher testimonials? Should we reach out to beta users or wait until we have paying customers?  
     
4. **Blog platform** — File-based (markdown in repo) or headless CMS (Contentful, Strapi)? For V1, file-based is simpler; CMS can be added later.  
     
5. **Knowledge base structure** — Should help centre articles be separated by user type (teacher, admin, support staff)? Or just organized by feature/topic?  
     
6. **Analytics tools** — Which analytics service should we integrate? (Posthog, Mixpanel, Plausible, or simple custom logging?)  
     
7. **SEO targets** — What are the key search terms we want to rank for? (E.g. "AI marking", "automatic marking tool", subject-specific terms?)  
     
8. **Feedback on help articles** — Should we collect feedback on help articles (e.g. "Was this helpful?")? If so, where does that feedback go?

---

## 16\. Final implementation brief

**Objective:** Create a public-facing content hub that drives organic growth, improves SEO, and provides self-serve help for teachers.

**V1 scope:** Landing page, 5–10 subject-specific pages, help centre with 20+ articles, blog section with initial posts, testimonials, and analytics integration.

**Technical approach:**

- Use Next.js static generation (ISR) for performance  
- Content stored as markdown files in repo or simple database tables  
- Reuse existing Tailwind and Untitled UI components  
- Integrate analytics service for tracking signups and engagement

**Launch criteria:**

- Landing page \+ 5 subject pages live and SEO-optimized  
- Help centre with searchable articles accessible from main app  
- 3–5 blog posts published  
- Signup source tracking working  
- Mobile responsive, \<2s load time, \>90 Lighthouse score

**Success metrics:**

- Organic traffic to content hub (track via analytics)  
- Signup conversion rate from content hub (10%+ target)  
- Help centre article search usage (at least 50% of new users visit help centre in first week)  
- Reduced support tickets (track questions answered by help centre vs support email)

**Future iterations:**

- Expand blog to 50+ posts and establish regular publishing cadence  
- Add video content (marking demos, feature walkthroughs)  
- Implement headless CMS for non-technical content management  
- Multi-language support based on market demand  
- User-generated content / community forum (if community exists)

