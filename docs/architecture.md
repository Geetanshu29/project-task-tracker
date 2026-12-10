# Architecture

## Moving pieces and communication

- **Frontend:** Next.js 16 App Router with TypeScript. It renders the dashboard, projects, tasks, task details, board, team, reports, alerts and settings pages.
- **Authentication:** Supabase Auth provides email/password authentication and session handling.
- **Database and access control:** Supabase Postgres stores application data. Row Level Security (RLS) policies and SQL helper functions are used to restrict reads and writes.
- **Hosting:** Vercel hosts the Next.js application. The Vercel project uses `frontend` as its root directory and reads the Supabase URL and publishable key from environment variables.

The browser communicates with Supabase through the Supabase JavaScript client and the SSR client. There is no separate Express/Node API service in this implementation.

## Where each piece runs

- Next.js application: Vercel.
- Authentication and Postgres database: Supabase.
- Local development: Next.js development server started from `frontend/`.

## Representative request: opening a task list

1. The user signs in through the login page.
2. Supabase Auth establishes the user's session.
3. The user opens `/tasks`.
4. The page requests task data from Supabase using the configured Supabase client.
5. Supabase evaluates the database RLS policies for the authenticated user.
6. The page renders the records returned by Supabase. Subsequent task actions make further database requests and are subject to the applicable policies.

## What was deliberately not built

The current implementation does not include a separate backend API, email notifications, time tracking, saved views, @-mentions, or drag-and-drop board interactions. The board uses status controls instead. The full server-side search/filter/sort/pagination flow, per-task bulk-action results, filtered CSV export, strict lifecycle enforcement, complete immutable event coverage, and all alert reappearance edge cases are not yet verified as complete. These are recorded as gaps rather than being presented as finished features.
