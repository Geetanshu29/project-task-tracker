# AI prompts

AI assistance was used during implementation for setup guidance, SQL/schema work, debugging, deployment configuration, and documentation. The entries below describe the prompts used in the order of the work. Some are concise reconstructions of the actual requests rather than a verbatim export of every chat message.

## Project setup and database design

### Prompt

“Help me build this Project & Task Tracking Management System assignment step by step using Next.js, Supabase and TypeScript. Keep the steps small and follow the assignment requirements.”

### What you got

A staged setup plan covering the frontend, Supabase clients, schema, authentication, RLS, and application pages.

### What you corrected

The initial scope was too broad at points. I asked for smaller, direct steps and brought the work back to the assignment's required features rather than adding optional features.

## Supabase schema and permissions

### Prompt

“Help me create the required Supabase tables and RLS policies for projects, tasks, members, assignees, dependencies, comments and history. Give me one SQL step at a time.”

### What you got

SQL table definitions, helper functions, and policies for project membership, ownership, task assignment, and admin access.

### What you corrected

The role vocabulary in the database became `admin`/`member`, while the brief requires `manager`/`member`. This mismatch was identified and documented; it must be corrected before the role requirement can be marked complete. Policies also need testing with separate manager and member accounts, not only the current admin account.

## Frontend debugging

### Prompt

“I pasted the task details page code into the wrong file. Help me restore the tasks list page without losing the task details route.”

### What you got

A Git restore command to restore the committed tasks list page from `HEAD`.

### What you corrected

The task details code had been placed in the wrong route file. The list page was restored from Git, and the details route was kept separate.

## Deployment

### Prompt

“My Vercel deployment is showing 404. My Next.js app is inside the `frontend` folder. Tell me exactly which Vercel settings and environment variables to set, step by step.”

### What you got

Guidance to set the Vercel root directory to `frontend`, select the Next.js framework preset, use the build/install commands, and add the Supabase URL and publishable key as production environment variables.

### What you corrected

The first deployment configuration used the `Other` framework preset and the site returned 404. The framework preset was changed to `Next.js`; the deployment then reached the `Ready` state and the login page preview appeared.

## An output that was wrong and how it was handled

### Prompt

“Help me fix the task details page / tasks page issue.”

### What you got

A code placement direction that resulted in task-details page code being pasted into the tasks list page.

### What you corrected

That was the wrong file for the details component. I restored `src/app/tasks/page.tsx` from the last Git commit and kept the dynamic details route under `src/app/tasks/[id]/page.tsx`. I checked the route separation rather than accepting the misplaced code.
