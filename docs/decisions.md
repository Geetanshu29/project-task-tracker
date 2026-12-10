# Decisions

## Decision 1 — Use Next.js for the application

- **Chose:** Next.js App Router with TypeScript.
- **Rejected:** A separate frontend framework plus a separately maintained API server.
- **Why:** A single Next.js application was a practical way to build and deploy the interface within the available time. It also provides server-rendered routes and a clear route structure.

## Decision 2 — Use Supabase for authentication and data

- **Chose:** Supabase Auth and Postgres.
- **Rejected:** Building custom password authentication and managing a separate database service.
- **Why:** Authentication, relational data, and row-level security were available together, reducing infrastructure work.

## Decision 3 — Enforce data access with database RLS

- **Chose:** RLS policies supported by SQL helper functions for role, ownership, and project-membership checks.
- **Rejected:** Relying only on hiding buttons or pages in the frontend.
- **Why:** Frontend visibility is not authorization. Database policies provide an enforcement boundary for direct client requests as well.

## Decision 4 — Model project membership and task assignment as join tables

- **Chose:** Separate `project_members` and `task_assignees` tables.
- **Rejected:** Storing multiple user IDs in a text/JSON field on the project or task row.
- **Why:** Join tables preserve relational integrity and support many-to-many membership and assignment queries.

## Decision 5 — Keep task history in a separate append-oriented table

- **Chose:** `task_history` with actor, event type, field name, old/new JSONB values, and timestamp.
- **Rejected:** Keeping only the latest task values or overwriting a single activity field on the task.
- **Why:** A separate timeline can represent changes over time and identify who performed them. The current implementation still needs verification that every required mutation writes history and that history cannot be edited/deleted.

## Decision 6 — Revisit the role vocabulary

- **Chose initially:** The database role check constraint was changed to allow `admin` and `member`.
- **Rejected initially:** Keeping the assignment's exact `manager` and `member` role names.
- **Why initially:** `admin` was used as the privileged role label while setting up the first account and policies.
- **Later reversed:** This was identified as a mismatch with the brief, which explicitly asks for manager and regular member roles. The role vocabulary should be changed consistently to `manager` and `member` before claiming the role requirement is complete. This correction is still pending; the current schema uses `admin` and `member`.
