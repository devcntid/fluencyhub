/**
 * Staged Lesson Unlock (Opsi 1) untuk ER 1 – Daily English Conversation (ready-daily / tier_bawah).
 *
 * Kelas tetap memiliki 24 pertemuan (lesson) dalam 1 halaman kelas, namun aksesnya terbuka
 * secara bertahap per 8 pertemuan sesuai paket pembayaran (Rp 99.000 / 8 pertemuan):
 * - Tahap 1 (1x bayar): Pertemuan 1–8 terbuka, 9–24 terkunci
 * - Tahap 2 (2x bayar): Pertemuan 1–16 terbuka, 17–24 terkunci
 * - Tahap 3 (3x bayar): Pertemuan 1–24 terbuka penuh + Final Exam & Sertifikat
 */

export const STAGE_LESSONS_PER_PACK = 8;

export interface CourseStageAccess {
  courseId: number;
  courseTitle: string;
  coursePrice: number;
  isStaged: boolean;
  stageSize: number;
  totalLessons: number;
  totalStages: number;
  paidStages: number;
  unlockedStages: number;
  unlockedLessons: number;
  lockedLessons: number;
  isFullyUnlocked: boolean;
  nextStageNumber: number | null;
  nextRangeStart: number | null;
  nextRangeEnd: number | null;
}

export function isStagedEightSessionCourse(
  _course: { slug?: string | null; tier?: string | null },
  _totalLessons: number
): boolean {
  // Paket ER 1 Daily English kini sudah mencakup full 24 pertemuan sekaligus (Online Rp 350.000 / Offline Rp 1.155.000),
  // sehingga tidak lagi dikunci per 8 pertemuan.
  return false;
}

export function computeCourseStageAccess(params: {
  courseId: number;
  courseTitle: string;
  coursePrice: number;
  courseSlug?: string | null;
  courseTier?: string | null;
  totalLessons: number;
  paidOrdersCount: number;
  isEnrolled: boolean;
  isStaffPreview?: boolean;
}): CourseStageAccess {
  const {
    courseId,
    courseTitle,
    coursePrice,
    courseSlug,
    courseTier,
    totalLessons,
    paidOrdersCount,
    isEnrolled,
    isStaffPreview = false,
  } = params;

  const isStaged = isStagedEightSessionCourse(
    { slug: courseSlug, tier: courseTier },
    totalLessons
  );

  if (!isStaged || isStaffPreview) {
    const totalStages = isStaged ? Math.ceil(totalLessons / STAGE_LESSONS_PER_PACK) : 1;
    return {
      courseId,
      courseTitle,
      coursePrice,
      isStaged: isStaged && !isStaffPreview,
      stageSize: STAGE_LESSONS_PER_PACK,
      totalLessons,
      totalStages,
      paidStages: isStaffPreview ? totalStages : Math.max(paidOrdersCount, isEnrolled ? 1 : 0),
      unlockedStages: totalStages,
      unlockedLessons: totalLessons,
      lockedLessons: 0,
      isFullyUnlocked: true,
      nextStageNumber: null,
      nextRangeStart: null,
      nextRangeEnd: null,
    };
  }

  const totalStages = Math.max(1, Math.ceil(totalLessons / STAGE_LESSONS_PER_PACK));
  // Jika sudah enrolled (termasuk manual enroll oleh admin), minimal dapat Tahap 1 (8 pertemuan)
  const effectivePaidStages = isEnrolled ? Math.max(1, paidOrdersCount) : Math.max(0, paidOrdersCount);
  const unlockedStages = Math.min(totalStages, effectivePaidStages);
  const unlockedLessons = Math.min(totalLessons, unlockedStages * STAGE_LESSONS_PER_PACK);
  const lockedLessons = Math.max(0, totalLessons - unlockedLessons);
  const isFullyUnlocked = unlockedLessons >= totalLessons;

  const nextStageNumber = !isFullyUnlocked ? unlockedStages + 1 : null;
  const nextRangeStart = !isFullyUnlocked ? unlockedLessons + 1 : null;
  const nextRangeEnd = !isFullyUnlocked
    ? Math.min(totalLessons, unlockedLessons + STAGE_LESSONS_PER_PACK)
    : null;

  return {
    courseId,
    courseTitle,
    coursePrice,
    isStaged: true,
    stageSize: STAGE_LESSONS_PER_PACK,
    totalLessons,
    totalStages,
    paidStages: effectivePaidStages,
    unlockedStages,
    unlockedLessons,
    lockedLessons,
    isFullyUnlocked,
    nextStageNumber,
    nextRangeStart,
    nextRangeEnd,
  };
}

export function getStageLabel(stageNumber: number, totalStages: number, rangeStart: number, rangeEnd: number): string {
  return `Tahap ${stageNumber}/${totalStages} (Pertemuan ${rangeStart}–${rangeEnd})`;
}
