"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Settings,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  Clock,
  CircleCheck,
  CircleAlert,
  Menu,
  KanbanSquare,
  BarChart3,
  LogOut,
  Loader2,
} from "lucide-react";

type Project = {
  id: string;
  name: string;
  is_archived: boolean;
};

type Task = {
  id: string;
  title: string;
  project_id: string;
  status: string;
  priority: string;
  due_date: string | null;
  created_at: string;
};

type Assignment = {
  task_id: string;
  user_id: string;
};

type Member = {
  id: string;
  full_name: string;
};

export default function Home() {
  const router = useRouter();
  const supabase = createClient();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
const [members, setMembers] = useState<Member[]>([]);
  const [userName, setUserName] = useState("Admin");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [today, setToday] = useState("");

 useEffect(() => {
  setToday(new Date().toISOString().split("T")[0]);
  loadDashboard();
}, []);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      router.push("/login");
      return;
    }

    setUserName(
      auth.user.user_metadata?.full_name ||
      auth.user.email?.split("@")[0] ||
      "Admin"
    );

const [
  taskResult,
  projectResult,
  assignmentResult,
  memberResult,
] = await Promise.all([
  supabase
    .from("tasks")
    .select("id,title,project_id,status,priority,due_date,created_at")
    .order("created_at", { ascending: false }),

  supabase
    .from("projects")
    .select("id,name,is_archived"),

  supabase
    .from("task_assignees")
    .select("task_id,user_id"),

  supabase
    .from("profiles")
    .select("id,full_name"),
]);

    if (taskResult.error) setError(taskResult.error.message);
    else setTasks(taskResult.data || []);

    if (projectResult.error) setError(projectResult.error.message);
    else setProjects(projectResult.data || []);
    
    if (assignmentResult.error) setError(assignmentResult.error.message);
    else setAssignments(assignmentResult.data || []);

    if (memberResult.error) setError(memberResult.error.message);
    else setMembers(memberResult.data || []);

    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }


  const completed = tasks.filter((t) => t.status === "done").length;
  const inProgress = tasks.filter((t) => t.status === "in_progress").length;
  const overdue = tasks.filter(
    (t) => t.due_date && t.due_date < today && t.status !== "done"
  ).length;

  const activeProjects = projects.filter((p) => !p.is_archived).length;

  const stats = [
    {
      title: "Active Projects",
      value: activeProjects,
      icon: FolderKanban,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      icon: CheckSquare,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Completed Tasks",
      value: completed,
      icon: CircleCheck,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Overdue Tasks",
      value: overdue,
      icon: CircleAlert,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  const completionRate = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const assigneeBreakdown = members.map((member) => ({
  name: member.full_name || "Unnamed",
  tasks: assignments.filter(
    (assignment) => assignment.user_id === member.id
  ).length,
}));

const weeklyActivity = Array.from({ length: 8 }, (_, index) => {
  const start = today
  ? new Date(`${today}T00:00:00`)
  : new Date("2000-01-01T00:00:00");
  start.setDate(start.getDate() - (7 * (7 - index) + start.getDay()));
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 7);

  return {
    week: `Week ${index + 1}`,
    tasks: tasks.filter((task) => {
      const date = new Date(task.created_at);
      return date >= start && date < end;
    }).length,
  };
});

  const navigation = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Projects", href: "/projects", icon: FolderKanban },
    { label: "My Tasks", href: "/tasks", icon: CheckSquare },
    { label: "Kanban Board", href: "/board", icon: KanbanSquare },
    { label: "Team", href: "/team", icon: Users },
    { label: "Reports", href: "/reports", icon: BarChart3 },
    { label: "Alerts", href: "/alerts", icon: Bell },
  ];

  const filteredTasks = tasks.filter((task) => {
    const project = projects.find((p) => p.id === task.project_id);

    return (
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      project?.name.toLowerCase().includes(search.toLowerCase())
    );
  });

  function statusLabel(status: string) {
    const labels: Record<string, string> = {
      backlog: "Backlog",
      in_progress: "In Progress",
      in_review: "In Review",
      done: "Completed",
      blocked: "Blocked",
    };

    return labels[status] || status;
  }

  function priorityStyle(priority: string) {
    const styles: Record<string, string> = {
      urgent: "bg-red-100 text-red-700",
      high: "bg-orange-100 text-orange-700",
      medium: "bg-amber-100 text-amber-700",
      low: "bg-slate-100 text-slate-600",
    };

    return styles[priority] || styles.low;
  }

  function statusStyle(status: string) {
    const styles: Record<string, string> = {
      done: "bg-emerald-50 text-emerald-700",
      in_progress: "bg-indigo-50 text-indigo-700",
      in_review: "bg-amber-50 text-amber-700",
      backlog: "bg-slate-100 text-slate-600",
      blocked: "bg-red-50 text-red-700",
    };

    return styles[status] || styles.backlog;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex">

      {/* SIDEBAR */}

      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col fixed h-screen z-20">

        <div className="h-20 flex items-center px-7 border-b border-slate-100">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
            T
          </div>
          <span className="ml-3 text-xl font-bold tracking-tight">
            TaskFlow
          </span>
        </div>

        <div className="px-5 py-7 flex-1">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = item.href === "/";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition ${
                    active
                      ? "bg-indigo-50 text-indigo-700 font-semibold"
                      : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="px-5 pb-7">
          <Link
            href="/settings"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50"
          >
            <Settings size={19} />
            Settings
          </Link>

          <div className="mt-5 p-4 bg-slate-50 rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{userName}</p>
              <p className="text-xs text-slate-400">Workspace Member</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="mt-4 flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 w-full"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="flex-1 lg:ml-64">

        {/* HEADER */}

        <header className="h-20 bg-white border-b border-slate-200 px-5 md:px-9 flex items-center justify-between sticky top-0 z-10">

          <div className="flex items-center gap-3">
            <Menu className="lg:hidden" />

            <div>
              <h1 className="text-xl font-bold">Dashboard</h1>
              <p className="text-xs text-slate-400">
                Workspace / Overview
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">

            <div className="hidden md:flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-64">
              <Search size={17} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className="bg-transparent outline-none ml-2 text-sm w-full"
              />
            </div>

            <Link
              href="/alerts"
              className="relative p-2 rounded-xl hover:bg-slate-100"
            >
              <Bell size={20} />
              {overdue > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </Link>

            <button
              onClick={handleLogout}
              className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm"
              title="Logout"
            >
              {userName.charAt(0).toUpperCase()}
            </button>

          </div>
        </header>

        {/* DASHBOARD BODY */}

        <div className="p-5 md:p-9 max-w-[1600px] mx-auto">

          {/* WELCOME */}

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

            <div>
              <h2 className="text-2xl font-bold">
                Welcome, {userName}! 👋
              </h2>

              <p className="text-slate-500 text-sm mt-1">
                Here's what's happening with your projects today.
              </p>
            </div>

            <Link
              href="/tasks"
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl text-sm font-semibold"
            >
              <Plus size={18} />
              Create New Task
            </Link>

          </div>

          {error && (
            <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 mb-6">
              {error}
            </div>
          )}

          {/* KPI CARDS */}

          {loading ? (
            <div className="flex justify-center p-16">
              <Loader2 className="animate-spin text-indigo-600" size={32} />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-500 font-medium">
                          {stat.title}
                        </span>

                        <div className={`p-2.5 ${stat.bg} rounded-xl ${stat.color}`}>
                          <Icon size={20} />
                        </div>
                      </div>

                      <h3 className="text-3xl font-bold mt-5">
                        {stat.value}
                      </h3>

                      <p className="text-xs text-slate-400 mt-2">
                        Live database data
                      </p>
                    </div>
                  );
                })}

              </div>

              {/* TASK OVERVIEW */}

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

                <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="font-bold text-lg">Task Completion</h3>
                      <p className="text-sm text-slate-400 mt-1">
                        Overall project task progress
                      </p>
                    </div>

                    <span className="text-2xl font-bold text-indigo-600">
                      {completionRate}%
                    </span>
                  </div>

                  <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all"
                      style={{ width: `${completionRate}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4 mt-8">
                    <div>
                      <p className="text-2xl font-bold">{completed}</p>
                      <p className="text-xs text-slate-500 mt-1">Completed</p>
                    </div>

                    <div>
                      <p className="text-2xl font-bold">{inProgress}</p>
                      <p className="text-xs text-slate-500 mt-1">In Progress</p>
                    </div>

                    <div>
                      <p className="text-2xl font-bold">
                        {tasks.filter((t) => t.status === "backlog").length}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">Backlog</p>
                    </div>
                  </div>

                </div>

                {/* QUICK LINKS */}

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="font-bold text-lg mb-5">Quick Access</h3>

                  <div className="space-y-3">
                    {[
                      { label: "Kanban Board", href: "/board", icon: KanbanSquare },
                      { label: "Team Management", href: "/team", icon: Users },
                      { label: "Reports & Analytics", href: "/reports", icon: BarChart3 },
                      { label: "Notifications", href: "/alerts", icon: Bell },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 transition"
                        >
                          <span className="flex items-center gap-3 text-sm font-medium">
                            <Icon size={18} className="text-indigo-600" />
                            {item.label}
                          </span>
                          <ArrowUpRight size={16} className="text-slate-400" />
                        </Link>
                      );
                    })}
                  </div>
                </div>

              </div>
              {/* ASSIGNEE & WEEKLY ACTIVITY */}

<div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">

  {/* ASSIGNEE BREAKDOWN */}
  <div className="bg-white rounded-2xl border p-6 shadow-sm">
    <h3 className="font-bold text-lg mb-5">
      Tasks by Assignee
    </h3>

    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={assigneeBreakdown}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="tasks" fill="#4f46e5" />
      </BarChart>
    </ResponsiveContainer>
  </div>

  {/* WEEKLY ACTIVITY */}
  <div className="bg-white rounded-2xl border p-6 shadow-sm">
    <h3 className="font-bold text-lg mb-5">
      Task Activity – Last 8 Weeks
    </h3>

    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={weeklyActivity}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="week" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="tasks" fill="#0d9488" />
      </BarChart>
    </ResponsiveContainer>
  </div>

</div>

              {/* RECENT TASKS */}

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

                <div className="p-6 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg">Recent Tasks</h3>
                    <p className="text-sm text-slate-400 mt-1">
                      Latest tasks from your workspace
                    </p>
                  </div>

                  <Link
                    href="/tasks"
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    View All
                  </Link>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">

                    <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                      <tr>
                        <th className="px-6 py-4">Task Name</th>
                        <th className="px-6 py-4">Project</th>
                        <th className="px-6 py-4">Priority</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Due Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredTasks.slice(0, 7).map((task) => {
                        const project = projects.find(
                          (p) => p.id === task.project_id
                        );

                        return (
                          <tr
                            key={task.id}
                            className="border-t border-slate-100 hover:bg-slate-50"
                          >
                            <td className="px-6 py-5 text-sm font-semibold whitespace-nowrap">
                              <Link
                                href={`/tasks/${task.id}`}
                                className="text-indigo-600 hover:underline"
                              >
                                {task.title}
                              </Link>
                            </td>

                            <td className="px-6 py-5 text-sm text-slate-500 whitespace-nowrap">
                              {project?.name || "—"}
                            </td>

                            <td className="px-6 py-5">
                              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${priorityStyle(task.priority)}`}>
                                {task.priority}
                              </span>
                            </td>

                            <td className="px-6 py-5">
                              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${statusStyle(task.status)}`}>
                                {statusLabel(task.status)}
                              </span>
                            </td>

                            <td className="px-6 py-5 text-sm text-slate-500 whitespace-nowrap">
                              <span className="flex items-center gap-2">
                                <Clock size={14} />
                                {task.due_date || "Not set"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {filteredTasks.length === 0 && (
                        <tr>
                          <td colSpan={5} className="text-center py-12 text-slate-400">
                            No tasks found. Create your first task!
                          </td>
                        </tr>
                      )}

                    </tbody>
                  </table>
                </div>
              </div>

            </>
          )}

          <p className="text-center text-xs text-slate-400 mt-8">
            © 2026 TaskFlow. All rights reserved.
          </p>

        </div>
      </main>
    </div>
  );
}