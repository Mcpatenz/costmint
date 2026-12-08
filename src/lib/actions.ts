"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type ActionState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const currencySchema = z.enum(["PHP"]);
const statusSchema = z.enum(["ACTIVE", "ON_HOLD", "COMPLETED", "ARCHIVED"]);

const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(80, "Project name is too long."),
  description: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(300, "Description is too long.").optional(),
  ),
  budget: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number()
      .positive("Budget must be greater than zero.")
      .max(1_000_000_000, "Budget is too large.")
      .optional(),
  ),
  currency: currencySchema.default("PHP"),
});

const costSchema = z.object({
  projectId: z.string().min(1),
  description: z
    .string()
    .trim()
    .min(2, "Description must be at least 2 characters.")
    .max(120, "Description is too long."),
  amount: z.coerce
    .number()
    .positive("Amount must be greater than zero.")
    .max(1_000_000_000, "Amount is too large."),
  vendor: z.preprocess(
    emptyToUndefined,
    z.string().trim().max(80, "Vendor name is too long.").optional(),
  ),
  categoryId: z.preprocess(emptyToUndefined, z.string().optional()),
  incurredAt: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
});

function toFieldErrors(error: z.ZodError) {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path[0]?.toString() ?? "form";
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }

  return fieldErrors;
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function createProject(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { status: "error", message: "You must be signed in." };
  }
  const parsed = projectSchema.safeParse({
    name: readString(formData, "name"),
    description: readString(formData, "description"),
    budget: readString(formData, "budget"),
    currency: readString(formData, "currency") || "PHP",
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) };
  }

  let projectId: string;

  try {
    const project = await prisma.project.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        budget:
          parsed.data.budget !== undefined
            ? parsed.data.budget.toString()
            : null,
        currency: parsed.data.currency,
        userId: session.user.id,
      },
      select: { id: true },
    });
    projectId = project.id;
  } catch (error) {
    console.error("Failed to create project", error);
    return {
      status: "error",
      message: "Could not create the project. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect(`/projects/${projectId}`);
}

export async function createCost(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { status: "error", message: "You must be signed in." };
  }
  const parsed = costSchema.safeParse({
    projectId: readString(formData, "projectId"),
    description: readString(formData, "description"),
    amount: readString(formData, "amount"),
    vendor: readString(formData, "vendor"),
    categoryId: readString(formData, "categoryId"),
    incurredAt: readString(formData, "incurredAt"),
  });

  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    const project = await prisma.project.findFirst({
      where: { id: parsed.data.projectId, userId: session.user.id },
      select: { id: true },
    });
    if (!project) {
      return { status: "error", message: "Project not found." };
    }
    await prisma.cost.create({
      data: {
        projectId: parsed.data.projectId,
        description: parsed.data.description,
        amount: parsed.data.amount.toString(),
        vendor: parsed.data.vendor ?? null,
        categoryId: parsed.data.categoryId ?? null,
        incurredAt: parsed.data.incurredAt ?? new Date(),
      },
    });
  } catch (error) {
    console.error("Failed to create cost", error);
    return {
      status: "error",
      message: "Could not add the cost. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath(`/projects/${parsed.data.projectId}`);
  redirect(`/projects/${parsed.data.projectId}`);
}

export async function updateProjectStatus(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return;
  const projectId = readString(formData, "projectId");
  const parsed = statusSchema.safeParse(readString(formData, "status"));

  if (!projectId || !parsed.success) {
    return;
  }

  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: session.user.id },
    select: { id: true },
  });
  if (!project) return;

  await prisma.project.update({
    where: { id: projectId },
    data: { status: parsed.data },
  });

  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath(`/projects/${projectId}`);
}

export async function deleteCost(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return;
  const id = readString(formData, "id");

  if (!id) {
    return;
  }

  const cost = await prisma.cost.findFirst({
    where: { id, project: { userId: session.user.id } },
    select: { projectId: true },
  });
  if (!cost) return;

  await prisma.cost.delete({ where: { id } });

  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath(`/projects/${cost.projectId}`);
}

export async function deleteProject(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return;
  const id = readString(formData, "id");

  if (!id) {
    return;
  }

  const project = await prisma.project.findFirst({
    where: { id, userId: session.user.id },
    select: { id: true },
  });
  if (!project) return;

  await prisma.project.delete({ where: { id } });

  revalidatePath("/dashboard");
  revalidatePath("/");
  redirect("/dashboard");
}
