"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const profileSchema = z.object({
  name: z.string().trim().max(80).optional(),
});

export async function updateProfile(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
  });
  if (!parsed.success) {
    redirect("/profile?error=invalid");
  }

  const name = parsed.data.name?.trim() || null;
  await prisma.user.update({
    where: { id: session.user.id },
    data: { name },
  });
  revalidatePath("/profile");
  revalidatePath("/");
  redirect("/profile?saved=1");
}

export async function updateProfileImage(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) {
    redirect("/profile?error=image");
  }
  if (!file.type.startsWith("image/")) {
    redirect("/profile?error=image");
  }
  if (file.size > 5 * 1024 * 1024) {
    redirect("/profile?error=imagesize");
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const bytes = Buffer.from(await file.arrayBuffer());
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const filename = `${session.user.id}.${ext}`;
  await writeFile(path.join(dir, filename), bytes);
  const imageUrl = `/uploads/${filename}?t=${Date.now()}`;

  await prisma.user.update({
    where: { id: session.user.id },
    data: { image: imageUrl },
  });
  revalidatePath("/profile");
  revalidatePath("/");
  redirect("/profile?saved=1");
}

export async function updatePassword(formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const current = String(formData.get("currentPassword") || "");
  const next = String(formData.get("newPassword") || "");
  if (next.length < 6) {
    redirect("/profile?error=password");
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.passwordHash) {
    redirect("/profile?error=password");
  }
  const ok = await bcrypt.compare(current, user.passwordHash);
  if (!ok) {
    redirect("/profile?error=wrongpassword");
  }
  const passwordHash = await bcrypt.hash(next, 10);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { passwordHash },
  });
  redirect("/profile?saved=1");
}