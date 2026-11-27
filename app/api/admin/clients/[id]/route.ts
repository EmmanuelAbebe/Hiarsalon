import { prisma } from "@/app/lib/prisma";
import { requireUser } from "@/app/lib/auth";
import { json, unauthorized, forbidden, notFound, badRequest } from "@/app/lib/http";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const customer = await prisma.customer.findUnique({
    where: { id: id },
    include: { appointments: true },
  });
  if (!customer) return notFound("Customer not found");
  return json({ customer });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body) return badRequest("Invalid JSON");

  const customer = await prisma.customer.update({
    where: { id: id },
    data: {
      name: body.name ?? undefined,
      email: body.email ?? undefined,
      phone: body.phone ?? undefined,
    },
  });

  return json({ customer });
}
