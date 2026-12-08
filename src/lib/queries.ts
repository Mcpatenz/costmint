import { toNumber } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export async function getDashboardData(userId: string) {
  const [projects, totalCosts, categories, recentCosts] = await Promise.all([
    prisma.project.findMany({
      where: { userId },
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: {
        costs: { select: { amount: true } },
        _count: { select: { costs: true } },
      },
    }),
    prisma.cost.aggregate({
      where: { project: { userId } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { costs: { where: { project: { userId } }, select: { amount: true } } },
    }),
    prisma.cost.findMany({
      where: { project: { userId } },
      take: 8,
      orderBy: { incurredAt: "desc" },
      include: { project: true, category: true },
    }),
  ]);

  const projectRows = projects.map((project) => {
    const spent = project.costs.reduce(
      (sum: number, cost: { amount: unknown }) => sum + toNumber(cost.amount),
      0,
    );

    return {
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status,
      currency: project.currency,
      budget: project.budget ? toNumber(project.budget) : null,
      spent,
      costCount: project._count.costs,
    };
  });

  const budgetTotal = projectRows.reduce(
    (sum, project) => sum + (project.budget ?? 0),
    0,
  );

  return {
    projects: projectRows,
    totalSpend: toNumber(totalCosts._sum.amount),
    totalCostCount: totalCosts._count,
    budgetTotal,
    activeProjectCount: projectRows.filter(
      (project) => project.status === "ACTIVE",
    ).length,
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      color: category.color,
      count: category.costs.length,
      total: category.costs.reduce(
        (sum: number, cost: { amount: unknown }) => sum + toNumber(cost.amount),
        0,
      ),
    })),
    recentCosts: recentCosts.map((cost) => ({
      id: cost.id,
      description: cost.description,
      vendor: cost.vendor,
      amount: toNumber(cost.amount),
      incurredAt: cost.incurredAt,
      currency: cost.project.currency,
      projectId: cost.project.id,
      projectName: cost.project.name,
      categoryName: cost.category?.name ?? null,
      categoryColor: cost.category?.color ?? null,
    })),
  };
}

export async function getProjectDetail(id: string, userId: string) {
  const [project, categories] = await Promise.all([
    prisma.project.findFirst({
      where: { id, userId },
      include: {
        costs: {
          orderBy: { incurredAt: "desc" },
          include: { category: true },
        },
      },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!project) {
    return null;
  }

  const spent = project.costs.reduce(
    (sum: number, cost: { amount: unknown }) => sum + toNumber(cost.amount),
    0,
  );

  return {
    project: {
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status,
      currency: project.currency,
      budget: project.budget ? toNumber(project.budget) : null,
      createdAt: project.createdAt,
    },
    spent,
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      color: category.color,
    })),
    costs: project.costs.map((cost) => ({
      id: cost.id,
      description: cost.description,
      vendor: cost.vendor,
      amount: toNumber(cost.amount),
      incurredAt: cost.incurredAt,
      categoryName: cost.category?.name ?? null,
      categoryColor: cost.category?.color ?? null,
    })),
  };
}

export type DashboardData = Awaited<ReturnType<typeof getDashboardData>>;
export type ProjectDetail = NonNullable<
  Awaited<ReturnType<typeof getProjectDetail>>
>;