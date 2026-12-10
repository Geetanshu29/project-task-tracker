"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Plus, Search, FolderKanban, Archive, X,
  CalendarDays, Loader2,
  Pencil
} from "lucide-react";

type Project = {
  id: string;
  project_key: string;
  name: string;
  description: string | null;
  is_archived: boolean;
  created_at: string;
};

export default function ProjectsPage() {
  const supabase = createClient();

  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function fetchProjects() {
    setLoading(true);

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) setError(error.message);
    else setProjects(data || []);

    setLoading(false);
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setError("Please login again.");
      setSaving(false);
      return;
    }

    const projectKey =
      name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "-") +
      "-" + Math.random().toString(36).slice(2, 6).toUpperCase();

    const { error } = await supabase.from("projects").insert({
      name: name.trim(),
      description: description.trim(),
      project_key: projectKey,
      owner_id: user.id,
    });

    if (error) {
      setError(error.message);
    } else {
      setName("");
      setDescription("");
      setShowModal(false);
      await fetchProjects();
    }

    setSaving(false);
  }
  async function editProject(e: React.FormEvent) {
  e.preventDefault();

  if (!editingProject) return;

  setSaving(true);
  setError("");

  const { error } = await supabase
    .from("projects")
    .update({
      name: name.trim(),
      description: description.trim(),
    })
    .eq("id", editingProject.id);

  if (error) {
    setError(error.message);
  } else {
    setShowModal(false);
    setEditingProject(null);
    setName("");
    setDescription("");
    await fetchProjects();
  }

  setSaving(false);
}

  async function archiveProject(id: string) {
    const confirmed = window.confirm("Archive this project?");
    if (!confirmed) return;

    const { error } = await supabase
      .from("projects")
      .update({ is_archived: true })
      .eq("id", id);

    if (error) setError(error.message);
    else await fetchProjects();
  }

   async function unarchiveProject(id: string) {
  const { error } = await supabase
    .from("projects")
    .update({ is_archived: false })
    .eq("id", id);

  if (error) {
    alert(error.message);
    return;
  }

  await fetchProjects();
}
  const filteredProjects = projects.filter((project) =>
    `${project.name} ${project.project_key} ${project.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Projects
            </h1>
            <p className="text-slate-500 mt-2">
              Manage and track your workspace projects.
            </p>
          </div>

          <button
            onClick={() => {
              setError("");
              setShowModal(true);
            }}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-semibold"
          >
            <Plus size={18} />
            Create Project
          </button>
        </div>

        <div className="bg-white border rounded-2xl p-4 mb-6">
          <div className="flex items-center gap-3 bg-slate-50 border rounded-xl px-4 py-3">
            <Search size={19} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="bg-transparent outline-none w-full text-sm"
            />
          </div>
        </div>

        {error && !showModal && (
          <p className="text-red-600 mb-4">{error}</p>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-indigo-600" />
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="bg-white border rounded-2xl p-16 text-center">
            <FolderKanban size={40} className="mx-auto text-slate-300" />
            <h3 className="font-bold text-lg mt-4">No projects found</h3>
            <p className="text-slate-500 text-sm mt-2">
              Create your first project to get started.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="bg-white border rounded-2xl p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                    <FolderKanban size={23} />
                  </div>

                 <button
  onClick={() => {
    setEditingProject(project);
    setName(project.name);
    setDescription(project.description || "");
    setError("");
    setShowModal(true);
  }}
  title="Edit project"
  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
>
  <Pencil size={18} />
</button>

{project.is_archived ? (
  <button
    onClick={() => unarchiveProject(project.id)}
    title="Unarchive project"
    className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
  >
    <FolderKanban size={18} />
  </button>
) : (
  <button
    onClick={() => archiveProject(project.id)}
    title="Archive project"
    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
  >
    <Archive size={18} />
  </button>
)}
                </div>

                <p className="text-xs font-semibold text-indigo-600 mt-5">
                  {project.project_key}
                </p>

                <h2 className="text-lg font-bold mt-2">
                  {project.name}
                </h2>

                <p className="text-sm text-slate-500 mt-2 min-h-10">
                  {project.description || "No description provided."}
                </p>

                <div className="flex items-center justify-between mt-6 pt-4 border-t">
                  <span className="text-xs text-slate-500 flex items-center gap-2">
                    <CalendarDays size={14} />
                    {new Date(project.created_at).toLocaleDateString()}
                  </span>

                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        project.is_archived
                            ? "text-slate-600 bg-slate-100"
                            : "text-emerald-600 bg-emerald-50"
                        }`}>
                        {project.is_archived ? "Archived" : "Active"}
                </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-7 w-full max-w-lg shadow-xl">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">{editingProject ? "Edit Project" : "Create New Project"}</h2>
              <button onClick={() => setShowModal(false)}>
                <X size={21} />
              </button>
            </div>
            

            <form onSubmit={editingProject ? editProject : createProject} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold mb-2">
                  Project Name
                </label>
                <input
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Website Redesign"
                  className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your project..."
                  rows={4}
                  className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <button
                disabled={saving}
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold disabled:opacity-60"
              >
                {saving
                      ? editingProject ? "Saving..." : "Creating..."
                     : editingProject ? "Save Changes" : "Create Project"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}