import { prisma } from "@/app/lib/prisma";
import { requireUser } from "@/app/lib/auth";
import { json, unauthorized, forbidden, notFound, badRequest } from "@/app/lib/http";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const appt = await prisma.appointment.findUnique({
    where: { id: id },
    include: {
      customer: true,
      staff: true,
      services: { include: { service: true } },
    },
  });
  if (!appt) return notFound("Appointment not found");

  return json({ appointment: appt });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body) return badRequest("Invalid JSON");

  const updated = await prisma.appointment.update({
    where: { id: id },
    data: {
      status: body.status ?? undefined,
      notes: body.notes ?? undefined,
      startAt: body.startAt ? new Date(body.startAt) : undefined,
      endAt: body.endAt ? new Date(body.endAt) : undefined,
    },
  });

  return json({ appointment: updated });
}
