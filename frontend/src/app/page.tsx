"use client";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  CalendarDays,
  Settings,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  Clock,
  CircleCheck,
  CircleAlert,
  MoreHorizontal,
  Menu,
} from "lucide-react";

const tasks = [
  {
    title: "Design new landing page",
    project: "Website Redesign",
    priority: "High",
    status: "In Progress",
    date: "Today",
  },
  {
    title: "Update API documentation",
    project: "Backend Development",
    priority: "Medium",
    status: "Review",
    date: "Tomorrow",
  },
  {
    title: "Fix authentication bugs",
    project: "Mobile Application",
    priority: "High",
    status: "In Progress",
    date: "Dec 12",
  },
  {
    title: "Prepare sprint report",
    project: "Internal Operations",
    priority: "Low",
    status: "Completed",
    date: "Dec 13",
  },
];

const stats = [
  {
    title: "Total Projects",
    value: "24",
    change: "+12.5%",
    icon: FolderKanban,
  },
  {
    title: "Total Tasks",
    value: "156",
    change: "+8.2%",
    icon: CheckSquare,
  },
  {
    title: "Completed Tasks",
    value: "108",
    change: "+18.4%",
    icon: CircleCheck,
  },
  {
    title: "Overdue Tasks",
    value: "08",
    change: "-4.3%",
    icon: CircleAlert,
  },
];

const activity = [
  { day: "Mon", height: 45 },
  { day: "Tue", height: 70 },
  { day: "Wed", height: 55 },
  { day: "Thu", height: 90 },
  { day: "Fri", height: 65 },
  { day: "Sat", height: 80 },
  { day: "Sun", height: 40 },
];

