import Link from "next/link";
import { connection } from "next/server";

import { getOptionalSession, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function NavAuth() {
  await connection();
  const session = await getOptionalSession();

  if (session?.user) {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, image: true },
    });
    const name = dbUser?.name ?? session.user.name ?? "Profile";
    const email = dbUser?.email ?? session.user.email ?? "";
    const image = dbUser?.image ?? session.user.image ?? null;
    const initial = (name || email || "U").charAt(0).toUpperCase();

    return (
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-200"
        >
          Dashboard
        </Link>
        <Link
          href="/profile"
          className="inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-emerald-400/20 text-[11px] font-bold text-emerald-100 ring-1 ring-white/10 transition hover:bg-white/[0.08]"
          aria-label="Open profile"
          title={name}
        >
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center">{initial}</span>
          )}
        </Link>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/?loggedOut=1" });
          }}
        >
          <button
            type="submit"
            className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/[0.06] hover:text-white"
          >
            Log out
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <Link
        href="/?auth=login"
        className="inline-flex items-center rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/[0.06] hover:text-white"
      >
        Log in
      </Link>
      <Link
        href="/?auth=register"
        className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-200"
      >
        Register
      </Link>
    </div>
  );
}
