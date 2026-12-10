# Submission

# Demo credentials 
Email: bhutianigeetanshu@gmail.com
Password: Geet@200429

## Links

- **GitHub repository:** https://github.com/Geetanshu29/project-task-tracker
- **Live application:** https://project-task-tracker-five.vercel.app

## Notes for the reviewer

The application is deployed on Vercel and uses Supabase for authentication and Postgres. The frontend project root is `frontend`. The Supabase URL and publishable key are configured as Vercel environment variables and are not intended to be committed to the repository.

The app currently shows a login page. Demo data has been seeded in Supabase. A separate regular-member demo account and its credentials still need to be created and tested before reviewer access is complete.

## Demo credentials

| Role | Email | Password |
|------|-------|----------|
| Manager | TODO — create and verify a manager account after correcting the current `admin` role value to `manager` | Do not commit a real password in this file until a dedicated demo account has been created |
| Member | TODO — create and verify a member account | Do not commit a real password in this file until a dedicated demo account has been created |

## Stack

| Layer | What you used | Why |
|-------|---------------|-----|
| Frontend | Next.js 16, React, TypeScript, Tailwind CSS, shadcn/ui | Component-based application and App Router |
| Backend / application services | Supabase Auth, Supabase JavaScript and SSR clients, Postgres RLS | Managed authentication, database access, and database-level access policies |
| Database | Supabase Postgres | Relational data model for projects, tasks, users, assignments, dependencies, comments, and history |
| Hosting | Vercel | Free-tier deployment connected to the GitHub repository |

## Goal checklist

Statuses below are intentionally conservative. Do not mark a goal Done until it has been tested against the exact brief, including server-side enforcement.

| # | Goal | Status | Notes |
|---|------|--------|-------|
| 1 | Accounts and roles | Partial | Supabase login and RLS exist. Current roles are `admin`/`member`, not the required `manager`/`member`; separate-role testing is still needed. |
| 2 | Projects | Partial | Project create/edit/archive/restore UI exists. Verify manager-only server enforcement and member visibility with separate accounts. |
| 3 | Tasks inside projects | Partial | Task CRUD, task details, and dependency records/UI exist. Verify all required task operations and dependency rules. |
| 4 | Task lifecycle with rules | Partial | Status values and status controls exist. Strict legal-transition and unfinished-dependency rejection must be enforced and tested server-side. |
| 5 | Assignment | Partial | Multiple assignees are represented with a join table and demo assignments. Verify project-membership restrictions, unassignment on project removal, and cross-project “my tasks” behavior. |
| 6 | Finding things | Not done | Full server-side search, filters, sorting, pagination, and total-match count are not complete/verified. |
| 7 | Bulk actions and CSV | Not done | Per-task bulk success/rejection reporting and filtered CSV export are not complete/verified. |
| 8 | Dashboard | Partial | Dashboard page exists. Verify all four headline KPIs, status and assignee breakdowns, and the eight-week completion chart. |
| 9 | History and comments | Partial | Comments, dependency-related task details, and sample history records exist. Complete immutable history for every field and assignment event is not verified. |
| 10 | Overdue alerts | Partial | Alerts page and dismissal table exist. Verify assigned-user-only dismissal and reappearance after due-date changes. |

## How much time did you actually spend?

I did not track exact hours per session. The work was completed over multiple focused sessions, including setup, database work, frontend implementation, debugging, demo data, and deployment.

## What would you do next, with another 12 hours?

1. Correct the role vocabulary to `manager`/`member` and test RLS using two separate accounts.
2. Implement and test strict server-side task lifecycle and dependency validation.
3. Complete server-side task search, filters, sorting, pagination, bulk actions, and filtered CSV export.
4. Finish and verify dashboard metrics, immutable history coverage, and overdue-alert dismissal/reappearance.
5. Create dedicated demo accounts, verify the live deployment end to end, and update this file with working credentials.

## What are you least happy with in this codebase, and why?

The largest gap is that several required business rules are represented in the schema or interface but have not yet been verified end to end at the database/server boundary. The role naming also needs to match the brief exactly. I would prioritise correctness and automated tests for these rules over adding more UI features.
