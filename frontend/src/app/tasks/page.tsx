"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  project_id: string;
  created_at: string;
};

type Project = {
  id: string;
  name: string;
};

export default function TasksPage() {
  const supabase = createClient();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setLoading(true);
    setError("");

    const [taskResult, projectResult] = await Promise.all([
      supabase
        .from("tasks")
        .select(
          "id,title,description,status,priority,due_date,project_id,created_at"
        )
        .order("created_at", { ascending: false }),

      supabase.from("projects").select("id,name"),
    ]);

    if (taskResult.error) {
      setError(taskResult.error.message);
    } else {
      setTasks(taskResult.data || []);
    }

    if (projectResult.error) {
      setError(projectResult.error.message);
    } else {
      setProjects(projectResult.data || []);
    }

    setLoading(false);
  }

  async function updateStatus(taskId: string, status: string) {
    const { error } = await supabase
      .from("tasks")
      .update({ status })
      .eq("id", taskId);

    if (error) {
      alert(error.message);
      return;
    }

    setTasks((previous) =>
      previous.map((task) =>
        task.id === taskId ? { ...task, status } : task
      )
    );
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      (task.description || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "all" || task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  function projectName(projectId: string) {
    return projects.find((project) => project.id === projectId)?.name || "—";
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Tasks</h1>
            <p className="text-slate-500 mt-2">
              View, search and manage your workspace tasks.
            </p>
          </div>

          <Link
            href="/"
            className="bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border rounded-xl p-5">
            <p className="text-slate-500 text-sm">Total Tasks</p>
            <p className="text-3xl font-bold mt-2">{tasks.length}</p>
          </div>

          <div className="bg-white border rounded-xl p-5">
            <p className="text-slate-500 text-sm">Completed</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {tasks.filter((task) => task.status === "done").length}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5">
            <p className="text-slate-500 text-sm">In Progress</p>
            <p className="text-3xl font-bold text-indigo-600 mt-2">
              {tasks.filter((task) => task.status === "in_progress").length}
            </p>
          </div>
        </div>

        <div className="bg-white border rounded-xl p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="border rounded-lg px-4 py-3 w-full"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-lg px-4 py-3"
            >
              <option value="all">All Statuses</option>
              <option value="backlog">Backlog</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="done">Done</option>
              <option value="blocked">Blocked</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="border rounded-lg px-4 py-3"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

          </div>
        </div>

        <div className="bg-white border rounded-xl overflow-hidden">
          {loading ? (
            <p className="p-8 text-center text-slate-500">
              Loading tasks...
            </p>
          ) : error ? (
            <p className="p-8 text-center text-red-600">{error}</p>
          ) : filteredTasks.length === 0 ? (
            <p className="p-8 text-center text-slate-500">
              No tasks found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-sm">
                  <tr>
                    <th className="p-4">Task</th>
                    <th className="p-4">Project</th>
                    <th className="p-4">Priority</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Due Date</th>
                    <th className="p-4">Details</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTasks.map((task) => (
                    <tr key={task.id} className="border-t hover:bg-slate-50">
                      <td className="p-4">
                        <p className="font-semibold text-slate-800">
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          {task.description || "No description"}
                        </p>
                      </td>

                      <td className="p-4 text-sm">
                        {projectName(task.project_id)}
                      </td>

                      <td className="p-4 capitalize text-sm">
                        {task.priority}
                      </td>

                      <td className="p-4">
                        <select
                          value={task.status}
                          onChange={(e) =>
                            updateStatus(task.id, e.target.value)
                          }
                          className="border rounded-lg px-2 py-2 text-sm"
                        >
                          <option value="backlog">Backlog</option>
                          <option value="in_progress">In Progress</option>
                          <option value="in_review">In Review</option>
                          <option value="done">Done</option>
                          <option value="blocked">Blocked</option>
                        </select>
                      </td>

                      <td className="p-4 text-sm">
                        {task.due_date || "—"}
                      </td>

                      <td className="p-4">
                        <Link
                          href={`/tasks/${task.id}`}
                          className="text-indigo-600 font-semibold hover:underline"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </main>
  );
}