import { prisma } from "@/app/lib/prisma";
import { requireUser } from "@/app/lib/auth";
import { json, unauthorized, forbidden, badRequest } from "@/app/lib/http";

export async function GET() {
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const services = await prisma.service.findMany({
    orderBy: [{ active: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });

  return json({ services });
}

export async function POST(req: Request) {
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const body = await req.json().catch(() => null);

  const id = body?.id?.toString();
  const name = body?.name?.toString();
  const categoryId = body?.categoryId?.toString();
  const durationM = Number(body?.durationM);

  if (!id || !name || !categoryId || !Number.isFinite(durationM)) {
    return badRequest("Missing id/name/categoryId/durationM");
  }

  const created = await prisma.service.create({
    data: {
      id,
      name,
      categoryId,
      durationM,
      description: body?.description ?? null,
      prepNotes: body?.prepNotes ?? null,
      hairLength: body?.hairLength ?? null,
      tags: Array.isArray(body?.tags) ? body.tags : [],
      priceFromCents: body?.priceFromCents ?? null,
      priceToCents: body?.priceToCents ?? null,
      requiresConsult: !!body?.requiresConsult,
      addOns: body?.addOns ?? null,
      levelPricing: body?.levelPricing ?? null,
      imageSrc: body?.imageSrc ?? null,
      imageAlt: body?.imageAlt ?? null,
      sortOrder: body?.sortOrder ?? 0,
      active: body?.active ?? true,
    },
  });

  return json({ service: created }, { status: 201 });
}
