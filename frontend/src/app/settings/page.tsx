"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Settings,
  User,
  Lock,
  Save,
  Loader2,
  ShieldCheck,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("member");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);

    const { data: auth, error: authError } = await supabase.auth.getUser();

    if (authError || !auth.user) {
      router.push("/login");
      return;
    }

    setUserId(auth.user.id);
    setEmail(auth.user.email || "");

    const { data, error } = await supabase
      .from("profiles")
      .select("full_name,role")
      .eq("id", auth.user.id)
      .single();

    if (error) {
      setError(error.message);
    } else {
      setName(data.full_name || "");
      setRole(data.role || "member");
    }

    setLoading(false);
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ full_name: name.trim() })
      .eq("id", userId);

    if (profileError) {
      setError(profileError.message);
    } else {
      await supabase.auth.updateUser({
        data: { full_name: name.trim() },
      });
      setMessage("Profile updated successfully.");
    }

    setSaving(false);
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      setSaving(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setSaving(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Password updated successfully.");
      setPassword("");
      setConfirmPassword("");
    }

    setSaving(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={32} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-4xl mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Settings size={28} /> Settings
          </h1>
          <p className="text-slate-500 mt-2">
            Manage your account and security preferences.
          </p>
        </div>

        {message && (
          <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-5">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-5">
            {error}
          </div>
        )}

        {/* PROFILE */}

        <section className="bg-white border rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
            <User size={20} className="text-indigo-600" />
            Profile Information
          </h2>

          <form onSubmit={saveProfile} className="space-y-5">

            <div>
              <label className="block text-sm font-medium mb-2">
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-200"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Email Address
              </label>
              <input
                value={email}
                disabled
                className="w-full border rounded-xl px-4 py-3 bg-slate-50 text-slate-500"
              />
              <p className="text-xs text-slate-400 mt-2">
                Email address cannot be changed here.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Account Role
              </label>
              <div className="flex items-center gap-2 border rounded-xl px-4 py-3 bg-slate-50">
                <ShieldCheck size={18} className="text-indigo-600" />
                <span className="capitalize">{role}</span>
              </div>
            </div>

            <button
              disabled={saving}
              className="bg-indigo-600 text-white px-5 py-3 rounded-xl flex items-center gap-2 font-semibold disabled:opacity-50"
            >
              <Save size={18} />
              Save Profile
            </button>

          </form>
        </section>

        {/* PASSWORD */}

        <section className="bg-white border rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
            <Lock size={20} className="text-indigo-600" />
            Change Password
          </h2>

          <form onSubmit={updatePassword} className="space-y-5">

            <div>
              <label className="block text-sm font-medium mb-2">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
                placeholder="Enter new password"
                className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm new password"
                className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <button
              disabled={saving}
              className="bg-indigo-600 text-white px-5 py-3 rounded-xl flex items-center gap-2 font-semibold disabled:opacity-50"
            >
              <Lock size={18} />
              Update Password
            </button>

          </form>
        </section>

        {/* LOGOUT */}

        <section className="bg-white border border-red-100 rounded-2xl p-6">
          <h2 className="font-bold text-slate-900 mb-2">Sign Out</h2>
          <p className="text-sm text-slate-500 mb-4">
            Sign out of your TaskFlow account on this device.
          </p>

          <button
            onClick={logout}
            className="flex items-center gap-2 bg-red-50 text-red-600 px-5 py-3 rounded-xl font-semibold hover:bg-red-100"
          >
            <LogOut size={18} />
            Logout
          </button>
        </section>

      </div>
    </main>
  );
}