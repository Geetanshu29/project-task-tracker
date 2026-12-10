"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  MessageSquare,
  GitBranch,
  Clock,
  Send,
  Loader2,
  Plus,
  CalendarDays,
} from "lucide-react";

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  project_id: string;
};

type Comment = {
  id: string;
  body: string;
  user_id: string;
  created_at: string;
};

type Dependency = {
  id: string;
  title: string;
  status: string;
};

type History = {
  id: string;
  event_type: string;
  field_name: string | null;
  old_value: unknown;
  new_value: unknown;
  created_at: string;
};

export default function TaskDetailsPage() {
  const supabase = createClient();

  const [taskId, setTaskId] = useState("");
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [history, setHistory] = useState<History[]>([]);
  const [availableTasks, setAvailableTasks] = useState<Task[]>([]);
  const [comment, setComment] = useState("");
  const [dependencyId, setDependencyId] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const id = window.location.pathname.split("/").pop() || "";
    setTaskId(id);
  }, []);

  useEffect(() => {
    if (taskId) {
      loadDetails();
    }
  }, [taskId]);

  async function loadDetails() {
    setLoading(true);
    setError("");

    const { data: auth } = await supabase.auth.getUser();
    setUserId(auth.user?.id || "");

    const { data: taskData, error: taskError } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", taskId)
      .single();

    if (taskError || !taskData) {
      setError(taskError?.message || "Task not found.");
      setLoading(false);
      return;
    }

    setTask(taskData);

    const [
      commentResult,
      dependencyResult,
      historyResult,
      availableResult,
    ] = await Promise.all([
      supabase
        .from("comments")
        .select("*")
        .eq("task_id", taskId)
        .order("created_at", { ascending: false }),

      supabase
        .from("task_dependencies")
        .select("depends_on_task_id")
        .eq("task_id", taskId),

      supabase
        .from("task_history")
        .select("*")
        .eq("task_id", taskId)
        .order("created_at", { ascending: false }),

      supabase
        .from("tasks")
        .select("*")
        .eq("project_id", taskData.project_id)
        .neq("id", taskId),
    ]);

    if (commentResult.error) {
      setError(commentResult.error.message);
    } else {
      setComments(commentResult.data || []);
    }

    if (historyResult.error) {
      setError(historyResult.error.message);
    } else {
      setHistory(historyResult.data || []);
    }

    const dependencyIds = (dependencyResult.data || []).map(
      (item) => item.depends_on_task_id
    );

    if (dependencyIds.length > 0) {
      const { data } = await supabase
        .from("tasks")
        .select("id,title,status")
        .in("id", dependencyIds);

      setDependencies(data || []);
    } else {
      setDependencies([]);
    }

    setAvailableTasks(
      (availableResult.data || []).filter(
        (item) => !dependencyIds.includes(item.id)
      )
    );

    setLoading(false);
  }

  async function addComment(e: React.FormEvent) {
    e.preventDefault();

    if (!comment.trim() || !userId) return;

    setSaving(true);

    const { error } = await supabase.from("comments").insert({
      task_id: taskId,
      user_id: userId,
      body: comment.trim(),
    });

    if (error) {
      alert(error.message);
    } else {
      setComment("");
      await loadDetails();
    }

    setSaving(false);
  }

  async function addDependency() {
    if (!dependencyId || !task) return;

    setSaving(true);

    const { error } = await supabase.from("task_dependencies").insert({
      task_id: taskId,
      depends_on_task_id: dependencyId,
      project_id: task.project_id,
    });

    if (error) {
      alert(error.message);
    } else {
      setDependencyId("");
      await loadDetails();
    }

    setSaving(false);
  }

  async function removeDependency(id: string) {
    if (!confirm("Remove this dependency?")) return;

    const { error } = await supabase
      .from("task_dependencies")
      .delete()
      .eq("task_id", taskId)
      .eq("depends_on_task_id", id);

    if (error) {
      alert(error.message);
    } else {
      await loadDetails();
    }
  }

  async function updateStatus(newStatus: string) {
    if (!task || !userId) return;

    const oldStatus = task.status;
    if (oldStatus === newStatus) return;

    setSaving(true);

    const { error } = await supabase
      .from("tasks")
      .update({ status: newStatus })
      .eq("id", taskId);

    if (error) {
      alert(error.message);
      setSaving(false);
      return;
    }

    const { error: historyError } = await supabase
      .from("task_history")
      .insert({
        task_id: taskId,
        actor_id: userId,
        event_type: "status_changed",
        field_name: "status",
        old_value: oldStatus,
        new_value: newStatus,
      });

    if (historyError) {
      console.error("History update failed:", historyError.message);
    }

    await loadDetails();
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-slate-50 p-10">
        <p className="text-red-600">
          {error || "Task not found."}
        </p>

        <Link
          href="/tasks"
          className="text-indigo-600 mt-4 inline-block"
        >
          Back to Tasks
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-5xl mx-auto">

        <Link
          href="/tasks"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-7"
        >
          <ArrowLeft size={18} />
          Back to Tasks
        </Link>

        <div className="bg-white border rounded-2xl p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row justify-between gap-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Task Details
              </span>

              <h1 className="text-3xl font-bold text-slate-900 mt-2">
                {task.title}
              </h1>

              <p className="text-slate-500 mt-3">
                {task.description || "No description provided."}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-sm text-slate-500">
                Priority: <strong>{task.priority}</strong>
              </span>

              <select
                value={task.status}
                onChange={(e) => updateStatus(e.target.value)}
                disabled={saving}
                className="border rounded-lg px-3 py-2"
              >
                <option value="backlog">Backlog</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="done">Done</option>
                <option value="blocked">Blocked</option>
              </select>

              {task.due_date && (
                <span className="text-sm text-slate-500 flex gap-2 items-center">
                  <CalendarDays size={16} />
                  Due: {task.due_date}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* COMMENTS */}

          <section className="bg-white border rounded-2xl p-6">
            <h2 className="font-bold text-lg flex items-center gap-2 mb-5">
              <MessageSquare size={19} />
              Comments ({comments.length})
            </h2>

            <form onSubmit={addComment} className="mb-6">
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment..."
                rows={3}
                className="w-full border rounded-xl p-3 resize-none"
                required
              />

              <button
                disabled={saving || !comment.trim()}
                className="mt-3 bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
              >
                <Send size={16} />
                Add Comment
              </button>
            </form>

            <div className="space-y-4">
              {comments.length === 0 && (
                <p className="text-sm text-slate-400">
                  No comments yet.
                </p>
              )}

              {comments.map((item) => (
                <div key={item.id} className="border-t pt-4">
                  <p className="text-sm text-slate-700">
                    {item.body}
                  </p>

                  <p className="text-xs text-slate-400 mt-2">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* DEPENDENCIES */}

          <section className="bg-white border rounded-2xl p-6">
            <h2 className="font-bold text-lg flex items-center gap-2 mb-5">
              <GitBranch size={19} />
              Dependencies ({dependencies.length})
            </h2>

            <div className="flex gap-2 mb-5">
              <select
                value={dependencyId}
                onChange={(e) => setDependencyId(e.target.value)}
                className="flex-1 border rounded-lg px-3 py-2 min-w-0"
              >
                <option value="">Select a task</option>

                {availableTasks.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>

              <button
                onClick={addDependency}
                disabled={!dependencyId || saving}
                className="bg-indigo-600 text-white px-3 rounded-lg disabled:opacity-50"
              >
                <Plus size={18} />
              </button>
            </div>

            <div className="space-y-3">
              {dependencies.length === 0 && (
                <p className="text-sm text-slate-400">
                  No dependencies added.
                </p>
              )}

              {dependencies.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center border rounded-xl p-3 gap-3"
                >
                  <div>
                    <p className="font-medium text-sm">
                      {item.title}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {item.status.replace("_", " ")}
                    </p>
                  </div>

                  <button
                    onClick={() => removeDependency(item.id)}
                    className="text-red-500 text-xs font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* ACTIVITY HISTORY */}

        <section className="bg-white border rounded-2xl p-6 mt-6">
          <h2 className="font-bold text-lg flex items-center gap-2 mb-5">
            <Clock size={19} />
            Activity History
          </h2>

          {history.length === 0 ? (
            <p className="text-sm text-slate-400">
              No activity recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 border-b pb-4"
                >
                  <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Clock size={16} />
                  </div>

                  <div>
                    <p className="font-medium text-sm text-slate-800">
                      {item.event_type.replaceAll("_", " ")}
                    </p>

                    {item.field_name && (
                      <p className="text-sm text-slate-500 mt-1">
                        {item.field_name}:{" "}
                        {String(item.old_value ?? "—")} →{" "}
                        {String(item.new_value ?? "—")}
                      </p>
                    )}

                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  )
}