# TaskFlow — Project & Task Tracking Management System

A web-based project and task management application designed to help teams organize projects, manage tasks, track progress, collaborate, and monitor deadlines from one centralized dashboard.

# Demo credentials
Email: bhutianigeetanshu@gmail.com Password: Geet@200429

## Live Application

**Live Demo:** https://project-task-tracker-five.vercel.app

**GitHub Repository:** https://github.com/Geetanshu29/project-task-tracker

## Overview

TaskFlow provides a centralized workspace where teams can manage multiple projects, assign tasks, monitor task statuses, track deadlines, and maintain visibility into ongoing work.

The application uses Supabase for authentication and database management, with a Next.js frontend deployed on Vercel.

## Features

### 1. Authentication
- Email and password authentication.
- Supabase Auth integration.
- Protected application routes.

### 2. Project Management
- Create and view projects.
- Edit project information.
- Archive and restore projects.
- Organize tasks by project.

### 3. Task Management
- Create, edit, and delete tasks.
- Set task priorities.
- Assign tasks to users.
- Set due dates.
- Filter and search tasks.
- Update task statuses.

### 4. Kanban Board
- View tasks according to their status.
- Update task status through board controls.

### 5. Task Details & Collaboration
- View individual task details.
- Add comments.
- Manage task dependencies.
- View available task activity history.

### 6. Dashboard & Reports
- View project and task summaries.
- Monitor completed and ongoing tasks.
- View overdue tasks.
- Review team task assignments and activity.

### 7. Alerts
- Dedicated overdue-task alerts page.
- Alert dismissal functionality.

*Note: Some advanced assignment requirements, including complete server-side filtering and pagination, bulk operations, CSV export, strict lifecycle enforcement, and complete audit-history coverage, remain under development or require further verification.*

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | Next.js 16 |
| Programming Language | TypeScript |
| UI | React, Tailwind CSS, shadcn/ui |
| Icons | Lucide React |
| Charts | Recharts |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL |
| Database Security | Row Level Security (RLS) |
| Supabase Integration | Supabase JS, Supabase SSR |
| Form Validation | React Hook Form, Zod |
| Deployment | Vercel |
| Version Control | Git & GitHub |

## Database Structure

The application uses nine main database tables:

1. `profiles` — User profile and role information.
2. `projects` — Project details and ownership.
3. `project_members` — Project membership relationships.
4. `tasks` — Task details, priorities, statuses, and due dates.
5. `task_assignees` — Task-to-user assignments.
6. `task_dependencies` — Relationships between dependent tasks.
7. `task_history` — Task activity and change records.
8. `comments` — Comments associated with tasks.
9. `alert_dismissals` — Records of dismissed overdue alerts.

Supabase Row Level Security policies and SQL helper functions are used to control database access.

## Getting Started

### Prerequisites

- Node.js
- npm
- A Supabase account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Geetanshu29/project-task-tracker.git
```

### 2. Navigate to the Frontend

```bash
cd project-task-tracker/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file inside the `frontend` directory.

Add the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with your own Supabase project credentials.

Never commit actual credentials, passwords, or secret keys to GitHub.

### 5. Run the Development Server

```bash
npm run dev
```

Open the following address in your browser:

```text
http://localhost:3000
```

## Deployment

The application is deployed using Vercel.

- The GitHub repository is connected to Vercel.
- The frontend root directory is configured as `frontend`.
- Supabase environment variables are configured through Vercel project settings.
- Production deployments are generated from the connected GitHub repository.

## Project Structure

```text
project-task-tracker/
│
├── docs/
│   ├── architecture.md
│   ├── schema.md
│   ├── plan.md
│   ├── decisions.md
│   └── ai-prompts.md
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── login/
│   │   │   ├── projects/
│   │   │   ├── tasks/
│   │   │   ├── board/
│   │   │   ├── team/
│   │   │   ├── reports/
│   │   │   ├── alerts/
│   │   │   └── settings/
│   │   │
│   │   ├── lib/
│   │   │   └── supabase/
│   │   │
│   │   └── proxy.ts
│   │
│   ├── public/
│   ├── package.json
│   └── .env.local
│
├── SUBMISSION.md
└── README.md
```

## Documentation

Additional project documentation is available in the `docs/` directory:

- **Architecture:** Application architecture and request flow.
- **Schema:** Database tables, relationships, and constraints.
- **Plan:** Development approach and implementation plan.
- **Decisions:** Technical decisions and trade-offs.
- **AI Prompts:** AI-assisted development prompts and corrections.

## Future Improvements

- Complete manager/member role-based authorization.
- Strict server-side task lifecycle validation.
- Advanced server-side search, filtering, sorting, and pagination.
- Bulk task operations with individual result reporting.
- Filtered CSV export.
- Complete immutable activity history.
- Enhanced dashboard analytics and overdue alert handling.

## Author

Developed as part of the Project & Task Tracking Management System take-home assignment.