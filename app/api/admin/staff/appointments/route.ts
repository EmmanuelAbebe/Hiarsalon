import { prisma } from "@/app/lib/prisma";
import { requireUser } from "@/app/lib/auth";
import { json, unauthorized, forbidden, badRequest } from "@/app/lib/http";

export async function GET(req: Request) {
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const { searchParams } = new URL(req.url);
  const staffId = searchParams.get("staffId");
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  if (!staffId || !from || !to) return badRequest("Missing staffId/from/to");

  const fromD = new Date(`${from}T00:00:00`);
  const toD = new Date(`${to}T23:59:59.999`);

  const appointments = await prisma.appointment.findMany({
    where: { staffId, startAt: { gte: fromD, lte: toD } },
    orderBy: { startAt: "asc" },
    include: { customer: true, services: true },
  });

  return json({ appointments });
}
