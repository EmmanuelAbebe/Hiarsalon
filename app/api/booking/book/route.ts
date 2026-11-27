import { prisma } from "@/app/lib/prisma";
import { json, badRequest } from "@/app/lib/http";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);

  const staffId = body?.staffId?.toString();
  const startAt = body?.startAt ? new Date(body.startAt) : null;
  const endAt = body?.endAt ? new Date(body.endAt) : null;

  const customerName = body?.customer?.name?.toString();
  const customerEmail = body?.customer?.email?.toString() || null;
  const customerPhone = body?.customer?.phone?.toString() || null;

  const serviceIds: string[] = Array.isArray(body?.serviceIds) ? body.serviceIds : [];
  const notes = body?.notes?.toString() || null;

  if (!staffId || !startAt || !endAt || !customerName || serviceIds.length === 0) {
    return badRequest("Missing required fields");
  }
  if (!(startAt instanceof Date) || isNaN(startAt.getTime())) return badRequest("Invalid startAt");
  if (!(endAt instanceof Date) || isNaN(endAt.getTime())) return badRequest("Invalid endAt");
  if (endAt <= startAt) return badRequest("endAt must be after startAt");

  const services = await prisma.service.findMany({
    where: { id: { in: serviceIds }, active: true },
    select: { id: true, name: true, durationM: true, priceFromCents: true, priceToCents: true },
  });
  if (services.length !== serviceIds.length) return badRequest("One or more services invalid/inactive");

  const totalDurationM = services.reduce((acc: any, s: { durationM: any; }) => acc + s.durationM, 0);
  const totalPriceCents =
    services.reduce((acc: any, s: { priceFromCents: any; }) => acc + (s.priceFromCents ?? 0), 0) || null;

  // collision check (basic)
  const collision = await prisma.appointment.findFirst({
    where: {
      staffId,
      startAt: { lt: endAt },
      endAt: { gt: startAt },
      status: { notIn: ["CANCELLED", "NO_SHOW"] as any },
    },
    select: { id: true },
  });
  if (collision) return badRequest("Time slot unavailable");

  const result = await prisma.$transaction(async (tx: { customer: { create: (arg0: { data: { name: any; email: any; phone: any; }; select: { id: boolean; }; }) => any; }; appointment: { create: (arg0: { data: { staffId: any; customerId: any; startAt: Date; endAt: Date; totalDurationM: any; totalPriceCents: any; notes: any; status: any; services: { create: any; }; }; select: { id: boolean; }; }) => any; }; }) => {
    const customer = await tx.customer.create({
      data: { name: customerName, email: customerEmail, phone: customerPhone },
      select: { id: true },
    });

    const appt = await tx.appointment.create({
      data: {
        staffId,
        customerId: customer.id,
        startAt,
        endAt,
        totalDurationM,
        totalPriceCents,
        notes,
        status: "CONFIRMED" as any,
        services: {
          create: services.map((s: { id: any; name: any; durationM: any; priceFromCents: any; priceToCents: any; }) => ({
            serviceId: s.id,
            serviceNameSnapshot: s.name,
            durationMSnapshot: s.durationM,
            priceFromSnapshotCents: s.priceFromCents ?? null,
            priceToSnapshotCents: s.priceToCents ?? null,
          })),
        },
      },
      select: { id: true },
    });

    return { customerId: customer.id, appointmentId: appt.id };
  });

  return json({ ok: true, ...result });
}
