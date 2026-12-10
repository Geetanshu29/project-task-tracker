"use client";

import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { createClient } from "@/lib/supabase/client";
import { Download, Loader2, TrendingUp, ClipboardList, FolderKanban } from "lucide-react";

type Task = {
  id: string;
  title: string;
  status: string;
  priority: string;
  due_date: string | null;
  project_id: string;
};

type Project = {
  id: string;
  name: string;
  is_archived: boolean;
};

const STATUS_COLORS = ["#94a3b8", "#6366f1", "#f59e0b", "#10b981", "#ef4444"];

export default function ReportsPage() {
  const supabase = createClient();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState("");

 useEffect(() => {
  setToday(new Date().toISOString().split("T")[0]);
  loadReports();
}, []);


  async function loadReports() {
    setLoading(true);

    const [taskResult, projectResult] = await Promise.all([
      supabase
        .from("tasks")
        .select("id,title,status,priority,due_date,project_id"),
      supabase
        .from("projects")
        .select("id,name,is_archived"),
    ]);

    if (!taskResult.error) setTasks(taskResult.data || []);
    if (!projectResult.error) setProjects(projectResult.data || []);

    setLoading(false);
  }

  const statuses = [
    { key: "backlog", label: "Backlog" },
    { key: "in_progress", label: "In Progress" },
    { key: "in_review", label: "In Review" },
    { key: "done", label: "Completed" },
    { key: "blocked", label: "Blocked" },
  ];

  const statusData = statuses.map((status) => ({
    name: status.label,
    count: tasks.filter((task) => task.status === status.key).length,
  }));

  const priorityData = ["low", "medium", "high", "urgent"].map((priority) => ({
    name: priority.charAt(0).toUpperCase() + priority.slice(1),
    value: tasks.filter((task) => task.priority === priority).length,
  }));

  

  const completed = tasks.filter((task) => task.status === "done").length;
  const overdue = tasks.filter(
    (task) =>
      task.due_date &&
      task.due_date < today &&
      task.status !== "done"
  ).length;

  const activeProjects = projects.filter((project) => !project.is_archived).length;

  const completionRate =
    tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

  function exportCSV() {
    const headers = ["Task", "Project", "Status", "Priority", "Due Date"];

    const rows = tasks.map((task) => {
      const project = projects.find((p) => p.id === task.project_id);
      return [
        task.title,
        project?.name || "Unknown",
        task.status,
        task.priority,
        task.due_date || "",
      ];
    });

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "taskflow-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Reports & Analytics
            </h1>
            <p className="text-slate-500 mt-2">
              Track project performance and task progress.
            </p>
          </div>

          <button
            onClick={exportCSV}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-indigo-700"
          >
            <Download size={18} />
            Export CSV
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-7">
          <Metric
            title="Total Tasks"
            value={tasks.length}
            icon={<ClipboardList size={21} />}
          />
          <Metric
            title="Completed Tasks"
            value={completed}
            icon={<TrendingUp size={21} />}
          />
          <Metric
            title="Active Projects"
            value={activeProjects}
            icon={<FolderKanban size={21} />}
          />
          <Metric
            title="Overdue Tasks"
            value={overdue}
            icon={<ClipboardList size={21} />}
          />
        </div>

        <div className="bg-white border rounded-xl p-6 mb-7">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h2 className="font-bold text-slate-900">Task Completion Rate</h2>
              <p className="text-sm text-slate-500">Completed tasks vs total tasks</p>
            </div>
            <span className="text-2xl font-bold text-indigo-600">
              {completionRate}%
            </span>
          </div>

          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-7">
          <div className="bg-white border rounded-xl p-6">
            <h2 className="font-bold text-slate-900 mb-5">Tasks by Status</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border rounded-xl p-6">
            <h2 className="font-bold text-slate-900 mb-5">Tasks by Priority</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {priorityData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={["#94a3b8", "#6366f1", "#f59e0b", "#ef4444"][index]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-white border rounded-xl overflow-hidden">
          <div className="p-6 border-b">
            <h2 className="font-bold text-slate-900">Project Overview</h2>
          </div>

          {projects.length === 0 ? (
            <p className="p-8 text-center text-slate-500">No projects available.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="text-left p-4">Project</th>
                    <th className="text-center p-4">Total Tasks</th>
                    <th className="text-center p-4">Completed</th>
                    <th className="text-center p-4">Progress</th>
                    <th className="text-center p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {projects.map((project) => {
                    const projectTasks = tasks.filter(
                      (task) => task.project_id === project.id
                    );
                    const projectCompleted = projectTasks.filter(
                      (task) => task.status === "done"
                    ).length;
                    const progress = projectTasks.length
                      ? Math.round((projectCompleted / projectTasks.length) * 100)
                      : 0;

                    return (
                      <tr key={project.id}>
                        <td className="p-4 font-medium">{project.name}</td>
                        <td className="p-4 text-center">{projectTasks.length}</td>
                        <td className="p-4 text-center">{projectCompleted}</td>
                        <td className="p-4 text-center">{progress}%</td>
                        <td className="p-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-xs ${
                            project.is_archived
                              ? "bg-slate-100 text-slate-600"
                              : "bg-green-100 text-green-700"
                          }`}>
                            {project.is_archived ? "Archived" : "Active"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}

function Metric({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white border rounded-xl p-5">
      <div className="flex justify-between items-center text-slate-500">
        <span className="text-sm">{title}</span>
        {icon}
      </div>
      <p className="text-3xl font-bold text-slate-900 mt-3">{value}</p>
    </div>
  );
}