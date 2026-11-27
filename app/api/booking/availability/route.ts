import { prisma } from "@/app/lib/prisma";
import { json, badRequest } from "@/app/lib/http";

function toDayBounds(dateStr: string) {
  // Treat incoming date as local calendar day; store as UTC instants.
  const startLocal = new Date(`${dateStr}T00:00:00`);
  const endLocal = new Date(`${dateStr}T23:59:59.999`);
  return { start: startLocal, end: endLocal };
}

function minutesSinceMidnight(d: Date) {
  return d.getHours() * 60 + d.getMinutes();
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  if (!date) return badRequest("Missing date=YYYY-MM-DD");

  const serviceId = searchParams.get("serviceId") || undefined;
  const staffId = searchParams.get("staffId") || undefined;
  const slotM = Number(searchParams.get("slotM") || "30") || 30;

  const { start, end } = toDayBounds(date);
  const weekday = start.getDay(); // 0 Sun ... 6 Sat

  // candidate staff: either one staff or all active staff who can do service
  const staff = await prisma.staff.findMany({
    where: {
      active: true,
      ...(staffId ? { id: staffId } : {}),
      ...(serviceId
        ? { services: { some: { serviceId } } }
        : {}),
    },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const staffIds = staff.map((s: { id: any; }) => s.id);
  if (staffIds.length === 0) return json({ date, staff: [], slotsByStaff: {} });

  const [hours, breaks, appts] = await Promise.all([
    prisma.staffHours.findMany({
      where: { staffId: { in: staffIds }, weekday },
      select: { staffId: true, startMin: true, endMin: true },
    }),
    prisma.staffBreak.findMany({
      where: { staffId: { in: staffIds }, weekday },
      select: { staffId: true, startMin: true, endMin: true },
    }),
    prisma.appointment.findMany({
      where: {
        staffId: { in: staffIds },
        startAt: { lt: end },
        endAt: { gt: start },
        status: { notIn: ["CANCELLED", "NO_SHOW"] as any },
      },
      select: { staffId: true, startAt: true, endAt: true },
    }),
  ]);

  const hoursByStaff = new Map<string, { startMin: number; endMin: number }[]>();
  for (const h of hours) {
    const arr = hoursByStaff.get(h.staffId) ?? [];
    arr.push({ startMin: h.startMin, endMin: h.endMin });
    hoursByStaff.set(h.staffId, arr);
  }

  const breaksByStaff = new Map<string, { startMin: number; endMin: number }[]>();
  for (const b of breaks) {
    const arr = breaksByStaff.get(b.staffId) ?? [];
    arr.push({ startMin: b.startMin, endMin: b.endMin });
    breaksByStaff.set(b.staffId, arr);
  }

  const apptsByStaff = new Map<string, { startMin: number; endMin: number }[]>();
  for (const a of appts) {
    const arr = apptsByStaff.get(a.staffId) ?? [];
    arr.push({ startMin: minutesSinceMidnight(a.startAt), endMin: minutesSinceMidnight(a.endAt) });
    apptsByStaff.set(a.staffId, arr);
  }

  function overlaps(a: { startMin: number; endMin: number }, b: { startMin: number; endMin: number }) {
    return a.startMin < b.endMin && b.startMin < a.endMin;
  }

  const slotsByStaff: Record<string, { startMin: number; endMin: number }[]> = {};

  for (const s of staff) {
    const hs = hoursByStaff.get(s.id) ?? [];
    const bs = breaksByStaff.get(s.id) ?? [];
    const as = apptsByStaff.get(s.id) ?? [];

    const slots: { startMin: number; endMin: number }[] = [];

    for (const h of hs) {
      for (let t = h.startMin; t + slotM <= h.endMin; t += slotM) {
        const cand = { startMin: t, endMin: t + slotM };

        if (bs.some(b => overlaps(cand, b))) continue;
        if (as.some(a => overlaps(cand, a))) continue;

        slots.push(cand);
      }
    }

    slotsByStaff[s.id] = slots;
  }

  return json({ date, slotM, staff, slotsByStaff });
}
