"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

// Ends the DB-backed session (the route deletes it and clears the cookie),
// then returns to the login page.
export function LogoutButton({
  className = "text-sm underline",
  children = "Logout",
}: {
  className?: string;
  children?: ReactNode;
}) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button type="button" onClick={handleLogout} className={className}>
      {children}
    </button>
  );
}
