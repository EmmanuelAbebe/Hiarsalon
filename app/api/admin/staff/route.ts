import { prisma } from "@/app/lib/prisma";
import { requireUser } from "@/app/lib/auth";
import { json, unauthorized, forbidden, badRequest } from "@/app/lib/http";

export async function GET() {
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const staff = await prisma.staff.findMany({
    orderBy: { name: "asc" },
    include: {
      user: { select: { id: true, email: true, role: true, active: true } },
      hours: true,
      breaks: true,
      services: { include: { service: true } },
    },
  });

  return json({ staff });
}

export async function POST(req: Request) {
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const body = await req.json().catch(() => null);
  const name = body?.name?.toString();
  if (!name) return badRequest("Missing name");

  const created = await prisma.staff.create({ data: { name } });
  return json({ staff: created }, { status: 201 });
}
