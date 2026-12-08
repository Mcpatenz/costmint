"use client";

import { useEffect, useState } from "react";

type Action = (formData: FormData) => void | Promise<void>;

export function ProfileAvatarForm({
  action,
  initialImage,
  fallback,
}: {
  action: Action;
  initialImage?: string | null;
  fallback: string;
}) {
  const [preview, setPreview] = useState<string | null>(initialImage ?? null);

  useEffect(() => {
    return () => {
      if (preview && preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-20 w-20 overflow-hidden rounded-full border border-white/10 bg-white/[0.06]">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="Profile preview"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-2xl font-semibold text-white/60">
            {fallback}
          </span>
        )}
      </div>
      <form action={action} className="space-y-2">
        <input
          type="file"
          name="image"
          accept="image/png,image/jpeg,image/webp"
          required
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const next = URL.createObjectURL(file);
            setPreview((current) => {
              if (current && current.startsWith("blob:")) {
                URL.revokeObjectURL(current);
              }
              return next;
            });
          }}
          className="block text-sm text-white/70 file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:text-xs file:font-semibold file:text-slate-950 hover:file:bg-emerald-200"
        />
        <p className="text-xs text-white/35">PNG, JPG, or WEBP. Max 5MB.</p>
        <button
          type="submit"
          className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/[0.06]"
        >
          Upload photo
        </button>
      </form>
    </div>
  );
}
