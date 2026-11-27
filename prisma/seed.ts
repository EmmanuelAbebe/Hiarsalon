import "dotenv/config";
import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

// avoid "@/..." in seed scripts
import { SERVICES } from "../app/lib/servicesData";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  for (const s of SERVICES) {
    const data = {
      name: s.name,
      categoryId: s.categoryId,
      description: s.description ?? null,
      prepNotes: s.prepNotes ?? null,
      hairLength: s.hairLength ?? null,
      tags: s.tags ?? [],
      durationM: s.duration,
      priceFromCents: s.priceFrom ?? null,
      priceToCents: s.priceTo ?? null,
      requiresConsult: s.requiresConsult ?? false,
      // Nullable JSON columns take Prisma.JsonNull, not a bare null.
      addOns: s.addOns ?? Prisma.JsonNull,
      levelPricing: s.levelPricing ?? Prisma.JsonNull,
      imageSrc: s.imageSrc ?? null,
      imageAlt: s.imageAlt ?? null,
      sortOrder: s.sortOrder ?? 0,
      active: s.active ?? true,
    };
    await prisma.service.upsert({
      where: { id: s.id },
      update: data,
      create: { id: s.id, ...data },
    });
  }

  const staff = await prisma.staff.upsert({
    where: { id: "staff_demo_1" },
    update: {},
    create: { id: "staff_demo_1", name: "Demo Stylist" },
  });

  for (const weekday of [1, 2, 3, 4, 5]) {
    await prisma.staffHours.upsert({
      where: { id: `${staff.id}_${weekday}` },
      update: { startMin: 9 * 60, endMin: 17 * 60 },
      create: {
        id: `${staff.id}_${weekday}`,
        staffId: staff.id,
        weekday,
        startMin: 9 * 60,
        endMin: 17 * 60,
      },
    });
  }

  for (const s of SERVICES) {
    await prisma.staffService.upsert({
      where: { staffId_serviceId: { staffId: staff.id, serviceId: s.id } },
      update: {},
      create: { staffId: staff.id, serviceId: s.id },
    });
  }

  const adminPass = await bcrypt.hash("admin123", 10);
  const staffPass = await bcrypt.hash("staff123", 10);

  await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      email: "admin@demo.com",
      name: "Admin",
      role: "ADMIN",
      passwordHash: adminPass,
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@demo.com" },
    update: {},
    create: {
      email: "staff@demo.com",
      name: "Demo Stylist Login",
      role: "STAFF",
      passwordHash: staffPass,
      staffId: "staff_demo_1",
    },
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
