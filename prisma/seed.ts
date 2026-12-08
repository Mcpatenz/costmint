import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const categories = [
  { name: "Labor", color: "#6366f1" },
  { name: "Materials", color: "#f59e0b" },
  { name: "Software", color: "#10b981" },
  { name: "Travel", color: "#ef4444" },
  { name: "Marketing", color: "#ec4899" },
  { name: "Overhead", color: "#64748b" },
];

async function main() {
  const existingProjects = await prisma.project.count();

  if (existingProjects > 0) {
    console.log("Seed skipped: projects already exist.");
    return;
  }

  const categoryByName = new Map<string, string>();

  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { name: category.name },
      update: { color: category.color },
      create: category,
    });
    categoryByName.set(record.name, record.id);
  }

  const user = await prisma.user.upsert({
    where: { email: "demo@costmint.local" },
    update: {},
    create: {
      email: "demo@costmint.local",
      name: "Demo User",
      passwordHash: null,
    },
  });

  const website = await prisma.project.create({
    data: {
      name: "Website Redesign",
      description: "Rebuild the marketing site with a new design system.",
      budget: "45000",
      status: "ACTIVE",
      userId: user.id,
    },
  });

  const campaign = await prisma.project.create({
    data: {
      name: "Q4 Marketing Campaign",
      description: "Paid social, content, and launch assets for Q4.",
      budget: "20000",
      status: "ACTIVE",
      userId: user.id,
    },
  });

  const renovation = await prisma.project.create({
    data: {
      name: "Office Renovation",
      description: "Refresh the main office with new furniture and networking.",
      budget: "80000",
      status: "COMPLETED",
      userId: user.id,
    },
  });

  const today = new Date();
  const daysAgo = (days: number) =>
    new Date(today.getTime() - days * 24 * 60 * 60 * 1000);

  await prisma.cost.createMany({
    data: [
      {
        description: "UI/UX design retainer",
        amount: "8500",
        vendor: "Northwind Studio",
        incurredAt: daysAgo(42),
        projectId: website.id,
        categoryId: categoryByName.get("Labor"),
      },
      {
        description: "Design system components",
        amount: "3200",
        vendor: "Northwind Studio",
        incurredAt: daysAgo(30),
        projectId: website.id,
        categoryId: categoryByName.get("Labor"),
      },
      {
        description: "Cloud hosting (annual)",
        amount: "1850",
        vendor: "Vercel",
        incurredAt: daysAgo(21),
        projectId: website.id,
        categoryId: categoryByName.get("Software"),
      },
      {
        description: "Product photography",
        amount: "2400",
        vendor: "Aperture Co.",
        incurredAt: daysAgo(12),
        projectId: website.id,
        categoryId: categoryByName.get("Marketing"),
      },
      {
        description: "Paid social ads",
        amount: "6000",
        vendor: "Meta",
        incurredAt: daysAgo(18),
        projectId: campaign.id,
        categoryId: categoryByName.get("Marketing"),
      },
      {
        description: "Launch video production",
        amount: "4800",
        vendor: "Frame Films",
        incurredAt: daysAgo(9),
        projectId: campaign.id,
        categoryId: categoryByName.get("Marketing"),
      },
      {
        description: "Campaign analytics tooling",
        amount: "950",
        vendor: "HubSpot",
        incurredAt: daysAgo(5),
        projectId: campaign.id,
        categoryId: categoryByName.get("Software"),
      },
      {
        description: "Standing desks (x12)",
        amount: "15600",
        vendor: "Ergo Supply",
        incurredAt: daysAgo(64),
        projectId: renovation.id,
        categoryId: categoryByName.get("Materials"),
      },
      {
        description: "Network cabling and switches",
        amount: "7400",
        vendor: "NetCore",
        incurredAt: daysAgo(58),
        projectId: renovation.id,
        categoryId: categoryByName.get("Materials"),
      },
      {
        description: "Installation labor",
        amount: "5200",
        vendor: "BuildRight",
        incurredAt: daysAgo(50),
        projectId: renovation.id,
        categoryId: categoryByName.get("Labor"),
      },
    ],
  });

  console.log("Seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
