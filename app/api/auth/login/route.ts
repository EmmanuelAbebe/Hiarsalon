// // app/api/auth/login/route.ts
// import { NextRequest, NextResponse } from "next/server";
// import { prisma } from "@/app/lib/prisma";
// import bcrypt from "bcryptjs";
// import crypto from "crypto";

// export async function POST(req: NextRequest) {
//   const body = await req.json().catch(() => null);
//   const email = (body?.email as string | undefined)?.toLowerCase();
//   const password = body?.password as string | undefined;

//   if (!email || !password)
//     return NextResponse.json({ error: "Invalid" }, { status: 400 });

//   const user = await prisma.user.findUnique({
//     where: { email },
//     select: { id: true, passwordHash: true, role: true, active: true },
//   });
//   if (!user || !user.active)
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

//   const ok = await bcrypt.compare(password, user.passwordHash);
//   if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

//   const token = crypto.randomBytes(32).toString("hex");
//   const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60_000);

//   await prisma.session.create({
//     data: { token, userId: user.id, expiresAt },
//   });

//   const res = NextResponse.json({ ok: true, role: user.role }, { status: 200 });
//   res.cookies.set("session", token, {
//     httpOnly: true,
//     sameSite: "lax",
//     secure: process.env.NODE_ENV === "production",
//     expires: expiresAt,
//     path: "/",
//   });
//   return res;
// }

import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/app/lib/prisma";
import { json, badRequest, unauthorized } from "@/app/lib/http";
import { newSessionToken, sessionCookieOptions } from "@/app/lib/session";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = body?.email?.toString().trim().toLowerCase();
  const password = body?.password?.toString();

  if (!email || !password) return badRequest("Missing email or password");

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true, active: true, passwordHash: true, staffId: true },
  });

  if (!user || !user.active) return unauthorized("Invalid credentials");

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return unauthorized("Invalid credentials");

  const token = newSessionToken();
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14); // 14 days

  await prisma.session.create({
    data: { token, userId: user.id, expiresAt },
  });

  (await cookies()).set("session", token, sessionCookieOptions());

  return json({ user: { id: user.id, role: user.role, staffId: user.staffId } });
}
