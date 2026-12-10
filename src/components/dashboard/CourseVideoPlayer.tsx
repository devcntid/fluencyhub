"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { LandingIcon } from "@/components/landing/LandingIcon";
import { ProtectedVideoPlayer } from "@/components/video/ProtectedVideoPlayer";
import { formatIdr } from "@/lib/utils/cn";
import type { CourseStageAccess } from "@/lib/courses/staged-unlock";
import type { PlayerSection, PlayerLesson } from "@/lib/db/lessons.queries";

function getLessonMeta(contentType: string) {
  if (contentType === "live_class") {
    return {
      label: "Live Zoom",
      shortLabel: "Live",
      icon: "Video",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      btnBg: "bg-rose-600",
    };
  }
  if (contentType === "document") {
    return {
      label: "Dokumen PDF",
      shortLabel: "PDF",
      icon: "FileText",
      badgeClass: "bg-blue-50 text-[#0062D1] border-blue-200",
      btnBg: "bg-[#0B2559]",
    };
  }
  if (contentType === "text") {
    return {
      label: "Materi Bacaan",
      shortLabel: "Bacaan",
      icon: "BookOpen",
      badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
      btnBg: "bg-[#C2530A]",
    };
  }
  return {
    label: "Video Materi",
    shortLabel: "Video",
    icon: "Play",
    badgeClass: "bg-[#FBF6F1] text-[#0B2559] border-[#E6DED4]",
    btnBg: "bg-[#0073F5]",
  };
}

