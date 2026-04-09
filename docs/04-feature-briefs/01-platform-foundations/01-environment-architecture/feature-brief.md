# Feature Brief

## 1. Feature metadata

| Item | Value |
|------|-------|
| Feature name | Environment Architecture |
| Parent stage | Stage 1: Platform Foundations |
| Sub-stage | 01-environment-architecture |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

## 2. Overview

### What is this feature?

The foundational development, staging, and production environment configuration for Marking.ai V3. This covers:

- Next.js application setup and configuration
- Supabase project setup and environment management
- Vercel deployment pipeline and configuration
- Environment variable management across local, staging, and production
- CI/CD pipeline for automated testing and deployment
- Local development tooling and scripts
- Secrets management and secure credential handling

### Why are we building it?

V3 is a new platform rebuild that requires a clean, maintainable environment foundation. Without clear architecture and tooling, developers cannot work productively, environments become fragile, and deployment becomes risky.

### Primary user

System / development team.

### Secondary users

DevOps team, security operations, staging/QA testers.

## 3. Problem to solve

### User problem

- Development team cannot set up local development environments consistently
- Environment configuration is fragile and error-prone across local, staging, and production
- Secrets are hard to manage securely
- CI/CD pipeline is unclear or missing
- Deployment process is manual and risky
- New developers cannot onboard quickly

### User outcome

- Any developer can set up a full local environment in under 30 minutes with clear documentation
- Environment parity between local, staging, and production is maintained
- Secrets are managed securely via environment variables and secret vaults
- CI/CD pipeline automatically tests and deploys changes
- Deployment is repeatable, auditable, and safe
- New developer onboarding takes hours, not days

### Business / product outcome

- Faster time to market for features
- Reduced production incidents from environment drift
- Safer secret handling protects customer data
- Team confidence in deployment process
- Ability to scale development team

## 4. Product context

### Where this sits in the workflow

This is the foundation that everything else depends on. Before any feature development, marking workflows, or AI processing can happen, the environment architecture must be in place. It enables all other V3 work.

### Dependencies

- None (this is foundational)

### Related product areas

- All subsequent features depend on this foundation
- Job orchestration needs production environment and queue infrastructure
- Observability and monitoring depend on environment-aware logging
- Deployment of any feature requires this pipeline

## 5. Scope

### In scope

- Next.js application initialisation with TypeScript
- Supabase project setup (database, storage, auth)
- Environment variable management (local .env.local, staging .env.staging, production .env.production)
- Vercel project setup and deployment configuration
- GitHub Actions CI/CD pipeline for:
  - Unit tests on PR
  - Integration tests on PR
  - Type checking on PR
  - Build verification on PR
  - Automatic deployment to staging on merge to `develop`
  - Manual deployment to production from `main`
- Local development scripts (`npm run dev`, database reset, seed data)
- Secrets management strategy (which secrets, how to store, how to access)
- Docker / container support for local development (optional but recommended)
- Development database setup and migrations
- Basic monitoring setup (Sentry or equivalent for error tracking)

### Out of scope

- Detailed implementation of specific features
- Advanced monitoring dashboards (covered under observability feature)
- Analytics infrastructure (covered under product analytics)
- Third-party service integrations beyond Vercel and Supabase
- Kubernetes or advanced infrastructure (assume Vercel for now)
- Performance optimisation of build process (future)

### V1 product decisions

- Use Vercel as primary hosting (integrates with Next.js, GitHub)
- Use Supabase as database and storage (serverless, manageable for V3)
- Use GitHub Actions for CI/CD (free, integrated with repo)
- Use environment variables for configuration (standard, no external config system yet)
- Use a single Supabase project for staging, separate for production
- Database migrations managed via Supabase CLI or custom migration system
- Secrets stored in Vercel environment variables and GitHub Actions secrets
- No advanced infrastructure-as-code yet (Terraform/Pulumi can be added later)

## 6. User stories

- As a new developer, I can clone the repo and `npm install && npm run setup` to get a working local environment
- As a developer, I can run `npm run dev` and immediately work on features locally with hot reload
- As a developer, I can reset my local database to a clean state with `npm run db:reset`
- As a developer, I can access the Supabase dashboard to inspect data in my local environment
- As a developer, I can see my changes deployed to staging automatically when I merge to `develop`
- As a product owner, I can trigger a production deployment with confidence via GitHub release
- As an ops person, I can view environment variables and secrets securely via Vercel dashboard
- As a security-conscious team, I know secrets are never committed to the repo

## 7. Functional requirements

### Core behaviour

