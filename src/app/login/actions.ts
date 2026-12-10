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
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    // A failed sign-in comes back as a URL with an `error` query parameter.
    // A successful one points at the callback URL, which NextAuth builds from
    // AUTH_URL/NEXTAUTH_URL (often http://localhost:3000), so do not follow
    // it. Send the user to /dashboard on the host they used below instead.
    if (typeof result === "string" && /[?&]error=/.test(result)) {
      redirect(errorTarget);
    }
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof AuthError) {
      redirect(errorTarget);
    }
    throw error;
  }

  redirect("/dashboard");
}
