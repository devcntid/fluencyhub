/* eslint-disable @next/next/no-img-element */

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LandingIcon } from "@/components/landing/LandingIcon";
import type { UpcomingOfflineClass } from "@/lib/db/lessons.queries";
import { formatTimeWIB } from "@/lib/utils/date";

function formatIdDateParts(date: Date) {
  const dayNum = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
  const monthShort = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    timeZone: "Asia/Jakarta",
  })
    .format(date)
    .toUpperCase();
  const weekdayShort = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    timeZone: "Asia/Jakarta",
  }).format(date);
  const fullDate = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
  return { dayNum, monthShort, weekdayShort, fullDate };
}

function splitLocation(text?: string | null): { place: string; detail: string | null } {
  const raw = (text || "").trim();
  if (!raw) {
    return { place: "Lokasi Tatap Muka Offline", detail: "Akan diinformasikan oleh instruktur" };
  }
  const dashIdx = raw.indexOf("—");
  if (dashIdx > 0) {
    return {
      place: raw.slice(0, dashIdx).trim(),
      detail: raw.slice(dashIdx + 1).trim() || null,
    };
  }
  const commaIdx = raw.indexOf(",");
  if (commaIdx > 0 && commaIdx < 48) {
    return {
      place: raw.slice(0, commaIdx).trim(),
      detail: raw.slice(commaIdx + 1).trim() || null,
    };
  }
  return { place: raw, detail: null };
}

function CoachAvatar({ src, name }: { src?: string | null; name?: string | null }) {
  const [failed, setFailed] = useState(false);
  const initials = (name || "TR")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name || "Instruktur"}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-6 w-6 rounded-full object-cover ring-1 ring-[#E6DED4] shrink-0"
      />
    );
  }

  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B2559] text-[10px] font-extrabold text-white">
      {initials || "TR"}
    </span>
  );
}