- **Local Development**: Running `npm run dev` starts the Next.js development server with hot module reloading, connects to local Supabase instance, and loads environment variables from `.env.local`
- **Environment Parity**: Configuration matches across local, staging, and production with only variable values differing
- **Automated Testing**: CI/CD pipeline runs on every PR and enforces tests passing before merge
- **Automated Staging Deployment**: Every merge to `develop` automatically deploys to staging environment within 5 minutes
- **Manual Production Deployment**: Production deployment is manual, triggered via GitHub Actions workflow, requires review
- **Secrets Management**: No secrets in git; all stored in Vercel environment variables or GitHub Actions secrets
- **Database Migrations**: Migrations can be applied consistently across all environments
- **Seed Data**: Development environment can be seeded with realistic test data

### Rules and constraints

- All environment variables must be documented in a template file (`.env.example`)
- No `.env.local`, `.env.staging`, or `.env.production` files should be committed to git
- All branch deployments to staging should include a unique preview URL or staging subdomain
- Production deployment must require explicit authorization or manual trigger
- CI/CD pipeline must not proceed if tests fail
- Database must not be modified by running tests; use transactions or separate test database
- Secrets must not be logged or exposed in error messages
- Deployment rollback procedure must be clear and documented

### Status / lifecycle behaviour

- **Initialisation**: Project setup, Supabase account created, Vercel account linked, GitHub Actions configured
- **Active Development**: CI/CD pipeline runs on every change, developers work locally with hot reload
- **Staging**: Changes merge to `develop`, auto-deploy to staging, QA team tests
- **Production**: Changes merge to `main`, manual deployment trigger, monitoring active
- **Rollback**: If production deployment fails, previous version can be quickly restored

## 8. Data and system implications

### Core entities involved

- Environment configuration (local, staging, production)
- GitHub repositories (source of truth)
- Vercel project configuration
- Supabase projects (one per environment)
- Secrets vault (Vercel / GitHub Actions)
- CI/CD pipeline execution logs

### Data inputs

- Source code from GitHub
- Environment variables from Vercel / GitHub Actions
- Database connection strings
- API keys and credentials from third-party services

### Data outputs

- Deployed application to Vercel
- Database migrations applied to Supabase
- Build artifacts (static assets, server bundles)
- CI/CD logs and deployment records
- Error reports sent to monitoring service (Sentry)

### Schema / backend implications

- Database schema defined via migrations
- Must support multiple environments with separate databases
- Supabase Storage buckets per environment
- Authentication configured per environment (different client IDs if using OAuth)

### Permissions / access rules

- **Developers**: Read/write access to GitHub, Vercel staging, local Supabase
- **Product Owner**: Read access to Vercel, ability to trigger production deployment
- **DevOps / Infrastructure**: Write access to Vercel production, GitHub Actions secrets
- **All team members**: Read access to CI/CD logs and deployment history

### Privacy / security considerations

- Secrets never logged or exposed in error messages
- Database credentials stored securely in Vercel / GitHub Actions
- Production credentials never used in local or staging environments
- API keys for third-party services protected
- Audit trail of who deployed what when available in GitHub and Vercel
- HTTPS enforced for all environments
- Database backups configured in Supabase

## 9. Edge cases and failure modes

- **Network failure during deployment**: Deployment should be idempotent; rerunning should recover
- **Database migration conflict**: Multiple migrations running simultaneously on staging should not corrupt schema
- **Secrets leak**: If secrets accidentally committed, rotation procedure must be clear and rapid
- **Build failure in CI/CD**: Developer feedback must be clear; pipeline must not proceed to deployment
- **Database connection timeout**: Application should fail gracefully, not hang indefinitely
- **Staging/production database divergence**: Clear procedure to resync or reset
- **Preview deployment fails**: PR should block merge until deployment succeeds
- **Rollback fails**: Manual recovery procedure must be documented

## 10. Screen impact

### New screens required

None. This is infrastructure; no user-facing screens.

### Existing screens impacted

None.

### New UI states introduced

None.

### Screen briefs to create or update

None.

## 11. Component implementation notes

This feature is not component-based. It is configuration and infrastructure.

### Key implementation areas

- **Next.js setup**: tsconfig.json, next.config.js, layout and root pages
- **Supabase setup**: Authentication configuration, database initialisation, storage bucket setup
- **Environment variables**: .env.example, verification script that checks all required variables are present
- **CI/CD pipeline**: .github/workflows/test.yml, deploy-staging.yml, deploy-production.yml
- **Local development**: package.json scripts, development database setup, seed script
- **Secrets management**: Strategy document, rotation procedure, audit log

### Likely reusable patterns

- Environment variable loading utility function
- Database connection helper
- Supabase client initialisation (reused across all features)
- CI/CD workflow patterns for testing and deploying (reused for all deployments)

## 12. Observability and supportability

### Logging / monitoring needs

- CI/CD pipeline execution logs in GitHub Actions (visible to all developers)
- Deployment logs in Vercel (who, when, what)
- Application startup logs include environment validation
- Database migration logs
- Error reporting to Sentry (or equivalent) with environment context

### Support / admin considerations

