"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

export function AuthToast() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const error = searchParams.get("error");
    const registered = searchParams.get("registered");
    const loggedOut = searchParams.get("loggedOut");
    const reset = searchParams.get("reset");

    if (registered === "1") {
      toast.success("Account created successfully. Please sign in.");
    }
    if (error === "exists") {
      toast.error("Email already registered. Please log in.");
    }
    if (error === "unavailable") {
      toast.error("Account creation is temporarily unavailable. Please try again later.");
    }
    if (error === "invalid") {
      toast.error(pathname === "/" && searchParams.get("auth") === "register"
        ? "Check your details and try again."
        : "Invalid email or password.");
    }
    if (error === "mail") {
      toast.error("Could not send reset email. Check SMTP settings.");
    }
    if (reset === "1") {
      toast.success("Temporary password sent. Check your email.");
    }
    if (loggedOut === "1") {
      toast.success("Signed out.");
    }

    if (registered || error || loggedOut || reset) {
      const params = new URLSearchParams(searchParams.toString());
      params.delete("registered");
      params.delete("error");
      params.delete("loggedOut");
      params.delete("reset");
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  }, [searchParams, router, pathname]);

  return null;
}
