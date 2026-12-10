"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Users, ShieldCheck, UserPlus, Search, Loader2 } from "lucide-react";

type Member = {
  id: string;
  full_name: string;
  email: string;
  role: string;
};

type Assignment = {
  user_id: string;
  task_id: string;
};

export default function TeamPage() {
  const supabase = createClient();

  const [members, setMembers] = useState<Member[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadTeam();
  }, []);

  async function loadTeam() {
    setLoading(true);

    const [memberResult, assignmentResult] = await Promise.all([
      supabase.from("profiles").select("id,full_name,email,role").order("full_name"),
      supabase.from("task_assignees").select("user_id,task_id"),
    ]);

    if (memberResult.error) {
      setMessage(memberResult.error.message);
    } else {
      setMembers(memberResult.data || []);
    }

    if (assignmentResult.error) {
      setMessage(assignmentResult.error.message);
    } else {
      setAssignments(assignmentResult.data || []);
    }

    setLoading(false);
  }

  async function changeRole(member: Member) {
    const newRole = member.role === "admin" ? "member" : "admin";

    if (!confirm(`Change ${member.full_name}'s role to ${newRole}?`)) return;

    const { error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", member.id);

    if (error) {
      alert(error.message);
      return;
    }

    await loadTeam();
  }

  async function inviteMember(e: React.FormEvent) {
    e.preventDefault();
    setAdding(true);
    setMessage("");

    // Existing registered users can be added to projects through project membership.
    // New authentication invitations require a secure server-side admin endpoint.
    const { data, error } = await supabase
      .from("profiles")
      .select("id,email")
      .ilike("email", email.trim())
      .maybeSingle();

    if (error) {
      setMessage(error.message);
    } else if (!data) {
      setMessage("User not found. They must register before they can be added.");
    } else {
      setMessage("User already exists. Add them to a project to enable collaboration.");
    }

    setEmail("");
    setAdding(false);
  }

  const filteredMembers = members.filter((member) =>
    `${member.full_name} ${member.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col md:flex-row justify-between md:items-center gap-5 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Team</h1>
            <p className="text-slate-500 mt-2">
              Manage members, roles and team workload.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl font-semibold">
            <Users size={19} />
            {members.length} Members
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-7">
          <div className="bg-white border rounded-xl p-5">
            <p className="text-sm text-slate-500">Total Members</p>
            <p className="text-3xl font-bold mt-2">{members.length}</p>
          </div>

          <div className="bg-white border rounded-xl p-5">
            <p className="text-sm text-slate-500">Administrators</p>
            <p className="text-3xl font-bold mt-2">
              {members.filter((m) => m.role === "admin").length}
            </p>
          </div>

          <div className="bg-white border rounded-xl p-5">
            <p className="text-sm text-slate-500">Assigned Tasks</p>
            <p className="text-3xl font-bold mt-2">{assignments.length}</p>
          </div>
        </div>

        <div className="bg-white border rounded-xl p-5 mb-6">
          <h2 className="font-bold text-slate-900 mb-4 flex gap-2 items-center">
            <UserPlus size={19} />
            Find Existing Member
          </h2>

          <form onSubmit={inviteMember} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter registered member email"
              className="flex-1 border rounded-xl px-4 py-3"
            />

            <button
              disabled={adding}
              className="bg-indigo-600 text-white rounded-xl px-6 py-3 font-semibold disabled:opacity-50"
            >
              {adding ? "Searching..." : "Find Member"}
            </button>
          </form>

          {message && (
            <p className="text-sm text-slate-600 mt-3">{message}</p>
          )}
        </div>

        <div className="bg-white border rounded-xl overflow-hidden">
          <div className="p-5 border-b flex flex-col sm:flex-row justify-between gap-3">
            <h2 className="font-bold text-slate-900">Team Members</h2>

            <div className="relative">
              <Search size={17} className="absolute left-3 top-3 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="border rounded-lg pl-9 pr-3 py-2"
              />
            </div>
          </div>

          {loading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="animate-spin text-indigo-600" />
            </div>
          ) : filteredMembers.length === 0 ? (
            <p className="p-12 text-center text-slate-500">No members found.</p>
          ) : (
            <div className="divide-y">
              {filteredMembers.map((member) => {
                const assigned = assignments.filter(
                  (a) => a.user_id === member.id
                ).length;

                return (
                  <div
                    key={member.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                        {member.full_name?.charAt(0)?.toUpperCase() || "U"}
                      </div>

                      <div>
                        <h3 className="font-semibold text-slate-900">
                          {member.full_name}
                        </h3>
                        <p className="text-sm text-slate-500">{member.email}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-sm text-slate-500">
                        {assigned} assigned tasks
                      </div>

                      <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${
                        member.role === "admin"
                          ? "bg-purple-100 text-purple-700"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {member.role}
                      </span>

                      <button
                        onClick={() => changeRole(member)}
                        title="Change role"
                        className="p-2 border rounded-lg hover:bg-slate-50"
                      >
                        <ShieldCheck size={18} />
                      </button>
                    </div>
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