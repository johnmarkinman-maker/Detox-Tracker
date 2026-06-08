"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      const today = new Date().toISOString().split("T")[0];
      await supabase.from("profiles").upsert({
        id: data.user.id,
        email,
        display_name: name,
        start_date: today,
        reminder_time: 20,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center -mt-20">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <h1 className="font-serif text-4xl text-sage-800">Start Your Reset</h1>
          <p className="text-sage-500 font-sans mt-2">30 days. 4 habits. No perfection required.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
          {error && (
            <p className="text-red-500 text-sm font-sans text-center">{error}</p>
          )}
          <div>
            <label className="block text-sm font-sans text-sage-600 mb-1">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-sage-200 p-3 font-sans focus:outline-none focus:ring-2 focus:ring-sage-400"
            />
          </div>
          <div>
            <label className="block text-sm font-sans text-sage-600 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-sage-200 p-3 font-sans focus:outline-none focus:ring-2 focus:ring-sage-400"
            />
          </div>
          <div>
            <label className="block text-sm font-sans text-sage-600 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-xl border border-sage-200 p-3 font-sans focus:outline-none focus:ring-2 focus:ring-sage-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sage-600 text-white py-3 rounded-xl font-serif text-lg hover:bg-sage-700 transition-colors disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Begin The Reset"}
          </button>
        </form>

        <p className="text-center text-sm font-sans text-sage-400">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-sage-600 underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
