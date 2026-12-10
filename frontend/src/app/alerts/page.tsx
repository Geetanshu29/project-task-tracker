"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Bell, AlertTriangle, Clock, Ban, CheckCircle2,
  Loader2, RefreshCw, CalendarDays,
} from "lucide-react";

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
};

type AlertItem = {
  id: string;
  type: "overdue" | "upcoming" | "blocked";
  title: string;
  description: string;
  taskId: string;
  dueDate: string | null;
};

export default function AlertsPage() {
  const supabase = createClient();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState<Date | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
  setToday(new Date());
  loadAlerts();
    }, []);

  async function loadAlerts() {
    setLoading(true);
    setError("");

    const { data: auth } = await supabase.auth.getUser();
    const uid = auth.user?.id || "";
    setUserId(uid);

    const [taskResult, projectResult, dismissalResult] = await Promise.all([
      supabase
        .from("tasks")
        .select("id,title,status,priority,due_date,project_id"),

      supabase.from("projects").select("id,name"),

      uid
        ? supabase
            .from("alert_dismissals")
            .select("task_id,due_date_at_dismissal")
            .eq("user_id", uid)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (taskResult.error) setError(taskResult.error.message);
    else setTasks(taskResult.data || []);

    if (projectResult.error) setError(projectResult.error.message);
    else setProjects(projectResult.data || []);

    if (dismissalResult.error) setError(dismissalResult.error.message);

    setDismissed(
      (dismissalResult.data || []).map(
        (item: { task_id: string; due_date_at_dismissal: string | null }) =>
          `${item.task_id}:${item.due_date_at_dismissal || ""}`
      )
    );

    setLoading(false);
  }

  const alerts: AlertItem[] = [];

  tasks.forEach((task) => {
    const project = projects.find((p) => p.id === task.project_id);
    const projectName = project?.name || "Unknown project";

    if (task.status === "blocked") {
      alerts.push({
        id: `blocked:${task.id}`,
        type: "blocked",
        title: task.title,
        description: `Blocked task in ${projectName}`,
        taskId: task.id,
        dueDate: task.due_date,
      });
    }
    if (task.due_date && task.status !== "done" && today) {
  const due = new Date(`${task.due_date}T00:00:00`);
  const currentDate = new Date(today);
  currentDate.setHours(0, 0, 0, 0);

  const daysUntilDue = Math.round(
    (due.getTime() - currentDate.getTime()) / 86400000
  );

  if (daysUntilDue < 0) {
    alerts.push({
      id: `overdue:${task.id}`,
      type: "overdue",
      title: task.title,
      description: `Overdue by ${Math.abs(daysUntilDue)} day(s) • ${projectName}`,
      taskId: task.id,
      dueDate: task.due_date,
    });
  } else if (daysUntilDue <= 3) {
    alerts.push({
      id: `upcoming:${task.id}`,
      type: "upcoming",
      title: task.title,
      description: daysUntilDue === 0
        ? `Due today • ${projectName}`
        : `Due in ${daysUntilDue} day(s) • ${projectName}`,
      taskId: task.id,
      dueDate: task.due_date,
    });
  }
}

 });

  const visibleAlerts = alerts.filter((alert) => {
    if (alert.type === "blocked") {
      return !dismissed.includes(`blocked:${alert.taskId}:`);
    }

    return !dismissed.includes(
      `${alert.taskId}:${alert.dueDate || ""}`
    );
  });

  async function dismissAlert(alert: AlertItem) {
    if (!userId) return;

    const { error } = await supabase.from("alert_dismissals").insert({
      task_id: alert.taskId,
      user_id: userId,
      due_date_at_dismissal: alert.type === "blocked" ? null : alert.dueDate,
    });

    if (error) {
      alertMessage(error.message);
      return;
    }

    await loadAlerts();
  }

  function alertMessage(message: string) {
    window.alert(message);
  }

  const overdueCount = visibleAlerts.filter((a) => a.type === "overdue").length;
  const upcomingCount = visibleAlerts.filter((a) => a.type === "upcoming").length;
  const blockedCount = visibleAlerts.filter((a) => a.type === "blocked").length;

  const config = {
    overdue: {
      label: "Overdue",
      icon: <AlertTriangle size={20} />,
      color: "border-red-200 bg-red-50 text-red-700",
    },
    upcoming: {
      label: "Upcoming",
      icon: <Clock size={20} />,
      color: "border-amber-200 bg-amber-50 text-amber-700",
    },
    blocked: {
      label: "Blocked",
      icon: <Ban size={20} />,
      color: "border-orange-200 bg-orange-50 text-orange-700",
    },
  };

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto">

        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Bell size={28} /> Notifications & Alerts
            </h1>
            <p className="text-slate-500 mt-2">
              Stay updated on deadlines and blocked tasks.
            </p>
          </div>

          <button
            onClick={loadAlerts}
            className="flex items-center gap-2 border bg-white px-4 py-3 rounded-xl font-medium"
          >
            <RefreshCw size={17} /> Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-7">
          <SummaryCard title="Overdue Tasks" count={overdueCount} icon={<AlertTriangle />} />
          <SummaryCard title="Upcoming Deadlines" count={upcomingCount} icon={<CalendarDays />} />
          <SummaryCard title="Blocked Tasks" count={blockedCount} icon={<Ban />} />
        </div>

        <div className="bg-white border rounded-2xl overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="font-bold text-lg">Active Alerts</h2>
            <span className="text-sm text-slate-500">
              {visibleAlerts.length} alerts
            </span>
          </div>

          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="animate-spin text-indigo-600" size={30} />
            </div>
          ) : visibleAlerts.length === 0 ? (
            <div className="p-14 text-center">
              <CheckCircle2 size={42} className="mx-auto text-green-500 mb-3" />
              <h3 className="font-semibold text-slate-800">All caught up!</h3>
              <p className="text-sm text-slate-500 mt-1">
                No active task alerts right now.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {visibleAlerts.map((alert) => {
                const style = config[alert.type];

                return (
                  <div
                    key={alert.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex gap-4 items-start">
                      <div className={`p-3 rounded-xl border ${style.color}`}>
                        {style.icon}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-slate-900">
                            {alert.title}
                          </h3>
                          <span className={`text-xs px-2 py-1 rounded-full border ${style.color}`}>
                            {style.label}
                          </span>
                        </div>

                        <p className="text-sm text-slate-500 mt-1">
                          {alert.description}
                        </p>

                        {alert.dueDate && (
                          <p className="text-xs text-slate-400 mt-2">
                            Due date: {alert.dueDate}
                          </p>
                        )}

                        <a
                          href={`/tasks/${alert.taskId}`}
                          className="text-sm text-indigo-600 hover:underline mt-2 inline-block"
                        >
                          View task →
                        </a>
                      </div>
                    </div>

                    <button
                      onClick={() => dismissAlert(alert)}
                      className="border rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-50"
                    >
                      Dismiss
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}

function SummaryCard({
  title,
  count,
  icon,
}: {
  title: string;
  count: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white border rounded-xl p-5">
      <div className="flex justify-between text-slate-500 items-center">
        <span className="text-sm">{title}</span>
        {icon}
      </div>
      <p className="text-3xl font-bold mt-3 text-slate-900">{count}</p>
    </div>
  );
}