import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { PasswordInput } from "@/components/password-input";
import { ProfileAvatarForm } from "@/components/profile-avatar-form";
import { prisma } from "@/lib/prisma";
import {
  updatePassword,
  updateProfile,
  updateProfileImage,
} from "./actions";

export const instant = false;

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) redirect("/login");
  const sp = await searchParams;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-28 sm:px-6 lg:px-8">
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-emerald-300/70">
        Account
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
        Profile
      </h1>
      <p className="mt-2 text-sm text-white/45">{user.email}</p>

      {sp.saved ? (
        <p className="mt-4 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-200">
          Changes saved.
        </p>
      ) : null}
      {sp.error === "invalid" ? (
        <p className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">
          Invalid name.
        </p>
      ) : null}
      {sp.error === "image" ? (
        <p className="mt-4 rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
          Please choose a valid image file.
        </p>
      ) : null}
      {sp.error === "imagesize" ? (
        <p className="mt-4 rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
          Image must be 5MB or smaller.
        </p>
      ) : null}
      {sp.error === "password" ? (
        <p className="mt-4 rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
          New password must be at least 6 characters.
        </p>
      ) : null}
      {sp.error === "wrongpassword" ? (
        <p className="mt-4 rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
          Current password is incorrect.
        </p>
      ) : null}

      <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
        <h2 className="text-sm font-semibold text-white">Avatar</h2>
        <div className="mt-4">
          <ProfileAvatarForm
            action={updateProfileImage}
            initialImage={user.image}
            fallback={(user.name || user.email || "U").charAt(0).toUpperCase()}
          />
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
        <h2 className="text-sm font-semibold text-white">Basic info</h2>
        <form action={updateProfile} className="mt-4 space-y-4">
          <label className="block text-sm text-white/70">
            Name
            <input
              name="name"
              defaultValue={user.name ?? ""}
              maxLength={80}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-white outline-none focus:border-emerald-400/50"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-200"
          >
            Save profile
          </button>
        </form>
      </section>

      <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl">
        <h2 className="text-sm font-semibold text-white">Change password</h2>
        <form action={updatePassword} className="mt-4 space-y-4">
          <PasswordInput
            name="currentPassword"
            label="Current password"
            autoComplete="current-password"
          />
          <PasswordInput
            name="newPassword"
            label="New password"
            autoComplete="new-password"
            minLength={6}
          />
          <button
            type="submit"
            className="rounded-full border border-white/15 px-5 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/[0.06]"
          >
            Update password
          </button>
        </form>
      </section>
    </div>
  );
}