export function CourseVideoPlayer({
  course,
  curriculum,
  overallProgress,
  initialLessonId,
  stageAccessList = [],
}: {
  course: { id: number; title: string; thumbnail_url?: string | null; thumbnailUrl?: string | null };
  curriculum: PlayerSection[];
  overallProgress?: { total: number; completed: number };
  initialLessonId?: number;
  stageAccessList?: CourseStageAccess[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlLessonRaw = searchParams.get("lesson");
  const parsedUrlLesson =
    urlLessonRaw && !Number.isNaN(Number(urlLessonRaw)) ? Number(urlLessonRaw) : null;

  const [activeLessonId, setActiveLessonId] = useState<number | null>(
    parsedUrlLesson ?? initialLessonId ?? null
  );
  const [prevUrlLesson, setPrevUrlLesson] = useState<number | null>(parsedUrlLesson);

  // Sync if URL query param changes externally (e.g. course switch or browser back/forward)
  if (parsedUrlLesson !== prevUrlLesson) {
    setPrevUrlLesson(parsedUrlLesson);
    setActiveLessonId(parsedUrlLesson);
  }

  const playerCardRef = useRef<HTMLDivElement>(null);
  const playlistScrollRef = useRef<HTMLDivElement>(null);
  const pendingScrollModeRef = useRef<"force" | "keep-in-view" | null>(
    parsedUrlLesson || initialLessonId ? "force" : null
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lockedPromptLesson, setLockedPromptLesson] = useState<PlayerLesson | null>(null);
  const [localCompletedMap, setLocalCompletedMap] = useState<Record<number, boolean>>({});
  const [seqLockNotice, setSeqLockNotice] = useState<{
    targetTitle: string;
    requiredLesson: PlayerLesson;
  } | null>(null);

  const isLessonCompleted = useCallback(
    (l: PlayerLesson) => localCompletedMap[l.id] ?? l.isCompleted,
    [localCompletedMap]
  );

  // Build per-course sequential unlock map (user must watch lessons in order)
  const sequentialLockInfo = useMemo(() => {
    const lockedMap = new Map<number, PlayerLesson>();
    const byCourse = new Map<number, PlayerLesson[]>();
    for (const sec of curriculum) {
      for (const l of sec.lessons) {
        const cid = l.courseId || course.id;
        const arr = byCourse.get(cid) || [];
        arr.push(l);
        byCourse.set(cid, arr);
      }
    }
    for (const lessons of byCourse.values()) {
      for (let i = 1; i < lessons.length; i++) {
        const current = lessons[i];
        const prev = lessons[i - 1];
        if (!isLessonCompleted(current) && !isLessonCompleted(prev)) {
          // Find the first uncompleted prerequisite lesson in this course
          const firstTodo = lessons.slice(0, i).find((item) => !isLessonCompleted(item)) || prev;
          lockedMap.set(current.id, firstTodo);
        }
      }
    }
    return lockedMap;
  }, [curriculum, course.id, isLessonCompleted]);

  const stageAccessByCourseId = useMemo(() => {
    const map = new Map<number, CourseStageAccess>();
    for (const item of stageAccessList) {
      map.set(item.courseId, item);
    }
    return map;
  }, [stageAccessList]);

  // Grid search, status filter & collapsed sections
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "todo" | "done">("all");
  const [collapsedSections, setCollapsedSections] = useState<Record<number, boolean>>({});

  // Notes state
  const [showNotes, setShowNotes] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [noteStatus, setNoteStatus] = useState("");

  const scrollPlayerIntoPosition = useCallback((mode: "force" | "keep-in-view") => {
    if (typeof window === "undefined") return;
    const el = playerCardRef.current;
    if (!el) return;

    const topOffset = 84; // 72px sticky dashboard topbar + 12px breathing room
    const rect = el.getBoundingClientRect();

    if (mode === "keep-in-view") {
      // Keep the viewport completely still when the player is already comfortably in view
      const isComfortablyInView = rect.top >= -40 && rect.top <= window.innerHeight * 0.45;
      if (isComfortablyInView) return;
    }

    const targetY = Math.max(0, window.scrollY + rect.top - topOffset);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }, []);

  function handleSelectLesson(lessonId: number, bypassSequentialCheck = false) {
    // Cek jika materi masih terkunci (akses bertahap per 8 pertemuan ATAU urutan video)
    for (const sec of curriculum) {
      const target = sec.lessons.find((l) => l.id === lessonId);
      if (target) {
        if (target.isLocked) {
          setLockedPromptLesson(target);
          return;
        }
        if (!bypassSequentialCheck) {
          const requiredLesson = sequentialLockInfo.get(target.id);
          if (requiredLesson) {
            setSeqLockNotice({ targetTitle: target.title, requiredLesson });
            return;
          }
        }
        break;
      }
    }

    setSeqLockNotice(null);
    const wasAlreadyWatching = Boolean(activeLessonId);
    pendingScrollModeRef.current = wasAlreadyWatching ? "keep-in-view" : "force";

    setActiveLessonId(lessonId);
    setNoteContent("");
    setNoteStatus("");

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.set("lesson", String(lessonId));
      window.history.replaceState(null, "", `?${params.toString()}`);
    }
  }

  function handleClosePlayer() {
    pendingScrollModeRef.current = null;
    setActiveLessonId(null);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      params.delete("lesson");
      const qs = params.toString();
      window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
    }
  }

  // Keep viewport anchored consistently on the player (never jump back to hero banner top)
  // and keep the active lesson visible inside the playlist sidebar without scrolling the window.
  useEffect(() => {
    if (!activeLessonId) return;

    const scrollMode = pendingScrollModeRef.current;
    pendingScrollModeRef.current = null;

    const rafId = window.requestAnimationFrame(() => {
      if (scrollMode) {
        scrollPlayerIntoPosition(scrollMode);
      }

      const listEl = playlistScrollRef.current;
      if (listEl) {
        const activeBtn = listEl.querySelector<HTMLElement>(`[data-lesson-id="${activeLessonId}"]`);
        if (activeBtn) {
          const itemTop = activeBtn.offsetTop;
          const itemBottom = itemTop + activeBtn.offsetHeight;
          const viewTop = listEl.scrollTop;
          const viewBottom = viewTop + listEl.clientHeight;
          if (itemTop < viewTop || itemBottom > viewBottom) {
            listEl.scrollTo({
              top: Math.max(0, itemTop - listEl.clientHeight / 2 + activeBtn.offsetHeight / 2),
              behavior: "smooth",
            });
          }
        }
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [activeLessonId, scrollPlayerIntoPosition]);

  function toggleSection(sectionId: number) {
    setCollapsedSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
  }

  // Find active lesson
  const activeLesson: PlayerLesson | null = useMemo(() => {
    if (!activeLessonId) return null;
    for (const sec of curriculum) {
      const found = sec.lessons.find((l) => l.id === activeLessonId);
      if (found) return found;
    }
    return null;
  }, [curriculum, activeLessonId]);

  const markLessonCompleted = useCallback(
    async (lesson: PlayerLesson) => {
      if (isLessonCompleted(lesson)) return;
      // Optimistically mark complete so next lesson unlocks immediately
      setLocalCompletedMap((prev) => ({ ...prev, [lesson.id]: true }));
      try {
        const res = await fetch("/api/dashboard/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            courseId: lesson.courseId || course.id,
            lessonId: lesson.id,
            isCompleted: true,
          }),
        });
        if (!res.ok) throw new Error("Failed to mark lesson complete");
        router.refresh();
      } catch (err) {
        console.error(err);
      }
    },
    [course.id, isLessonCompleted, router]
  );

  async function handleToggleComplete() {
    if (!activeLesson || isSubmitting) return;
    const nextCompleted = !isLessonCompleted(activeLesson);
    setIsSubmitting(true);
    setLocalCompletedMap((prev) => ({ ...prev, [activeLesson.id]: nextCompleted }));
    try {
      const res = await fetch("/api/dashboard/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: activeLesson.courseId || course.id,
          lessonId: activeLesson.id,
          isCompleted: nextCompleted,
        }),
      });
      if (!res.ok) throw new Error("Failed to update progress");
      router.refresh();
    } catch (err) {
      console.error(err);
      setLocalCompletedMap((prev) => ({ ...prev, [activeLesson.id]: !nextCompleted }));
      alert("Gagal memperbarui progres. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // Load note content for active lesson
  useEffect(() => {
    if (!activeLessonId) return;
    let isMounted = true;

    fetch(`/api/dashboard/notes?lessonId=${activeLessonId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        setNoteContent(data?.note?.content || "");
      })
      .catch((err) => console.error("Failed to load note:", err));

    return () => {
      isMounted = false;
    };
  }, [activeLessonId]);

  async function handleSaveNote() {
    if (!activeLessonId || isSavingNote) return;
    setIsSavingNote(true);
    setNoteStatus("Menyimpan...");
    try {
      const res = await fetch("/api/dashboard/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: activeLessonId,
          content: noteContent,
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      setNoteStatus("Tersimpan!");
      setTimeout(() => setNoteStatus(""), 3000);
    } catch (err) {
      console.error(err);
      setNoteStatus("Gagal menyimpan");
    } finally {
      setIsSavingNote(false);
    }
  }

  function handleDownloadNote() {
    if (!activeLesson) return;
    const blob = new Blob([noteContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Catatan - ${activeLesson.title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const allFlatLessons = useMemo(() => curriculum.flatMap((s) => s.lessons), [curriculum]);

  // Filtered curriculum for Grid View
  const filteredCurriculum = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return curriculum
      .map((sec) => {
        const secMatches =
          !q ||
          sec.title.toLowerCase().includes(q) ||
          (sec.courseTitle?.toLowerCase().includes(q) ?? false);

        const lessons = sec.lessons.filter((l) => {
          const done = isLessonCompleted(l);
          if (statusFilter === "done" && !done) return false;
          if (statusFilter === "todo" && done) return false;
          if (!q) return true;
          return (
            secMatches ||
            l.title.toLowerCase().includes(q) ||
            (l.courseTitle?.toLowerCase().includes(q) ?? false)
          );
        });

        return { ...sec, lessons };
      })
      .filter((sec) => sec.lessons.length > 0);
  }, [curriculum, searchQuery, statusFilter, isLessonCompleted]);

  const sequentialLockModal = seqLockNotice ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2559]/60 p-4 backdrop-blur-xs"
      onClick={() => setSeqLockNotice(null)}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-[#E6DED4] bg-white p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 border border-blue-200 text-[#0B2559]">
            <LandingIcon name="Lock" size={22} color="currentColor" />
          </div>
          <button
            type="button"
            onClick={() => setSeqLockNotice(null)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 text-xs font-bold cursor-pointer"
            aria-label="Tutup"
          >
            ✕
          </button>
        </div>

        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0062D1]">
            🔒 Urutan Belajar Bertahap
          </span>
          <h3 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-extrabold text-[#0B2559] leading-snug">
            Selesaikan Materi Sebelumnya Dulu
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
            Agar belajarmu runtut, materi <strong className="text-[#0B2559]">{seqLockNotice.targetTitle}</strong> akan terbuka otomatis setelah kamu menyelesaikan:
          </p>
        </div>

        <div className="rounded-2xl border border-[#E6DED4] bg-[#FBF6F1] p-3.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Materi yang Perlu Diselesaikan Sekarang
          </p>
          <p className="text-sm font-extrabold text-[#0B2559] mt-0.5">
            {seqLockNotice.requiredLesson.title}
          </p>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSeqLockNotice(null)}
            className="w-1/3 rounded-xl border border-[#E6DED4] bg-white hover:bg-[#FBF6F1] px-4 py-2.5 text-xs font-bold text-[#3D4760] transition cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              const nextId = seqLockNotice.requiredLesson.id;
              setSeqLockNotice(null);
              handleSelectLesson(nextId, true);
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2559] hover:bg-[#133882] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition cursor-pointer"
          >
            <span>Tonton Materi Ini &rarr;</span>
          </button>
        </div>
      </div>
    </div>
  ) : null;

  const lockedModal = (() => {
    if (!lockedPromptLesson) return null;
    const cid = lockedPromptLesson.courseId || course.id;
    const stageInfo = stageAccessByCourseId.get(cid);
    const nextStage = stageInfo?.nextStageNumber ?? lockedPromptLesson.requiredStage ?? 2;
    const rangeStart = stageInfo?.nextRangeStart ?? (nextStage - 1) * 8 + 1;
    const rangeEnd = stageInfo?.nextRangeEnd ?? nextStage * 8;
    const price = stageInfo?.coursePrice ?? lockedPromptLesson.coursePrice ?? 99000;
    const checkoutHref = `/checkout?courseId=${cid}&stage=${nextStage}`;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2559]/60 p-4 backdrop-blur-xs"
        onClick={() => setLockedPromptLesson(null)}
      >
        <div
          className="relative w-full max-w-md rounded-3xl border border-[#E6DED4] bg-white p-6 shadow-2xl space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4EC] border border-[#F26A12]/30 text-[#C2530A]">
              <LandingIcon name="Lock" size={24} color="currentColor" />
            </div>
            <button
              type="button"
              onClick={() => setLockedPromptLesson(null)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800 text-xs font-bold cursor-pointer"
              aria-label="Tutup"
            >
              ✕
            </button>
          </div>

          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4EC] border border-[#F26A12]/30 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#C2530A]">
              🔒 Materi Tahap {lockedPromptLesson.requiredStage || nextStage}
              {lockedPromptLesson.lessonOrderIndex
                ? ` · Pertemuan ${String(lockedPromptLesson.lessonOrderIndex).padStart(2, "0")}`
                : ""}
            </span>
            <h3 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-extrabold text-[#0B2559] leading-snug">
              {lockedPromptLesson.title}
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
              Paket aktif kamu saat ini membuka{" "}
              <strong>
                Pertemuan 1–{stageInfo?.unlockedLessons ?? 8}
              </strong>{" "}
              (Tahap {stageInfo?.unlockedStages ?? 1}/{stageInfo?.totalStages ?? 3}). Buka{" "}
              <strong>8 pertemuan berikutnya (Pertemuan {rangeStart}–{rangeEnd})</strong> untuk
              melanjutkan ke materi ini.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E6DED4] bg-[#FBF6F1] p-3.5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Paket Tahap {nextStage} · 8 Pertemuan
              </p>
              <p className="text-sm font-extrabold text-[#0B2559]">
                Pertemuan {rangeStart}–{rangeEnd}
              </p>
            </div>
            <div className="text-right">
              <p className="text-base font-extrabold text-[#C2530A]">{formatIdr(price)}</p>
              <p className="text-[10px] font-medium text-zinc-500">Sekali bayar</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setLockedPromptLesson(null)}
              className="sm:w-1/3 rounded-xl border border-[#E6DED4] bg-white hover:bg-[#FBF6F1] px-4 py-2.5 text-xs font-bold text-[#3D4760] transition cursor-pointer"
            >
              Nanti Dulu
            </button>
            <Link
              href={checkoutHref}
              className="sm:flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F26A12] hover:bg-[#D65507] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition no-underline"
            >
              <LandingIcon name="Lock" size={13} color="#fff" />
              <span>
                Buka Pertemuan {rangeStart}–{rangeEnd} &rarr;
              </span>
            </Link>
          </div>
        </div>
      </div>
    );
  })();

  // ==================== PLAYER VIEW ====================
  if (activeLesson) {
    const total = allFlatLessons.length;
    const index = allFlatLessons.findIndex((l) => l.id === activeLessonId);
    const pct = total ? Math.round(((index + 1) / total) * 100) : 0;
    const prevLesson = index > 0 ? allFlatLessons[index - 1] : null;
    const nextLesson = index >= 0 && index < allFlatLessons.length - 1 ? allFlatLessons[index + 1] : null;
    const activeMeta = getLessonMeta(activeLesson.contentType);
    const activeCompleted = isLessonCompleted(activeLesson);
    const activeSeqPrereq = sequentialLockInfo.get(activeLesson.id);
    const isNextSeqLocked = Boolean(
      nextLesson && !activeCompleted && !isLessonCompleted(nextLesson) && !nextLesson.isLocked
    );
    const completedInPlaylist = allFlatLessons.filter((l) => isLessonCompleted(l)).length;

    return (
      <div className="space-y-4">
        {/* Back Strip */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleClosePlayer}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E6DED4] bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-[#0B2559] hover:bg-[#FBF6F1] transition shadow-2xs cursor-pointer"
          >
            <LandingIcon name="ArrowLeft" size={14} color="currentColor" />
            <span>Kembali ke Daftar Materi</span>
          </button>

          <span className="text-xs font-bold text-zinc-500">
            Materi {index + 1} dari {total}
          </span>
        </div>

        {/* Main Player Card */}
        <div
          ref={playerCardRef}
          className="player-shell scroll-mt-24 rounded-2xl sm:rounded-3xl border border-[#E6DED4] overflow-hidden shadow-sm bg-white"
          style={{ minHeight: "auto" }}
        >
          {/* Navy Player Topbar */}
          <div className="bg-[#0B2559] text-white px-4 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0 flex items-center gap-2.5">
              <span className="hidden sm:flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <LandingIcon name={activeMeta.icon} size={14} color="#fff" />
              </span>
              <p className="truncate font-[family-name:var(--font-heading)] text-xs sm:text-sm font-extrabold">
                {activeLesson.courseTitle || course.title}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold text-blue-100">
                {index + 1}/{total} · {pct}%
              </span>
              <button
                type="button"
                onClick={handleClosePlayer}
                aria-label="Tutup pemutar"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="player-grid">
            {/* Main Content */}
            <div className="player-main p-4 sm:p-5 lg:p-6">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-[family-name:var(--font-heading)] text-base sm:text-lg lg:text-xl font-extrabold text-[#0B2559] leading-snug">
                  {activeLesson.title}
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${activeMeta.badgeClass}`}
                >
                  <LandingIcon name={activeMeta.icon} size={12} color="currentColor" />
                  {activeMeta.label}
                </span>
              </div>

              {/* Media / Content Switch */}
              {activeLesson.contentType === "document" ||
              (activeLesson.documentUrl && !activeLesson.youtubeVideoId) ? (
                <div className="rounded-2xl border border-[#E6DED4] bg-[#FBF6F1]/50 p-4 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E6DED4]">
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0062D1] border border-blue-200/70">
                        <LandingIcon name="FileText" size={22} color="currentColor" />
                      </div>
                      <div>
                        <span className="text-[10px] font-extrabold text-[#0062D1] uppercase tracking-wider">
                          Dokumen Materi
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-[#0B2559] leading-snug">
                          {activeLesson.title}
                        </h4>
                      </div>
                    </div>
                    {activeLesson.documentUrl && (
                      <a
                        href={activeLesson.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B2559] hover:bg-[#133882] text-white text-xs font-bold shadow-xs transition shrink-0"
                      >
                        <LandingIcon name="ExternalLink" size={13} color="#fff" />
                        <span>Buka / Unduh PDF</span>
                      </a>
                    )}
                  </div>
                  {activeLesson.description && (
                    <div className="text-xs sm:text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
                      {activeLesson.description}
                    </div>
                  )}
                  {activeLesson.documentUrl?.match(/\.(pdf)($|\?)/i) && (
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E6DED4] bg-white">
                      <iframe
                        src={activeLesson.documentUrl}
                        className="h-full w-full"
                        title={activeLesson.title}
                      />
                    </div>
                  )}
                </div>
              ) : activeLesson.contentType === "text" ||
                (activeLesson.textContent && !activeLesson.youtubeVideoId) ? (
                <div className="rounded-2xl border border-[#E6DED4] bg-white p-4 sm:p-6 space-y-4">
                  <div className="flex items-start sm:items-center gap-3 pb-4 border-b border-[#F0EAE2]">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4EC] text-[#C2530A] border border-[#F26A12]/25">
                      <LandingIcon name="BookOpen" size={22} color="currentColor" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold text-[#C2530A] uppercase tracking-wider">
                        Materi Bacaan
                      </span>
                      <h4 className="text-sm sm:text-base font-bold text-[#0B2559] leading-snug">
                        {activeLesson.title}
                      </h4>
                    </div>
                  </div>
                  <div className="prose max-w-none text-zinc-700 leading-relaxed whitespace-pre-line text-xs sm:text-sm">
                    {activeLesson.textContent || activeLesson.description || "Belum ada isi materi."}
                  </div>
                </div>
              ) : activeLesson.contentType === "live_class" ||
                (activeLesson.liveClassUrl && !activeLesson.youtubeVideoId) ? (
                <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/60 via-white to-white p-4 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-blue-100">
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B2559] text-white">
                        <LandingIcon name="Video" size={22} color="#fff" />
                      </div>
                      <div>
                        <span className="text-[10px] font-extrabold text-[#0062D1] uppercase tracking-wider">
                          Sesi Live Zoom Mentoring
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-[#0B2559] leading-snug">
                          {activeLesson.title}
                        </h4>
                      </div>
                    </div>
                    {activeLesson.liveClassUrl ? (
                      <a
                        href={activeLesson.liveClassUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-xs transition shrink-0"
                      >
                        <LandingIcon name="Video" size={14} color="#fff" />
                        <span>Gabung Ruang Zoom</span>
                      </a>
                    ) : (
                      <Link
                        href={
                          course.id
                            ? `/dashboard/classroom?tab=live&c=${course.id}`
                            : `/dashboard/classroom?tab=live&c=all`
                        }
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F26A12] hover:bg-[#D65507] text-white text-xs font-extrabold shadow-xs transition shrink-0"
                      >
                        <LandingIcon name="Video" size={13} color="#fff" />
                        <span>Lihat Jadwal Live &rarr;</span>
                      </Link>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {activeLesson.liveClassDatetime && (
                      <div className="flex items-center gap-2 text-xs font-bold text-[#0B2559]">
                        <LandingIcon name="Clock" size={14} color="#0073F5" />
                        <span>
                          Jadwal:{" "}
                          {new Date(activeLesson.liveClassDatetime).toLocaleString("id-ID", {
                            dateStyle: "full",
                            timeStyle: "short",
                          })}{" "}
                          WIB
                        </span>
                      </div>
                    )}
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      Sesi mentoring interaktif via Zoom. Klik tombol di atas untuk masuk atau cek
                      tab <strong>Live Zoom</strong> untuk detail jadwal lengkap.
                    </p>
                  </div>
                </div>
              ) : activeLesson.isLocked ? (
                (() => {
                  const cid = activeLesson.courseId || course.id;
                  const stageInfo = stageAccessByCourseId.get(cid);
                  const nextStage = stageInfo?.nextStageNumber ?? activeLesson.requiredStage ?? 2;
                  const rangeStart = stageInfo?.nextRangeStart ?? (nextStage - 1) * 8 + 1;
                  const rangeEnd = stageInfo?.nextRangeEnd ?? nextStage * 8;
                  const price = stageInfo?.coursePrice ?? activeLesson.coursePrice ?? 99000;
                  return (
                    <div className="rounded-2xl border border-[#F26A12]/30 bg-gradient-to-br from-[#FFF8F3] via-white to-[#FBF6F1] p-6 sm:p-10 text-center space-y-4">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF4EC] border border-[#F26A12]/30 text-[#C2530A]">
                        <LandingIcon name="Lock" size={26} color="currentColor" />
                      </div>
                      <div className="space-y-1.5 max-w-md mx-auto">
                        <span className="inline-block rounded-full bg-[#FFF4EC] border border-[#F26A12]/30 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#C2530A]">
                          Terkunci · Tahap {activeLesson.requiredStage ?? nextStage}
                        </span>
                        <h3 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-extrabold text-[#0B2559]">
                          Buka 8 Pertemuan Berikutnya untuk Akses Materi Ini
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                          Paket aktif kamu mencakup Pertemuan 1–{stageInfo?.unlockedLessons ?? 8}.
                          Aktifkan Tahap {nextStage} (Pertemuan {rangeStart}–{rangeEnd}) hanya{" "}
                          <strong>{formatIdr(price)}</strong>.
                        </p>
                      </div>
                      <Link
                        href={`/checkout?courseId=${cid}&stage=${nextStage}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F26A12] hover:bg-[#D65507] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-xs transition no-underline"
                      >
                        <span>
                          Buka Pertemuan {rangeStart}–{rangeEnd} ({formatIdr(price)}) &rarr;
                        </span>
                      </Link>
                    </div>
                  );
                })()
              ) : activeSeqPrereq ? (
                <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/70 via-white to-[#FBF6F1] p-6 sm:p-10 text-center space-y-4">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100/80 border border-blue-200 text-[#0B2559]">
                    <LandingIcon name="Lock" size={26} color="currentColor" />
                  </div>
                  <div className="space-y-1.5 max-w-md mx-auto">
                    <span className="inline-block rounded-full bg-blue-50 border border-blue-200 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#0062D1]">
                      Terkunci · Urutan Materi
                    </span>
                    <h3 className="font-[family-name:var(--font-heading)] text-base sm:text-lg font-extrabold text-[#0B2559]">
                      Tonton Materi Sebelumnya Terlebih Dahulu
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      Selesaikan materi <strong>{activeSeqPrereq.title}</strong> terlebih dahulu agar video ini otomatis terbuka.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectLesson(activeSeqPrereq.id, true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2559] hover:bg-[#133882] px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-xs transition cursor-pointer"
                  >
                    <span>Buka {activeSeqPrereq.title} &rarr;</span>
                  </button>
                </div>
              ) : (
                <ProtectedVideoPlayer
                  playbackKey={activeLesson.id}
                  youtubeVideoId={activeLesson.youtubeVideoId}
                  title={activeLesson.title}
                  autoplay={true}
                  onEnded={() => {
                    void markLessonCompleted(activeLesson);
                  }}
                  onNextLesson={
                    nextLesson
                      ? async () => {
                          await markLessonCompleted(activeLesson);
                          handleSelectLesson(nextLesson.id, true);
                        }
                      : undefined
                  }
                />
              )}

              {/* Responsive Action Controls */}
              <div className="mt-5 pt-4 border-t border-[#F0EAE2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="grid grid-cols-2 sm:flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting || Boolean(activeLesson.isLocked) || Boolean(activeSeqPrereq)}
                    onClick={handleToggleComplete}
                    className={`flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-extrabold text-white shadow-xs transition cursor-pointer disabled:opacity-50 ${
                      activeCompleted
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-[#0B2559] hover:bg-[#133882]"
                    }`}
                  >
                    <LandingIcon
                      name={activeCompleted ? "CheckCircle" : "Check"}
                      size={14}
                      color="#fff"
                    />
                    <span>{activeCompleted ? "Selesai ✓" : "Tandai Selesai"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowNotes(!showNotes)}
                    className={`flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-bold transition cursor-pointer ${
                      showNotes
                        ? "border-[#0073F5] bg-blue-50 text-[#0062D1]"
                        : "border-[#E6DED4] bg-white text-[#0B2559] hover:bg-[#FBF6F1]"
                    }`}
                  >
                    <LandingIcon name="StickyNote" size={14} color="currentColor" />
                    <span>Catatan</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!prevLesson}
                    onClick={() => prevLesson && handleSelectLesson(prevLesson.id)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E6DED4] bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B2559] hover:bg-[#FBF6F1] transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <LandingIcon name="ChevronLeft" size={14} color="currentColor" />
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    disabled={!nextLesson || isNextSeqLocked}
                    title={
                      isNextSeqLocked
                        ? "Selesaikan video/materi ini terlebih dahulu untuk lanjut"
                        : undefined
                    }
                    onClick={() => nextLesson && handleSelectLesson(nextLesson.id)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#F26A12] hover:bg-[#D65507] px-3.5 py-2.5 text-xs font-extrabold text-white shadow-xs transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {isNextSeqLocked && <LandingIcon name="Lock" size={12} color="#fff" />}
                    <span>Berikutnya</span>
                    <LandingIcon name="ChevronRight" size={14} color="#fff" />
                  </button>
                </div>
              </div>

              {/* Personal Notes Box */}
              {showNotes && (
                <div className="mt-4 rounded-2xl border border-[#E6DED4] bg-[#FBF6F1]/70 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs sm:text-sm font-extrabold text-[#0B2559] flex items-center gap-2">
                      <LandingIcon name="Pencil" size={14} color="currentColor" />
                      <span>Catatan Pribadi</span>
                    </h4>
                    {noteStatus && (
                      <span className="text-xs font-bold text-emerald-700">{noteStatus}</span>
                    )}
                  </div>
                  <textarea
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Tulis poin penting, kosakata baru, atau kalimat latihan dari materi ini..."
                    className="w-full min-h-[130px] rounded-xl border border-[#E6DED4] bg-white p-3 text-xs sm:text-sm text-zinc-700 focus:border-[#0073F5] focus:outline-none focus:ring-2 focus:ring-[#0073F5]/15 resize-y"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadNote}
                      disabled={!noteContent.trim()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DED4] bg-white px-3 py-2 text-xs font-bold text-zinc-600 hover:bg-zinc-50 transition cursor-pointer disabled:opacity-45"
                    >
                      <LandingIcon name="Download" size={13} color="currentColor" />
                      <span>Unduh .txt</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveNote}
                      disabled={isSavingNote}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26A12] hover:bg-[#D65507] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition cursor-pointer disabled:opacity-50"
                    >
                      {isSavingNote ? "Menyimpan..." : "Simpan Catatan"}
                    </button>
                  </div>
                </div>
              )}

              {activeLesson.description && activeLesson.contentType !== "document" && (
                <div className="mt-5 rounded-2xl bg-[#FBF6F1]/70 border border-[#EFE7DC] p-4 text-xs sm:text-sm text-zinc-700 leading-relaxed whitespace-pre-wrap">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Ringkasan Materi
                  </p>
                  {activeLesson.description}
                </div>
              )}
            </div>

            {/* Playlist Sidebar / Bottom List */}
            <aside className="player-aside bg-[#FBF6F1]/50">
              <div className="mb-3 pb-3 border-b border-[#E6DED4] flex items-center justify-between gap-2">
                <h3 className="font-[family-name:var(--font-heading)] text-sm font-extrabold text-[#0B2559]">
                  Daftar Materi
                </h3>
                <span className="rounded-full bg-white border border-[#E6DED4] px-2.5 py-0.5 text-[11px] font-bold text-zinc-600">
                  {completedInPlaylist}/{total} selesai
                </span>
              </div>

              <div
                ref={playlistScrollRef}
                className="relative max-h-[420px] xl:max-h-[560px] overflow-y-auto space-y-4 pr-1"
              >
                {curriculum.map((sec) => (
                  <div key={sec.id} className="space-y-1.5">
                    {sec.courseTitle && (
                      <span className="text-[10px] font-extrabold text-[#0062D1] uppercase tracking-wider block">
                        {sec.courseTitle}
                      </span>
                    )}
                    <p className="text-xs font-extrabold text-[#0B2559]">{sec.title}</p>
                    <div className="space-y-1">
                      {sec.lessons.map((l) => {
                        const isPlaying = l.id === activeLessonId;
                        const isStageLocked = Boolean(l.isLocked);
                        const isSeqLocked = !isStageLocked && sequentialLockInfo.has(l.id);
                        const isLocked = isStageLocked || isSeqLocked;
                        const isDone = isLessonCompleted(l);
                        const meta = getLessonMeta(l.contentType);
                        return (
                          <button
                            key={l.id}
                            type="button"
                            data-lesson-id={l.id}
                            onClick={() => handleSelectLesson(l.id)}
                            className={`w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left transition cursor-pointer border ${
                              isLocked
                                ? "bg-zinc-50/80 border-transparent opacity-70 hover:opacity-95 hover:bg-zinc-100/80 hover:border-zinc-200"
                                : isPlaying
                                ? "bg-white border-[#0073F5] shadow-2xs ring-1 ring-[#0073F5]/20"
                                : "bg-transparent border-transparent hover:bg-white/80 hover:border-[#E6DED4]"
                            }`}
                          >
                            {isLocked ? (
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                  isStageLocked
                                    ? "bg-[#FFF4EC] text-[#C2530A] border-[#F26A12]/30"
                                    : "bg-zinc-100 text-zinc-500 border-zinc-200"
                                }`}
                              >
                                <LandingIcon name="Lock" size={10} color="currentColor" />
                              </span>
                            ) : isDone ? (
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                                <LandingIcon name="Check" size={11} color="currentColor" />
                              </span>
                            ) : (
                              <span
                                className={`h-5 w-5 shrink-0 rounded-full border-2 flex items-center justify-center ${
                                  isPlaying
                                    ? "border-[#0073F5] bg-[#0073F5]/10"
                                    : "border-[#D5C9B8] bg-white"
                                }`}
                              >
                                {isPlaying && (
                                  <span className="h-2 w-2 rounded-full bg-[#0073F5]" />
                                )}
                              </span>
                            )}
                            <div className="min-w-0 flex-1">
                              <span
                                className={`block truncate text-xs font-bold ${
                                  isLocked
                                    ? "text-zinc-500"
                                    : isPlaying
                                    ? "text-[#0062D1]"
                                    : "text-[#0B2559]"
                                }`}
                              >
                                {l.title}
                              </span>
                              <span className="text-[10px] text-zinc-500 flex items-center gap-1 mt-0.5">
                                {isStageLocked ? (
                                  <span className="font-bold text-[#C2530A]">
                                    🔒 Terkunci · Tahap {l.requiredStage ?? 2}
                                  </span>
                                ) : isSeqLocked ? (
                                  <span className="font-semibold text-zinc-500">
                                    🔒 Selesaikan materi sebelumnya
                                  </span>
                                ) : (
                                  <>
                                    <LandingIcon name={meta.icon} size={10} color="currentColor" />
                                    <span>
                                      {meta.shortLabel}
                                      {l.durationMinutes ? ` · ${l.durationMinutes} mnt` : ""}
                                    </span>
                                  </>
                                )}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
        {lockedModal}
        {sequentialLockModal}
      </div>
    );
  }

  // ==================== GRID VIEW (MODULES LIST) ====================
  const totalVideos = allFlatLessons.length;
  const completedVideosCount = allFlatLessons.filter((l) => isLessonCompleted(l)).length;
  const todoVideosCount = Math.max(0, totalVideos - completedVideosCount);
  const totalLessons = overallProgress?.total ?? totalVideos;
  const completedLessons = overallProgress?.completed ?? completedVideosCount;
  const is100Percent = totalLessons > 0 && completedLessons >= totalLessons;

  return (
    <div className="w-full space-y-5">
      {/* Staged 8-Session Access Banner (ER 1 Daily English Conversation) */}
      {stageAccessList.map((st) => (
        <div
          key={st.courseId}
          className={`rounded-2xl border p-4 sm:p-5 shadow-xs space-y-3.5 ${
            st.isFullyUnlocked
              ? "border-emerald-200 bg-gradient-to-r from-emerald-50/80 via-white to-emerald-50/40"
              : "border-[#F26A12]/35 bg-gradient-to-r from-[#FFF8F3] via-white to-[#FBF6F1]"
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-xs ${
                  st.isFullyUnlocked
                    ? "bg-emerald-600 text-white"
                    : "bg-[#F26A12] text-white"
                }`}
              >
                <LandingIcon
                  name={st.isFullyUnlocked ? "CheckCircle" : "Lock"}
                  size={20}
                  color="#fff"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-[family-name:var(--font-heading)] text-sm sm:text-base font-extrabold text-[#0B2559]">
                    {st.courseTitle} · Akses Bertahap per 8 Pertemuan
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold border ${
                      st.isFullyUnlocked
                        ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                        : "bg-[#FFF4EC] text-[#C2530A] border-[#F26A12]/30"
                    }`}
                  >
                    {st.unlockedLessons}/{st.totalLessons} Pertemuan Terbuka
                  </span>
                </div>
                <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
                  {st.isFullyUnlocked ? (
                    <>
                      Mantap! Seluruh <strong>{st.totalLessons} pertemuan</strong> (Tahap 1–{st.totalStages}) sudah terbuka penuh. Selesaikan semua materi untuk membuka Final Exam &amp; Sertifikat.
                    </>
                  ) : (
                    <>
                      Saat ini aktif di <strong>Tahap {st.unlockedStages}/{st.totalStages}</strong> (Pertemuan 1–{st.unlockedLessons}). Masih ada{" "}
                      <strong>{st.lockedLessons} pertemuan terkunci</strong> — buka 8 pertemuan berikutnya kapan saja saat siap lanjut!
                    </>
                  )}
                </p>
              </div>
            </div>

            {!st.isFullyUnlocked && st.nextStageNumber && st.nextRangeStart && st.nextRangeEnd && (
              <Link
                href={`/checkout?courseId=${st.courseId}&stage=${st.nextStageNumber}`}
                className="w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#F26A12] hover:bg-[#D65507] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition shrink-0 no-underline"
              >
                <LandingIcon name="Lock" size={13} color="#fff" />
                <span>
                  Buka Pertemuan {st.nextRangeStart}–{st.nextRangeEnd} ({formatIdr(st.coursePrice)}) &rarr;
                </span>
              </Link>
            )}
          </div>

          {/* Stage Progress Pills (Tahap 1, Tahap 2, Tahap 3) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            {Array.from({ length: st.totalStages }).map((_, sIdx) => {
              const stageNum = sIdx + 1;
              const startP = sIdx * st.stageSize + 1;
              const endP = Math.min(st.totalLessons, stageNum * st.stageSize);
              const unlocked = stageNum <= st.unlockedStages;
              const isNext = stageNum === st.nextStageNumber;

              return (
                <div
                  key={stageNum}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                    unlocked
                      ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                      : isNext
                      ? "border-[#F26A12]/40 bg-[#FFF4EC]/80 text-[#0B2559]"
                      : "border-[#E6DED4] bg-zinc-50/80 text-zinc-500"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-extrabold">
                      {unlocked ? "✅" : "🔒"} Tahap {stageNum}
                    </span>
                    <span className="text-[11px] opacity-80 truncate">
                      P{String(startP).padStart(2, "0")}–P{String(endP).padStart(2, "0")}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold shrink-0 ${
                      unlocked
                        ? "text-emerald-700"
                        : isNext
                        ? "text-[#C2530A]"
                        : "text-zinc-400"
                    }`}
                  >
                    {unlocked ? "Aktif" : isNext ? "Berikutnya" : "Terkunci"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* 100% Completion Celebration Banner */}
      {is100Percent && (
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-emerald-50/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <LandingIcon name="Award" size={22} color="#fff" />
            </div>
            <div>
              <h3 className="font-[family-name:var(--font-heading)] text-sm sm:text-base font-extrabold text-emerald-950">
                Seluruh Materi Selesai 100%!
              </h3>
              <p className="text-xs text-emerald-800/85 mt-0.5 leading-relaxed">
                Keren! Kamu sudah menuntaskan semua {totalLessons} materi. Lanjutkan ke{" "}
                <strong>Final Exam</strong> untuk mendapatkan sertifikatmu.
              </p>
            </div>
          </div>
          <Link
            href={
              course.id
                ? `/dashboard/classroom?tab=exam&c=${course.id}`
                : `/dashboard/classroom?tab=exam&c=all`
            }
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition shrink-0"
          >
            <LandingIcon name="Award" size={14} color="#fff" />
            <span>Buka Final Exam &rarr;</span>
          </Link>
        </div>
      )}

      {/* Search & Status Filter Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-lg sm:text-xl font-extrabold text-[#0B2559] tracking-tight">
            Modul &amp; Video Materi
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Pelajari setiap modul secara bertahap sebelum sesi praktik dan Final Exam.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-56">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"
                />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul materi..."
              className="w-full rounded-xl border border-[#E6DED4] bg-white pl-9 pr-8 py-2 text-xs font-medium text-[#0B2559] placeholder:text-zinc-400 focus:border-[#0073F5] focus:outline-none focus:ring-2 focus:ring-[#0073F5]/15 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Status Filter Pills */}
          <div className="grid grid-cols-3 sm:flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E6DED4] text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                statusFilter === "all"
                  ? "bg-[#0B2559] text-white shadow-2xs"
                  : "text-zinc-600 hover:text-[#0B2559]"
              }`}
            >
              Semua ({totalVideos})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("todo")}
              className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                statusFilter === "todo"
                  ? "bg-[#F26A12] text-white shadow-2xs"
                  : "text-zinc-600 hover:text-[#0B2559]"
              }`}
            >
              Belum ({todoVideosCount})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter("done")}
              className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                statusFilter === "done"
                  ? "bg-emerald-600 text-white shadow-2xs"
                  : "text-zinc-600 hover:text-[#0B2559]"
              }`}
            >
              Selesai ({completedVideosCount})
            </button>
          </div>
        </div>
      </div>

      {/* Empty Search Result */}
      {filteredCurriculum.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DFD5C8] bg-white p-8 sm:p-12 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FBF6F1] border border-[#E6DED4] text-zinc-400">
            <LandingIcon name="Video" size={24} color="currentColor" />
          </div>
          <h3 className="font-[family-name:var(--font-heading)] text-sm sm:text-base font-extrabold text-[#0B2559]">
            {searchQuery || statusFilter !== "all"
              ? "Materi Tidak Ditemukan"
              : "Materi Sedang Disiapkan"}
          </h3>
          <p className="max-w-md mx-auto text-xs text-zinc-500 leading-relaxed">
            {searchQuery || statusFilter !== "all"
              ? "Coba ubah kata kunci pencarian atau reset filter status untuk melihat semua materi."
              : "Instruktur sedang menyusun materi untuk kelas ini. Sementara itu, cek jadwal Live Zoom atau dokumen belajar."}
          </p>
          {(searchQuery || statusFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B2559] hover:bg-[#133882] px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {filteredCurriculum.map((sec, secIdx) => {
            const isCollapsed = Boolean(collapsedSections[sec.id]);
            const secDone = sec.lessons.filter((l) => isLessonCompleted(l)).length;
            const secTotal = sec.lessons.length;
            const secComplete = secTotal > 0 && secDone === secTotal;

            return (
              <section
                key={sec.id}
                className="rounded-2xl sm:rounded-3xl border border-[#E6DED4] bg-white shadow-xs overflow-hidden"
              >
                {/* Module Header */}
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className="w-full px-4 py-4 sm:px-6 sm:py-4.5 flex items-center justify-between gap-3 text-left hover:bg-[#FBF6F1]/50 transition cursor-pointer"
                >
                  <div className="min-w-0 space-y-1">
                    {sec.courseTitle && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#0B2559]/8 text-[#0B2559]">
                        <LandingIcon name="GraduationCap" size={11} color="currentColor" />
                        <span className="truncate max-w-[260px] sm:max-w-md">
                          {sec.courseTitle}
                        </span>
                      </span>
                    )}
                    <h3 className="flex items-center gap-2 font-[family-name:var(--font-heading)] text-sm sm:text-base font-extrabold text-[#0B2559] leading-snug">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#0073F5]/10 text-[#0073F5] text-xs font-black">
                        {secIdx + 1}
                      </span>
                      <span className="truncate">{sec.title}</span>
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold border ${
                        secComplete
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-[#FBF6F1] text-zinc-600 border-[#E6DED4]"
                      }`}
                    >
                      {secDone}/{secTotal}
                      <span className="hidden sm:inline"> selesai</span>
                    </span>
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg bg-[#FBF6F1] text-[#0B2559] transition-transform duration-200 ${
                        isCollapsed ? "" : "rotate-180"
                      }`}
                    >
                      <LandingIcon name="ChevronDown" size={15} color="currentColor" />
                    </span>
                  </div>
                </button>

                {/* Module Lessons Grid (1 col mobile, 2 cols iPad, 3 cols desktop) */}
                {!isCollapsed && (
                  <div className="px-4 pb-4 pt-1 sm:px-6 sm:pb-6 border-t border-[#F3ECE4]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 pt-3">
                      {sec.lessons.map((l, lIdx) => {
                        const isDone = isLessonCompleted(l);
                        const isStageLocked = Boolean(l.isLocked);
                        const isSeqLocked = !isStageLocked && sequentialLockInfo.has(l.id);
                        const isLocked = isStageLocked || isSeqLocked;
                        const meta = getLessonMeta(l.contentType);
                        const thumbUrl = l.courseThumbnail || course.thumbnailUrl || course.thumbnail_url;

                        return (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => handleSelectLesson(l.id)}
                            className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-200 cursor-pointer bg-white hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0B2559]/6 ${
                              isStageLocked
                                ? "border-[#E6DED4] opacity-85 hover:opacity-100 hover:border-[#F26A12]/55"
                                : isSeqLocked
                                ? "border-[#E6DED4] opacity-75 hover:opacity-95 hover:border-zinc-300"
                                : isDone
                                ? "border-emerald-200/90 hover:border-emerald-300"
                                : "border-[#E6DED4] hover:border-[#0073F5]/45"
                            }`}
                          >
                            {/* Thumbnail with object-top so portraits never crop heads */}
                            <div className="relative aspect-video w-full bg-[#0B2559] overflow-hidden">
                              {thumbUrl ? (
                                <Image
                                  src={thumbUrl}
                                  alt={l.title}
                                  fill
                                  unoptimized
                                  priority={secIdx === 0 && lIdx === 0}
                                  className={`object-cover object-top transition-transform duration-500 group-hover:scale-105 ${
                                    isLocked ? "grayscale-[55%] brightness-70" : ""
                                  }`}
                                />
                              ) : (
                                <div className="absolute inset-0 bg-gradient-to-br from-[#0B2559] via-[#12367E] to-[#1A4B9E]" />
                              )}

                              {/* Clean editorial gradient scrim */}
                              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2559]/80 via-[#0B2559]/25 to-transparent transition-opacity group-hover:from-[#0B2559]/85" />

                              {/* Centered Play / Lock Button */}
                              <div className="absolute inset-0 flex items-center justify-center">
                                {isLocked ? (
                                  <div
                                    className={`flex h-11 w-11 items-center justify-center rounded-full text-white border border-white/25 shadow-lg transition-all duration-200 group-hover:scale-110 ${
                                      isStageLocked
                                        ? "bg-[#0B2559]/90 group-hover:bg-[#F26A12]"
                                        : "bg-[#0B2559]/85"
                                    }`}
                                  >
                                    <LandingIcon name="Lock" size={18} color="#fff" />
                                  </div>
                                ) : (
                                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#0B2559] shadow-lg transition-all duration-200 group-hover:scale-110 group-hover:bg-[#F26A12] group-hover:text-white">
                                    <LandingIcon
                                      name={meta.icon}
                                      size={meta.icon === "Play" ? 17 : 18}
                                      color="currentColor"
                                    />
                                  </div>
                                )}
                              </div>

                              {/* Top-left Done or Locked Pill */}
                              {isStageLocked ? (
                                <div className="absolute left-2.5 top-2.5">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0B2559]/90 border border-white/20 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-300 shadow-xs backdrop-blur-xs">
                                    <LandingIcon name="Lock" size={10} color="currentColor" />
                                    <span>Tahap {l.requiredStage ?? 2}</span>
                                  </span>
                                </div>
                              ) : isSeqLocked ? (
                                <div className="absolute left-2.5 top-2.5">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#0B2559]/90 border border-white/20 px-2.5 py-0.5 text-[10px] font-extrabold text-zinc-200 shadow-xs backdrop-blur-xs">
                                    <LandingIcon name="Lock" size={10} color="currentColor" />
                                    <span>Terkunci</span>
                                  </span>
                                </div>
                              ) : isDone ? (
                                <div className="absolute left-2.5 top-2.5">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-xs backdrop-blur-xs">
                                    <LandingIcon name="Check" size={10} color="#fff" />
                                    <span>Selesai</span>
                                  </span>
                                </div>
                              ) : null}

                              {/* Top-right Free Pill */}
                              {!isLocked && l.isFreePreview && (
                                <div className="absolute right-2.5 top-2.5">
                                  <span className="rounded-full bg-[#F26A12] px-2 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                                    Gratis
                                  </span>
                                </div>
                              )}

                              {/* Bottom-right Duration Pill */}
                              {l.durationMinutes ? (
                                <div className="absolute bottom-2.5 right-2.5 rounded-lg bg-[#0B2559]/85 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white border border-white/15">
                                  {l.durationMinutes} mnt
                                </div>
                              ) : null}
                            </div>

                            {/* Card Body */}
                            <div className="flex flex-1 flex-col p-3.5 sm:p-4 gap-2">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                                    isStageLocked
                                      ? "bg-[#FFF4EC] text-[#C2530A] border-[#F26A12]/30"
                                      : isSeqLocked
                                      ? "bg-zinc-100 text-zinc-600 border-zinc-200"
                                      : meta.badgeClass
                                  }`}
                                >
                                  <LandingIcon
                                    name={isLocked ? "Lock" : meta.icon}
                                    size={10}
                                    color="currentColor"
                                  />
                                  <span>
                                    {isStageLocked
                                      ? `Tahap ${l.requiredStage ?? 2}`
                                      : isSeqLocked
                                      ? "Terkunci"
                                      : meta.shortLabel}
                                  </span>
                                </span>
                                <span className="text-[10px] font-bold text-zinc-400">
                                  Materi {String(l.lessonOrderIndex ?? lIdx + 1).padStart(2, "0")}
                                </span>
                              </div>

                              <h4
                                className={`font-[family-name:var(--font-heading)] text-sm font-extrabold transition-colors leading-snug line-clamp-2 flex-1 ${
                                  isStageLocked
                                    ? "text-zinc-600 group-hover:text-[#C2530A]"
                                    : isSeqLocked
                                    ? "text-zinc-500"
                                    : "text-[#0B2559] group-hover:text-[#0062D1]"
                                }`}
                              >
                                {l.title}
                              </h4>

                              <div className="pt-2.5 mt-auto border-t border-[#F3ECE4] flex items-center justify-between text-[11px] font-bold">
                                <span
                                  className={
                                    isStageLocked
                                      ? "text-[#C2530A]"
                                      : isSeqLocked
                                      ? "text-zinc-500"
                                      : isDone
                                      ? "text-emerald-700"
                                      : "text-[#0062D1]"
                                  }
                                >
                                  {isStageLocked
                                    ? `Buka di Tahap ${l.requiredStage ?? 2}`
                                    : isSeqLocked
                                    ? "Selesaikan materi sebelumnya"
                                    : isDone
                                    ? "Tonton Ulang"
                                    : "Mulai Belajar"}
                                </span>
                                <span className="text-zinc-400 group-hover:translate-x-0.5 group-hover:text-[#F26A12] transition-all">
                                  {isSeqLocked ? "🔒" : "→"}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
      {lockedModal}
      {sequentialLockModal}
    </div>
  );
}
