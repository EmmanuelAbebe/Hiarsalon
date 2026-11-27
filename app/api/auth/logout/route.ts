import { cookies } from "next/headers";
import { prisma } from "@/app/lib/prisma";
import { json } from "@/app/lib/http";
import { sessionCookieOptions } from "@/app/lib/session";

export async function POST() {
  const token = (await cookies()).get("session")?.value;

  if (token) {
    await prisma.session.delete({ where: { token } }).catch(() => {});
  }

  (await cookies()).set("session", "", { ...sessionCookieOptions(), maxAge: 0 });

  return json({ ok: true });
}
