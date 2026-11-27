import { prisma } from "@/app/lib/prisma";
import { requireUser } from "@/app/lib/auth";
import { json, unauthorized, forbidden } from "@/app/lib/http";

export async function GET() {
  const user = await requireUser("STAFF");
  if (!user) return unauthorized();
  if (!user.staffId) return forbidden("Not linked to staff");

  const appointments = await prisma.appointment.findMany({
    where: { staffId: user.staffId },
    orderBy: { startAt: "asc" },
    include: { customer: true, services: { include: { service: true } } },
  });

  return json({ appointments });
}
