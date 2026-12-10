import Link from "next/link";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { sendMail } from "@/lib/mail";
import { getRequestOrigin } from "@/lib/request-origin";

const schema = z.object({
  email: z.string().email(),
});

async function forgotPasswordAction(formData: FormData) {
  "use server";
  const parsed = schema.safeParse({
    email: String(formData.get("email") || "").trim().toLowerCase(),
  });
  if (!parsed.success) {
    redirect("/forgot-password?error=invalid");
  }

  const email = parsed.data.email;
  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const tempPassword = randomBytes(6).toString("base64url");
    const passwordHash = await bcrypt.hash(tempPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    try {
      const origin = await getRequestOrigin();

      await sendMail({
        to: email,
        subject: "Your CostMint temporary password",
        text: `Hi${user.name ? ` ${user.name}` : ""},\n\nYour temporary CostMint password is: ${tempPassword}\n\nSign in at ${origin}/login and then change your password from your profile.\n`,
        html: `<p>Hi${user.name ? ` ${user.name}` : ""},</p><p>Your temporary CostMint password is:</p><p style="font-size:18px;font-weight:700;letter-spacing:1px">${tempPassword}</p><p>Sign in and then change your password from your profile.</p>`,
      });
    } catch (error) {
      console.error("Failed to send reset email", error);
      redirect("/forgot-password?error=mail");
    }
  }

  redirect("/login?reset=1");
}

export const instant = false;

export default async function ForgotPasswordPage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-24">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-emerald-300/70">
          Password reset
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">
          Forgot password
        </h1>
        <p className="mt-1 text-sm text-white/45">
          Enter your registered email. We&apos;ll send a temporary password.
        </p>
        <form action={forgotPasswordAction} className="mt-6 space-y-4">
          <label className="block text-sm text-white/70">
            Email
            <input
              name="email"
              type="email"
              required
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-white outline-none focus:border-emerald-400/50"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200"
          >
            Send temporary password
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-white/45">
          Remembered it?{" "}
          <Link href="/login" className="text-emerald-300 hover:text-emerald-200">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
