import { prisma } from "@/app/lib/prisma";
import { requireUser } from "@/app/lib/auth";
import { json, unauthorized, forbidden } from "@/app/lib/http";

export async function GET() {
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const customers = await prisma.customer.findMany({
    orderBy: { createdAt: "desc" },
    include: { appointments: { select: { id: true, startAt: true, status: true } } },
  });

  return json({ customers });
}
