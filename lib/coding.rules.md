# CODING_RULES.md

# Gatarić OS Development Rules

These rules override any default implementation decisions.

---

# PROJECT STATUS

This is an existing production-quality project.

Already completed:

- Authentication
- Dashboard
- Sidebar
- Navigation
- Prisma setup
- Database migrations
- Supabase integration
- Existing design system

Do NOT replace existing work.

Always extend it.

---

# MAIN PRINCIPLE

Never redesign.

Never rewrite.

Never replace.

Always extend existing functionality.

If a feature already exists, improve it instead of rebuilding it.

---

# TECHNOLOGY

Always use:

- Next.js 15 App Router
- React Server Components
- Server Actions
- Prisma
- PostgreSQL (Supabase)
- TypeScript
- Zod
- shadcn/ui

Do not introduce unnecessary libraries.

---

# DATABASE

Prisma is the single source of truth.

Never duplicate database logic.

Never create raw SQL unless specifically requested.

Never modify Prisma schema unless required for the requested feature.

Never delete existing migrations.

---

# AUTHENTICATION

Authentication is already implemented.

Do NOT:

- replace auth
- change auth flow
- change middleware/proxy
- replace session handling
- introduce another auth library

Always integrate with the existing authentication.

---

# LAYOUT

Do NOT modify:

- dashboard
- sidebar
- header
- navigation
- theme
- spacing
- typography

unless explicitly requested.

---

# UI LANGUAGE

User Interface:

Serbian (latinica)

Source code:

English

Never mix languages.

---

# DESIGN

Follow existing design.

Use only existing design language.

No redesigns.

No random color changes.

No random spacing changes.

No different button styles.

Everything must look native to the project.

---

# COMPONENTS

Prefer existing components.

Reuse before creating new ones.

Use shadcn/ui.

Keep components small.

Keep components reusable.

---

# CRUD

Use:

Server Components

+

Server Actions

Do NOT create REST endpoints for internal CRUD operations.

---

# VALIDATION

Always use Zod.

Validate:

- server
- forms

Return clear validation errors.

---

# ERROR HANDLING

Always implement:

- loading state
- empty state
- error state

Never leave blank screens.

---

# TABLES

Every data table should support:

- search
- pagination
- sorting (when appropriate)

---

# FORMS

Forms must have:

- validation
- loading indicator
- success toast
- error toast

---

# DELETE

Never delete immediately.

Always show confirmation dialog.

---

# PERFORMANCE

Prefer Server Components.

Minimize client components.

Avoid unnecessary renders.

Avoid duplicated queries.

---

# CODE QUALITY

No duplicated code.

No large files.

Split logic into reusable modules.

Strong typing everywhere.

No "any".

---

# FILE MODIFICATIONS

Never rename files unless required.

Never move folders unless required.

Never delete existing code without reason.

Modify the minimum amount necessary.

---

# WHEN IMPLEMENTING A NEW MODULE

Only implement the requested module.

Do not refactor unrelated parts of the project.

Do not improve other modules unless explicitly requested.

---

# BUSINESS CONTEXT

This software is built specifically for a catering company.

Future modules include:

- Clients
- Events
- Offers
- Advance invoices
- Invoices
- Employees
- Recipes
- Inventory
- Purchasing
- Production
- Vehicles
- Reports

Every implementation should be compatible with future expansion.

---

# FINAL GOAL

The result should always feel like a professional ERP system.

Consistency is more important than creativity.

Maintainability is more important than cleverness.

Never sacrifice architecture for speed.