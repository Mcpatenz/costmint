"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { AuthError } from "next-auth";

import { signIn } from "@/auth";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");
  const from = String(formData.get("from") || "");
  const errorTarget = from === "modal" ? "/?auth=login&error=invalid" : "/login?error=invalid";
  if (!email || !password) {
    redirect(errorTarget);
  }
  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AuthError) {
      redirect(errorTarget);
    }
    throw error;
  }
}
