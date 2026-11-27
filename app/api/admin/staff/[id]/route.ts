import { prisma } from "@/app/lib/prisma";
import { requireUser } from "@/app/lib/auth";
import { json, unauthorized, forbidden, badRequest } from "@/app/lib/http";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await requireUser("ADMIN");
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body) return badRequest("Invalid JSON");

  const staff = await prisma.staff.update({
    where: { id: id },
    data: {
      name: body.name ?? undefined,
      active: typeof body.active === "boolean" ? body.active : undefined,
    },
  });

  return json({ staff });
}