- Clear documentation of how to manually trigger deployments
- Procedure for emergency production hotfixes
- Procedure for secrets rotation if compromised
- Runbook for common issues (failed deployment, database sync, rollback)
- Access log showing who accessed production via Vercel

### Audit trail requirements

- GitHub commit history (source of truth)
- GitHub Actions deployment logs with timestamp and user
- Vercel deployment logs with environment and version
- Secrets rotation audit log (who accessed, when)

## 13. Acceptance criteria

1. A new developer can clone the repo, run `npm run setup`, and have a fully functional local environment in under 30 minutes with zero manual steps beyond initial setup command.

2. Running `npm run dev` starts the Next.js server with hot reloading, connects to a local Supabase instance, and loads environment variables from `.env.local` without errors.

3. Every PR triggers CI/CD pipeline that runs type checking, unit tests, and integration tests; PR cannot be merged if any check fails.

4. Every merge to `develop` automatically triggers a staging deployment within 5 minutes; staging environment is accessible and functional.

5. Production deployment requires a manual trigger (GitHub Actions workflow dispatch or similar) and logs show who initiated the deployment and when.

6. All secrets and credentials are stored securely in Vercel / GitHub Actions; `.env.*` files containing secrets are never committed to git.

7. Database migrations can be applied to any environment consistently; migration rollback is possible and documented.

8. Seed data script populates the local development database with realistic test data for feature development.

9. Sentry (or equivalent error tracking) is configured and receives error reports from all environments with proper environment tagging.

10. Documentation includes environment setup guide, CI/CD pipeline explanation, secrets management procedure, and troubleshooting guide.

## 14. QA scenarios

### Happy path

- Developer clones repo, runs setup, local environment works
- Developer makes changes, commits, creates PR
- CI/CD runs all checks, all pass
- PR is merged to `develop`
- Staging deployment triggers and succeeds
- Product owner merges `develop` to `main`
- Production deployment is triggered manually
- Application is live and functional

### Edge cases

- Local database is corrupted; `npm run db:reset` recovers
- Environment variable is missing; CI/CD pipeline fails with clear error message
- Migration conflicts with local state; migration rollback is attempted
- Secrets are accidentally logged; rotation procedure is initiated
- Preview deployment fails; PR shows deployment failure status

### Permission / security checks

- Non-developer cannot trigger production deployment without authorization
- Developer cannot access production secrets or database
- Staging and production databases are separate; staging failure does not impact production
- Secrets are not visible in GitHub Actions logs

### Failure / recovery checks

- If CI/CD fails, PR is blocked and error message guides developer to fix
- If staging deployment fails, previous version remains live
- If production deployment fails, automated rollback to previous version (or manual rollback documented)
- If secrets are leaked, rotation procedure is swift and documented

## 15. Open questions

- **Managed vs. self-hosted Supabase**: Should we use Supabase Cloud (managed) or self-host? Assuming Cloud for simplicity, but security posture should be confirmed.
- **Database seeding strategy**: How much seed data for development? Realistic production-like data or minimal fixtures?
- **Preview deployments on PR**: Should every PR get a unique preview URL? Or only on manual request? Assuming yes for faster testing.
- **Staging vs. production parity**: Should staging be an exact mirror of production (including data retention)? Or a simplified version?
- **Legacy data migration**: If migrating from V2, how is legacy data moved to V3? Out of scope for environment architecture but affects migration strategy.
- **Monitoring thresholds**: What error rates or latency thresholds trigger alerts? Assuming basic Sentry setup; detailed alerting is part of observability feature.
- **Local database technology**: PostgreSQL locally or use Supabase local development? Assuming Supabase CLI for closer parity.
- **Backups and disaster recovery**: How often are production backups taken? Where are they stored? Assuming Supabase managed backups; detailed RTO/RPO to be confirmed.
- **Multi-region deployment**: Future; assuming single region (likely EU or US) for V3 launch.

## 16. Final implementation brief

**Objective**: Establish a clear, secure, and maintainable environment architecture that enables rapid feature development, safe deployment, and team onboarding for Marking.ai V3.

**Core deliverables**:

1. Fully configured Next.js application with TypeScript, Tailwind, and Untitled UI setup
2. Supabase project configured with authentication, database, and storage
3. Vercel project linked to GitHub with staging and production environments
4. CI/CD pipeline in GitHub Actions with automated testing and deployment
5. Environment variable management strategy with `.env.example` and validation
6. Secrets management via Vercel and GitHub Actions
7. Local development setup scripts and documentation
8. Database migration system
9. Error tracking via Sentry
10. Comprehensive documentation for developers, ops, and support teams

**Success criteria**: Any developer can onboard in under 30 minutes, all deployments are automated and auditable, secrets are secure, and team has confidence in the platform.

---

**Stage**: Platform Foundations (Stage 1)
**Timeline**: Baseline for all V3 work
**Dependencies**: None (foundational)
**Owned by**: Marking.ai Product team in coordination with infrastructure