export function OfflineClassList({ offlineClasses }: { offlineClasses: UpcomingOfflineClass[] }) {
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());
  const [filter, setFilter] = useState<"all" | "active" | "ended">("all");
  const [submittingIds, setSubmittingIds] = useState<Record<number, boolean>>({});
  const [completedMap, setCompletedMap] = useState<Record<number, boolean>>(() => {
    const init: Record<number, boolean> = {};
    for (const c of offlineClasses) {
      if (c.isCompleted) init[c.id] = true;
    }
    return init;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  async function handleToggleAttendance(session: UpcomingOfflineClass, desiredState?: boolean) {
    if (submittingIds[session.id]) return;

    const durationMin = session.durationMinutes > 0 ? session.durationMinutes : 60;
    const startTime = session.liveClassDatetime ? new Date(session.liveClassDatetime).getTime() : 0;
    const endTime = startTime > 0 ? startTime + durationMin * 60 * 1000 : 0;
    const isEnded = endTime > 0 && currentTime.getTime() >= endTime;

    const currentCompleted = completedMap[session.id] ?? Boolean(session.isCompleted);
    const nextState = desiredState !== undefined ? desiredState : !currentCompleted;

    if (nextState && !isEnded) {
      alert(
        "Pertemuan Kelas Offline belum selesai. Status Hadir hanya dapat ditandai setelah jadwal selesai."
      );
      return;
    }

    setSubmittingIds((prev) => ({ ...prev, [session.id]: true }));
    setCompletedMap((prev) => ({ ...prev, [session.id]: nextState }));

    try {
      const res = await fetch("/api/dashboard/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: session.courseId,
          lessonId: session.id,
          isCompleted: nextState,
        }),
      });
      if (!res.ok) throw new Error("Failed to record attendance");
      router.refresh();
    } catch (err) {
      console.error(err);
      setCompletedMap((prev) => ({ ...prev, [session.id]: currentCompleted }));
    } finally {
      setSubmittingIds((prev) => ({ ...prev, [session.id]: false }));
    }
  }

  if (offlineClasses.length === 0) {
    return (
      <div className="rounded-2xl sm:rounded-3xl border border-[#E6DED4] bg-white p-8 sm:p-12 text-center shadow-xs space-y-3">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF4EC] border border-[#F26A12]/25 text-[#C2530A]">
          <LandingIcon name="MapPin" size={28} color="currentColor" />
        </div>
        <h3 className="text-base sm:text-lg font-extrabold text-[#0B2559]">
          Belum Ada Jadwal Kelas Offline
        </h3>
        <p className="text-xs sm:text-sm text-zinc-500 max-w-md mx-auto leading-relaxed">
          Jadwal pertemuan tatap muka beserta lokasi kelas akan muncul otomatis di sini setelah
          diatur oleh instruktur.
        </p>
      </div>
    );
  }

  const sessionsWithStatus = offlineClasses.map((session) => {
    const durationMin = session.durationMinutes > 0 ? session.durationMinutes : 60;
    const startTime = session.liveClassDatetime ? new Date(session.liveClassDatetime).getTime() : 0;
    const endTime = startTime > 0 ? startTime + durationMin * 60 * 1000 : 0;
    const startDate = startTime > 0 ? new Date(startTime) : null;
    const endDate = endTime > 0 ? new Date(endTime) : null;

    const nowMs = currentTime.getTime();
    const isEnded = endTime > 0 && nowMs >= endTime;
    const isLiveNow = startTime > 0 && nowMs >= startTime && nowMs < endTime;
    const isStartingSoon = startTime > 0 && nowMs >= startTime - 60 * 60 * 1000 && nowMs < startTime;

    return {
      session,
      durationMin,
      startDate,
      endDate,
      isEnded,
      isLiveNow,
      isStartingSoon,
    };
  });

  const sortedSessions = [...sessionsWithStatus].sort((a, b) => {
    const getPriority = (item: (typeof sessionsWithStatus)[number]) => {
      if (item.isLiveNow) return 0;
      if (item.isStartingSoon) return 1;
      if (!item.isEnded) return 2;
      return 3;
    };

    const prioA = getPriority(a);
    const prioB = getPriority(b);
    if (prioA !== prioB) return prioA - prioB;

    if (prioA < 3) {
      const timeA = a.startDate ? a.startDate.getTime() : Infinity;
      const timeB = b.startDate ? b.startDate.getTime() : Infinity;
      return timeA - timeB;
    }

    const timeA = a.startDate ? a.startDate.getTime() : 0;
    const timeB = b.startDate ? b.startDate.getTime() : 0;
    return timeB - timeA;
  });

  const activeCount = sortedSessions.filter((s) => !s.isEnded).length;
  const endedCount = sortedSessions.filter((s) => s.isEnded).length;

  const filteredSessions = sortedSessions.filter((s) => {
    if (filter === "active") return !s.isEnded;
    if (filter === "ended") return s.isEnded;
    return true;
  });

  const attendedCount = Object.values(completedMap).filter(Boolean).length;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Offline Class Banner */}
      <div className="rounded-2xl border border-[#E6DED4] bg-gradient-to-r from-[#0B2559] via-[#10306F] to-[#163D8A] p-4 sm:p-5 text-white shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F26A12] text-white">
              Kelas Offline Tatap Muka
            </span>
            <span className="text-[11px] font-semibold text-blue-200">
              Jadwal &amp; Lokasi Diatur Oleh Instruktur
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
            Jadwal Pertemuan Tatap Muka Langsung
          </h3>
          <p className="text-xs text-blue-100/85 leading-relaxed">
            Hadir sesuai jadwal dan lokasi yang ditetapkan instruktur untuk praktik berbicara
            langsung bersama Coach.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-center sm:text-left">
            <div className="text-[10px] text-blue-200 font-bold uppercase tracking-wider">
              Kehadiran Kamu
            </div>
            <div className="text-base font-extrabold text-white mt-0.5">
              {attendedCount} / {offlineClasses.length} Sesi
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "all" as const, label: `Semua (${offlineClasses.length})` },
          { id: "active" as const, label: `Akan Datang (${activeCount})` },
          { id: "ended" as const, label: `Selesai (${endedCount})` },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              filter === f.id
                ? "bg-[#0B2559] text-white shadow-xs"
                : "bg-white text-zinc-600 border border-[#E6DED4] hover:border-[#0B2559]/30 hover:text-[#0B2559]"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Sessions Grid */}
      {filteredSessions.length === 0 ? (
        <div className="rounded-2xl border border-[#E6DED4] bg-white p-8 text-center text-xs font-semibold text-zinc-500">
          Tidak ada jadwal pertemuan offline pada filter ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredSessions.map(({ session, durationMin, startDate, endDate, isEnded, isLiveNow, isStartingSoon }) => {
            const isAttended = Boolean(completedMap[session.id]);
            const dateParts = startDate ? formatIdDateParts(startDate) : null;
            const loc = splitLocation(session.locationText);
            const mapsHref =
              session.mapsUrl ||
              (session.locationText
                ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    session.locationText
                  )}`
                : null);

            const statusBadge = isLiveNow ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Berlangsung
              </span>
            ) : isStartingSoon ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[10.5px] font-extrabold text-amber-700">
                Segera Dimulai
              </span>
            ) : isEnded ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 border border-zinc-200 px-2.5 py-1 text-[10.5px] font-bold text-zinc-600">
                Selesai
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2.5 py-1 text-[10.5px] font-extrabold text-[#0062D1]">
                Terjadwal
              </span>
            );

            return (
              <article
                key={session.id}
                className="group relative overflow-hidden rounded-2xl border border-[#E6DED4] bg-white shadow-[0_2px_10px_rgba(11,37,89,0.04)] hover:shadow-[0_10px_28px_rgba(11,37,89,0.09)] hover:border-[#0B2559]/25 transition-all duration-200 flex flex-col justify-between"
              >
                {/* Top Accent Strip */}
                <div
                  className={`h-1.5 w-full ${
                    isLiveNow
                      ? "bg-emerald-500"
                      : isEnded
                      ? "bg-zinc-300"
                      : "bg-gradient-to-r from-[#0B2559] via-[#0073F5] to-[#F26A12]"
                  }`}
                />

                <div className="p-5 flex-1 flex flex-col gap-4">
                  {/* Top Row: Course Pill & Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4EC] border border-[#F26A12]/25 px-2.5 py-1 text-[10.5px] font-extrabold text-[#C2530A]">
                      <LandingIcon name="MapPin" size={11} color="currentColor" />
                      <span className="truncate max-w-[220px]">{session.courseTitle}</span>
                    </span>
                    {statusBadge}
                  </div>

                  {/* Date Tile + Title & Module */}
                  <div className="flex items-start gap-3.5">
                    {dateParts ? (
                      <div
                        className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-2xl border text-center shadow-2xs ${
                          isLiveNow
                            ? "border-emerald-200 bg-emerald-600 text-white"
                            : isEnded
                            ? "border-zinc-200 bg-zinc-100 text-zinc-600"
                            : "border-[#0B2559] bg-[#0B2559] text-white"
                        }`}
                      >
                        <span
                          className={`text-[9.5px] font-extrabold uppercase tracking-wider ${
                            isEnded ? "text-zinc-500" : "text-[#FDBA74]"
                          }`}
                        >
                          {dateParts.monthShort}
                        </span>
                        <span className="text-xl font-extrabold leading-none mt-0.5 tabular-nums">
                          {dateParts.dayNum}
                        </span>
                        <span
                          className={`text-[9.5px] font-semibold mt-0.5 ${
                            isEnded ? "text-zinc-400" : "text-blue-200"
                          }`}
                        >
                          {dateParts.weekdayShort}
                        </span>
                      </div>
                    ) : (
                      <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#E6DED4] bg-[#FBF6F1] text-[#0B2559]">
                        <LandingIcon name="Calendar" size={22} color="currentColor" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-zinc-400 line-clamp-1">
                        {session.moduleName}
                      </p>
                      <h4 className="mt-0.5 text-base sm:text-[17px] font-extrabold text-[#0B2559] leading-snug">
                        {session.title}
                      </h4>
                      <p className="mt-1 text-xs font-semibold text-[#3D4760]">
                        {dateParts ? dateParts.fullDate : "Tanggal belum ditentukan"}
                      </p>
                    </div>
                  </div>

                  {/* Time & Instructor Compact Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="flex items-center gap-2.5 rounded-xl border border-[#EFE7DC] bg-[#FBF6F1]/60 px-3 py-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-[#E6DED4] text-[#0062D1]">
                        <LandingIcon name="Clock" size={14} color="currentColor" />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          Waktu Sesi
                        </span>
                        <span className="block truncate text-xs font-extrabold text-[#0B2559]">
                          {startDate
                            ? `${formatTimeWIB(startDate)}${endDate ? ` – ${formatTimeWIB(endDate)}` : ""} WIB`
                            : "Menunggu jadwal"}
                        </span>
                        {startDate && (
                          <span className="block text-[10.5px] font-medium text-zinc-500">
                            Durasi {durationMin} menit
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 rounded-xl border border-[#EFE7DC] bg-[#FBF6F1]/60 px-3 py-2.5">
                      <CoachAvatar src={session.coachAvatar} name={session.coachName} />
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          Instruktur
                        </span>
                        <span className="block truncate text-xs font-extrabold text-[#0B2559]">
                          {session.coachName}
                        </span>
                        <span className="block text-[10.5px] font-medium text-zinc-500">
                          Coach Tatap Muka
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Clean Venue / Location Card */}
                  <div className="rounded-xl border border-[#F26A12]/25 bg-gradient-to-br from-[#FFF9F4] to-[#FBF6F1] p-3.5">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF4EC] border border-[#F26A12]/30 text-[#C2530A] mt-0.5">
                        <LandingIcon name="MapPin" size={14} color="currentColor" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#C2530A]">
                          Lokasi Pertemuan
                        </span>
                        <p className="mt-0.5 text-xs sm:text-[13px] font-extrabold text-[#0B2559] leading-snug">
                          {loc.place}
                        </p>
                        {loc.detail && (
                          <p className="mt-0.5 text-[11.5px] text-zinc-600 leading-relaxed">
                            {loc.detail}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Single Clean Action Footer */}
                <div className="px-5 pb-4 pt-3 border-t border-[#F0EAE2] bg-[#FCF9F6] flex flex-wrap items-center justify-between gap-2.5">
                  {mapsHref ? (
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#0B2559] hover:bg-[#133882] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition"
                    >
                      <LandingIcon name="MapPin" size={13} color="#fff" />
                      <span>Buka Lokasi di Google Maps</span>
                      <LandingIcon name="ExternalLink" size={11} color="#fff" />
                    </a>
                  ) : (
                    <span className="text-[11px] font-semibold text-zinc-400">
                      Diatur oleh Instruktur
                    </span>
                  )}

                  {isEnded && (
                    <button
                      type="button"
                      disabled={Boolean(submittingIds[session.id])}
                      onClick={() => handleToggleAttendance(session)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-extrabold transition cursor-pointer ${
                        isAttended
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                          : "bg-white text-[#0B2559] border border-[#E6DED4] hover:border-[#0B2559]/35"
                      }`}
                    >
                      <LandingIcon name="CheckCircle" size={13} color="currentColor" />
                      <span>{isAttended ? "Sudah Hadir" : "Tandai Hadir"}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
