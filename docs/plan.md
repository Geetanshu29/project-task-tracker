# Plan

## How the work was split into sessions

The work was completed in several practical blocks rather than a perfectly time-boxed schedule:

1. **Project setup:** inspected the starter repository, set up the Next.js frontend, installed required libraries, and connected Supabase.
2. **Database foundation:** created the application tables, relationships, helper functions, and RLS policies.
3. **Authentication and core UI:** built the login flow and the main application pages.
4. **Core workflows:** implemented project management, task listing and editing, task details, comments, dependencies, and a board view.
5. **Demo data:** added sample projects, tasks, assignments, comments, dependencies, and activity records.
6. **Deployment and documentation:** configured Vercel, added Supabase environment variables, deployed the app, and prepared the required documentation.

## Build order and reasoning

The database and authentication foundation came first because the project, task, and user workflows depend on them. Project management was built before task workflows because tasks belong to projects. Task details followed the task list so comments, dependencies, and history had a task context. Demo data and deployment came after the application could build.

## Estimates versus actual time

The assignment suggested roughly 12 hours across a week. I did not maintain reliable per-session time tracking, so I cannot provide an honest estimated-versus-actual breakdown by feature. The work took multiple focused sessions and included additional time debugging database policies, frontend routing, and deployment configuration.

## What was cut or remains incomplete

The deployed app and the core project/task screens are in place, but the following assignment requirements remain incomplete or need verification: manager/member role semantics (the current database role values are `admin` and `member`), strict server-enforced task lifecycle transitions and dependency blocking, project membership cleanup of task assignments, server-side task search/filter/sort/pagination with total counts, bulk actions with per-task success/rejection results, filtered CSV export, full dashboard metrics and eight-week completion chart, complete immutable history for every field and assignment event, and overdue-alert dismissal/reappearance behavior. These are prioritised ahead of optional stretch features.
