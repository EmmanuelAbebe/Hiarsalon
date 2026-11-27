// // app/api/services/route.ts (example: only ADMIN can create/update)
// import { NextRequest, NextResponse } from "next/server";
// import { prisma } from "@/app/lib/prisma";
// import { requireUser } from "@/app/lib/auth";

// export async function POST(req: NextRequest) {
//   const user = await requireUser("ADMIN");
//   if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

//   const body = await req.json();
//   // validate body...
//   const created = await prisma.service.create({ data: body });
//   return NextResponse.json(created, { status: 201 });
// }


import { prisma } from "@/app/lib/prisma";
import { json } from "@/app/lib/http";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const categoryId = searchParams.get("categoryId") || undefined;

  const services = await prisma.service.findMany({
    where: {
      active: true,
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return json({ services });
}
