"use client";

import { useState } from "react";

export function ImpersonationBanner({
  targetName,
  targetEmail,
  targetRole,
  adminName,
}: {
  targetName?: string | null;
  targetEmail?: string | null;
  targetRole?: string | null;
  adminName?: string | null;
}) {
  const [exiting, setExiting] = useState(false);

  async function handleExit() {
    setExiting(true);
    try {
      const res = await fetch("/api/admin/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: null }),
      });
      const json = (await res.json().catch(() => ({}))) as { redirectTo?: string };
      window.location.href = json.redirectTo || "/";
    } catch {
      setExiting(false);
    }
  }

  const roleLabel =
    targetRole === "instructor"
      ? "Instruktur"
      : targetRole === "admin"
      ? "Admin"
      : "Learner / Siswa";

  return (
    <div className="relative z-50 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#0B2559] via-[#133882] to-[#C2530A] px-4 py-2 text-xs text-white shadow-md">
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-200 border border-white/20">
          👁️ Mode Super Admin
        </span>
        <span className="truncate">
          {adminName ? `${adminName} sedang ` : "Sedang "}
          masuk ke panel <strong>{targetName || targetEmail || "Pengguna"}</strong>{" "}
          <span className="opacity-80">({roleLabel})</span>
        </span>
      </div>
      <button
        type="button"
        disabled={exiting}
        onClick={handleExit}
        className="shrink-0 cursor-pointer rounded-lg bg-white px-3 py-1 text-[11px] font-extrabold text-[#0B2559] shadow-xs transition hover:bg-[#FFF4EC] disabled:opacity-60"
      >
        {exiting ? "Kembali..." : "← Kembali ke Panel Admin"}
      </button>
    </div>
  );
}
