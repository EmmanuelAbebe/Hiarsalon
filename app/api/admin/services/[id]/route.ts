import { prisma } from "@/app/lib/prisma";
import { requireUser } from "@/app/lib/auth";
import { json, unauthorized, forbidden, badRequest, notFound } from "@/app/lib/http";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const service = await prisma.service.findUnique({ where: { id: id } });
  if (!service) return notFound("Service not found");
  return json({ service });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body) return badRequest("Invalid JSON");

  const updated = await prisma.service.update({
    where: { id: id },
    data: {
      name: body.name ?? undefined,
      categoryId: body.categoryId ?? undefined,
      description: body.description ?? undefined,
      prepNotes: body.prepNotes ?? undefined,
      hairLength: body.hairLength ?? undefined,
      tags: Array.isArray(body.tags) ? body.tags : undefined,
      durationM: body.durationM ?? undefined,
      priceFromCents: body.priceFromCents ?? undefined,
      priceToCents: body.priceToCents ?? undefined,
      requiresConsult: typeof body.requiresConsult === "boolean" ? body.requiresConsult : undefined,
      addOns: body.addOns ?? undefined,
      levelPricing: body.levelPricing ?? undefined,
      imageSrc: body.imageSrc ?? undefined,
      imageAlt: body.imageAlt ?? undefined,
      sortOrder: body.sortOrder ?? undefined,
      active: typeof body.active === "boolean" ? body.active : undefined,
    },
  });

  return json({ service: updated });
}

export async function DELETE(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  await prisma.service.delete({ where: { id: id } });
  return json({ ok: true });
}
