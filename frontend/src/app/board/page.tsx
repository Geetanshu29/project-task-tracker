"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Plus, RefreshCw, CalendarDays } from "lucide-react";

type Task = {
  id: string;
  title: string;
  description: string | null;
  project_id: string;
  status: string;
  priority: string;
  due_date: string | null;
};

type Project = {
  id: string;
  name: string;
};

const columns = [
  { id: "backlog", title: "Backlog", color: "border-slate-400" },
  { id: "in_progress", title: "In Progress", color: "border-blue-500" },
  { id: "in_review", title: "In Review", color: "border-purple-500" },
  { id: "done", title: "Done", color: "border-emerald-500" },
  { id: "blocked", title: "Blocked", color: "border-red-500" },
];

export default function BoardPage() {
  const supabase = createClient();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [projectFilter, setProjectFilter] = useState("all");

  useEffect(() => {
    loadBoard();
  }, []);

  async function loadBoard() {
    setLoading(true);

    const [taskResult, projectResult] = await Promise.all([
      supabase.from("tasks").select("*").order("created_at", {
        ascending: false,
      }),
      supabase
        .from("projects")
        .select("id,name")
        .eq("is_archived", false),
    ]);

    if (taskResult.error) {
      alert(taskResult.error.message);
    } else {
      setTasks(taskResult.data || []);
    }

    if (projectResult.error) {
      alert(projectResult.error.message);
    } else {
      setProjects(projectResult.data || []);
    }

    setLoading(false);
  }

  async function changeStatus(taskId: string, newStatus: string) {
    setUpdating(taskId);

    const { error } = await supabase
      .from("tasks")
      .update({ status: newStatus })
      .eq("id", taskId);

    if (error) {
      alert(error.message);
    } else {
      setTasks((previous) =>
        previous.map((task) =>
          task.id === taskId
            ? { ...task, status: newStatus }
            : task
        )
      );
    }

    setUpdating(null);
  }

  function getProjectName(id: string) {
    return projects.find((project) => project.id === id)?.name ||
      "Unknown Project";
  }

  function getPriorityStyle(priority: string) {
    const styles: Record<string, string> = {
      low: "bg-slate-100 text-slate-600",
      medium: "bg-blue-100 text-blue-700",
      high: "bg-orange-100 text-orange-700",
      urgent: "bg-red-100 text-red-700",
    };

    return styles[priority] || styles.medium;
  }

  const visibleTasks =
    projectFilter === "all"
      ? tasks
      : tasks.filter((task) => task.project_id === projectFilter);

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-[1600px] mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Kanban Board
            </h1>
            <p className="text-slate-500 mt-2">
              Visualize and manage your team's workflow.
            </p>
          </div>

          <div className="flex gap-3">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="border border-slate-200 bg-white rounded-xl px-4 py-3"
            >
              <option value="all">All Projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            <button
              onClick={loadBoard}
              className="bg-white border rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-100"
              title="Refresh board"
            >
              <RefreshCw size={19} />
            </button>

            <a
              href="/tasks"
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-3 flex items-center gap-2 font-semibold"
            >
              <Plus size={19} />
              Tasks
            </a>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-7">
          {columns.map((column) => (
            <div
              key={column.id}
              className="bg-white border border-slate-200 rounded-xl p-4"
            >
              <p className="text-sm text-slate-500">
                {column.title}
              </p>
              <p className="text-2xl font-bold mt-2 text-slate-900">
                {visibleTasks.filter(
                  (task) => task.status === column.id
                ).length}
              </p>
            </div>
          ))}
        </div>

        {/* Kanban Columns */}
        {loading ? (
          <div className="text-center py-20 text-slate-500">
            Loading board...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5 items-start">
            {columns.map((column) => {
              const columnTasks = visibleTasks.filter(
                (task) => task.status === column.id
              );

              return (
                <section
                  key={column.id}
                  className="bg-slate-100 rounded-2xl p-3 min-h-[450px]"
                >
                  <div className={`flex items-center justify-between border-t-4 ${column.color} bg-white rounded-xl p-4 mb-4`}>
                    <h2 className="font-bold text-slate-800">
                      {column.title}
                    </h2>

                    <span className="bg-slate-100 text-slate-600 text-xs font-bold rounded-full px-3 py-1">
                      {columnTasks.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {columnTasks.map((task) => (
                      <article
                        key={task.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-semibold text-slate-800 text-sm">
                            {task.title}
                          </h3>

                          <span className="text-xs text-slate-400">
                            #{task.id.slice(0, 5)}
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                          {task.description || "No description"}
                        </p>

                        <p className="text-xs text-indigo-600 font-medium mt-3">
                          {getProjectName(task.project_id)}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mt-3">
                          <span
                            className={`text-xs font-semibold px-2 py-1 rounded-full ${getPriorityStyle(task.priority)}`}
                          >
                            {task.priority}
                          </span>

                          {task.due_date && (
                            <span className="flex items-center gap-1 text-xs text-slate-500">
                              <CalendarDays size={13} />
                              {new Date(
                                task.due_date
                              ).toLocaleDateString()}
                            </span>
                          )}
                        </div>

                        <div className="mt-4">
                          <label className="text-xs text-slate-500 block mb-1">
                            Move task
                          </label>

                          <select
                            value={task.status}
                            disabled={updating === task.id}
                            onChange={(e) =>
                              changeStatus(task.id, e.target.value)
                            }
                            className="w-full text-xs border border-slate-200 rounded-lg p-2 bg-slate-50 disabled:opacity-50"
                          >
                            {columns.map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    ))}

                    {columnTasks.length === 0 && (
                      <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center">
                        <p className="text-xs text-slate-400">
                          No tasks here
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}

      </div>
    </main>
  );
}