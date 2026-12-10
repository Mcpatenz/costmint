"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export async function registerAction(formData: FormData) {
  const from = String(formData.get("from") || "");
  const invalidTarget = from === "modal" ? "/?auth=register&error=invalid" : "/register?error=invalid";
  const unavailableTarget = from === "modal" ? "/?auth=register&error=unavailable" : "/register?error=unavailable";
  const existsTarget = from === "modal" ? "/?auth=login&error=exists" : "/login?error=exists";
  const successTarget = from === "modal" ? "/?auth=login&registered=1" : "/login?registered=1";
  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    redirect(invalidTarget);
  }
  if (!process.env.DATABASE_URL) {
    redirect(unavailableTarget);
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    redirect(existsTarget);
  }
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.user.create({
    data: {
      email,
      name: parsed.data.name || null,
      passwordHash,
    },
  });
  redirect(successTarget);
}
