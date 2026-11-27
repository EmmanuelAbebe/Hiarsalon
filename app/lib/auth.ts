// app/lib/auth.ts
import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import type { UserRole } from "@prisma/client";

export async function requireUser(minRole?: UserRole) {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    select: {
      expiresAt: true,
      user: { select: { id: true, role: true, staffId: true, active: true } },
    },
  });

  if (!session) return null;
  if (!session.user.active) return null;
  if (session.expiresAt.getTime() < Date.now()) return null;

  if (minRole) {
    const rank: Record<UserRole, number> = { STAFF: 1, ADMIN: 2 };
    if (rank[session.user.role] < rank[minRole]) return null;
  }

  return session.user; // { id, role, staffId }
}