export default function Home() {
    const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex">

      {/* SIDEBAR */}

      <aside className="hidden lg:flex w-64 bg-white border-r border-slate-200 flex-col fixed h-screen">

        <div className="h-20 flex items-center px-7 border-b border-slate-100">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
            T
          </div>
          <span className="ml-3 text-xl font-bold tracking-tight">
            TaskFlow
          </span>
        </div>

        <div className="px-5 py-7">

          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
            Workspace
          </p>

          <nav className="space-y-2">

            <a className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-50 text-indigo-700 font-semibold">
              <LayoutDashboard size={19} />
              Dashboard
            </a>

            <a className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50">
              <FolderKanban size={19} />
              Projects
            </a>

            <a className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50">
              <CheckSquare size={19} />
              My Tasks
            </a>

            <a className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50">
              <Users size={19} />
              Team
            </a>

            <a className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50">
              <CalendarDays size={19} />
              Calendar
            </a>

          </nav>
        </div>

        <div className="mt-auto px-5 pb-7">

          <a className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50">
            <Settings size={19} />
            Settings
          </a>

          <div className="mt-5 p-4 bg-slate-50 rounded-xl flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
              AM
            </div>

            <div>
              <p className="text-sm font-semibold">Admin </p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
          </div>

        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="flex-1 lg:ml-64">

        {/* HEADER */}

        <header className="h-20 bg-white border-b border-slate-200 px-5 md:px-9 flex items-center justify-between">

          <div className="flex items-center gap-3">
            <Menu className="lg:hidden" />

            <div>
              <h1 className="text-xl font-bold">Dashboard</h1>
              <p className="text-xs text-slate-400">
                Workspace / Overview
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">

            <div className="hidden md:flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-64">
              <Search size={17} className="text-slate-400" />
              <input
                placeholder="Search anything..."
                className="bg-transparent outline-none ml-2 text-sm w-full"
              />
            </div>

            <button className="relative p-2 rounded-xl hover:bg-slate-100">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            <button
  onClick={handleLogout}
  className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm hover:bg-indigo-200"
  title="Logout"
>
  AM
</button>

          </div>
        </header>

        {/* DASHBOARD BODY */}

        <div className="p-5 md:p-9 max-w-[1600px] mx-auto">

          {/* WELCOME */}

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">

            <div>
              <h2 className="text-2xl font-bold">
                Good morning, Admin ! 👋
              </h2>

              <p className="text-slate-500 text-sm mt-1">
                Here's what's happening with your projects today.
              </p>
            </div>

            <button className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-100">
              <Plus size={18} />
              Create New Task
            </button>

          </div>

          {/* KPI CARDS */}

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

                    <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600">
                      <Icon size={20} />
                    </div>

                  </div>

                  <div className="flex items-end justify-between mt-5">

                    <h3 className="text-3xl font-bold">
                      {stat.value}
                    </h3>

                    <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                      <ArrowUpRight size={14} />
                      {stat.change}
                    </span>

                  </div>

                  <p className="text-xs text-slate-400 mt-2">
                    Compared to last month
                  </p>

                </div>
              );
            })}

          </div>

          {/* CHART AND TASK DISTRIBUTION */}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">

            {/* WEEKLY ACTIVITY */}

            <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

              <div className="flex justify-between items-center mb-8">

                <div>
                  <h3 className="font-bold text-lg">
                    Weekly Activity
                  </h3>

                  <p className="text-sm text-slate-400 mt-1">
                    Your task completion overview
                  </p>
                </div>

                <button className="text-sm border border-slate-200 rounded-lg px-3 py-2 text-slate-500">
                  This Week
                </button>

              </div>

              <div className="flex items-end justify-between gap-4 h-48">

                {activity.map((item) => (

                  <div
                    key={item.day}
                    className="flex-1 flex flex-col items-center gap-3 h-full justify-end"
                  >

                    <div
                      className="w-full max-w-12 bg-indigo-100 hover:bg-indigo-500 rounded-t-lg transition-colors"
                      style={{ height: `${item.height}%` }}
                    />

                    <span className="text-xs text-slate-400">
                      {item.day}
                    </span>

                  </div>

                ))}

              </div>

            </div>

            {/* TASK DISTRIBUTION */}

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

              <h3 className="font-bold text-lg">
                Task Overview
              </h3>

              <p className="text-sm text-slate-400 mt-1 mb-7">
                Current task distribution
              </p>

              <div className="text-center mb-7">
                <h2 className="text-4xl font-bold">156</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Total Tasks
                </p>
              </div>

              {[
                { label: "Completed", value: "108", color: "bg-emerald-500", width: "69%" },
                { label: "In Progress", value: "32", color: "bg-indigo-500", width: "21%" },
                { label: "Pending", value: "16", color: "bg-amber-400", width: "10%" },
              ].map((item) => (

                <div key={item.label} className="mb-5">

                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-500">{item.label}</span>
                    <span className="font-semibold">{item.value}</span>
                  </div>

                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full`}
                      style={{ width: item.width }}
                    />
                  </div>

                </div>

              ))}

            </div>

          </div>

          {/* RECENT TASKS */}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

            <div className="p-6 flex justify-between items-center">

              <div>
                <h3 className="font-bold text-lg">
                  Recent Tasks
                </h3>

                <p className="text-sm text-slate-400 mt-1">
                  Track your latest project activities
                </p>
              </div>

              <button className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                View All
              </button>

            </div>

            <div className="overflow-x-auto">

              <table className="w-full text-left">

                <thead className="bg-slate-50 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Task Name</th>
                    <th className="px-6 py-4 font-semibold">Project</th>
                    <th className="px-6 py-4 font-semibold">Priority</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold">Due Date</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>

                <tbody>

                  {tasks.map((task) => (

                    <tr
                      key={task.title}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >

                      <td className="px-6 py-5 text-sm font-semibold whitespace-nowrap">
                        {task.title}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-500 whitespace-nowrap">
                        {task.project}
                      </td>

                      <td className="px-6 py-5">
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                          task.priority === "High"
                            ? "bg-red-50 text-red-600"
                            : task.priority === "Medium"
                            ? "bg-amber-50 text-amber-600"
                            : "bg-slate-100 text-slate-500"
                        }`}>
                          {task.priority}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                          task.status === "Completed"
                            ? "bg-emerald-50 text-emerald-600"
                            : task.status === "Review"
                            ? "bg-amber-50 text-amber-600"
                            : "bg-indigo-50 text-indigo-600"
                        }`}>
                          {task.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-500 whitespace-nowrap">
                        <span className="flex items-center gap-2">
                          <Clock size={14} />
                          {task.date}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <button className="text-slate-400 hover:text-slate-700">
                          <MoreHorizontal size={20} />
                        </button>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

          <p className="text-center text-xs text-slate-400 mt-8">
            © 2026 TaskFlow. All rights reserved.
          </p>

        </div>

      </main>

    </div>
  );
}