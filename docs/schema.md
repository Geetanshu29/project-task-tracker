# Schema

The database contains the following nine application tables. The descriptions below list the columns and their practical types. Confirm exact nullability/defaults and any additional columns against the live Supabase table definitions before changing the schema.

| Table | Columns and types |
|---|---|
| `profiles` | `id` UUID (references `auth.users`), `full_name` text, `email` text, `role` text, `avatar_url` text, `created_at` timestamp, `updated_at` timestamp |
| `projects` | `id` UUID, `project_key` varchar(50), `name` text, `description` text, `owner_id` UUID, `is_archived` boolean, `created_at` timestamp, `updated_at` timestamp |
| `project_members` | `project_id` UUID, `user_id` UUID; composite primary key |
| `tasks` | `id` UUID, `project_id` UUID, `title` text, `description` text, `status` text, `priority` text, `due_date` date, `blocked_from` text, `created_by` UUID, `created_at` timestamp, `updated_at` timestamp |
| `task_assignees` | `task_id` UUID, `user_id` UUID, `assigned_at` timestamp, `assigned_by` UUID; composite primary key |
| `task_dependencies` | `task_id` UUID, `depends_on_task_id` UUID, `project_id` UUID |
| `task_history` | `id` UUID, `task_id` UUID, `actor_id` UUID, `event_type` text, `field_name` text, `old_value` JSONB, `new_value` JSONB, `created_at` timestamp |
| `comments` | `id` UUID, `task_id` UUID, `user_id` UUID, `body` text, `created_at` timestamp |
| `alert_dismissals` | `id` UUID, `task_id` UUID, `user_id` UUID, `due_date_at_dismissal` date, `dismissed_at` timestamp |

## Relationships

- One project has many tasks: `projects` → `tasks`.
- Projects and profiles are many-to-many through `project_members`.
- Tasks and profiles are many-to-many through `task_assignees`.
- A task has many comments and many history records.
- Tasks can depend on other tasks through the self-referential `task_dependencies` table. The dependency rows also carry `project_id` so the relationship can be constrained to a project.
- `alert_dismissals` records a user's dismissal for a task and the due date at the time of dismissal.

## Database constraints versus application checks

Database constraints include primary and foreign keys, unique project keys, allowed task status and priority values, non-empty comment bodies, composite task/project dependency references, and a check preventing a task from depending on itself. RLS policies and SQL helper functions enforce access rules at the database boundary.

The frontend handles form input and user-facing validation. Client-side checks improve usability but are not a security boundary. Rules that must never be bypassed—especially role permissions, legal task transitions, and dependency checks—need trusted server/database enforcement. The full lifecycle rule set still needs end-to-end verification.

## Deliberate denormalisation

The core entities are kept relational and normalised. `task_history.old_value` and `new_value` use JSONB so one history table can record changes to different field types without adding a separate history column for every task field. `task_dependencies` repeats `project_id` to support composite foreign-key checks that keep dependencies within the same project.

## What would break first at 100x the data

The first pressure points would likely be broad task-list queries, dashboard aggregations, and history/timeline reads. They would need measured query plans, indexes on commonly filtered/joined columns (for example project, status, due date, assignee and task IDs), server-side pagination, and possibly pre-aggregated dashboard data. RLS predicates and indexes would need profiling under realistic concurrent usage. I have not load-tested the current database at 100x scale.
