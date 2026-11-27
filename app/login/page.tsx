// app/login/page.tsx
"use client";

import { Suspense, useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FaExclamationTriangle } from "react-icons/fa";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });

    setLoading(false);

    if (res.ok) {
      router.replace(from);
      return;
    }

    const data = await res.json().catch(() => ({}));
    setError(data.error ?? "Login failed");
  }


  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm space-y-4 p-6"
    >
      <h1 className="text-4xl text-center font-semibold ">Login</h1>



      <div className="space-y-1">
        <label className="block text-sm font-medium" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
          required
        />
      </div>

      <div className="space-y-1">
        <label className="block text-sm font-medium" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
          required
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded border px-3 py-2 text-sm font-medium"
      >
        {loading ? "Logging in..." : "Login"}
      </button>

    <div className="flex my-5">
      {error && <p className="text-sm inline-flex text-white items-center font-semibold gap-3 p-2 rounded mx-auto bg-red-500">
        <FaExclamationTriangle className=""/>
        {error}!</p>}
    </div>
    </form>
  );
}

// useSearchParams() needs a Suspense boundary for the page to prerender.
export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
