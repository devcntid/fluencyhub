import type { Order } from "@/types/db";
import { sql } from "./client";
import { mapOrder } from "./mappers";
import {
  computeCourseStageAccess,
  STAGE_LESSONS_PER_PACK,
  type CourseStageAccess,
} from "@/lib/courses/staged-unlock";
import type { PlayerSection } from "./lessons.queries";

let multiPaidIndexPromise: Promise<void> | null = null;

/**
 * Memastikan unique index `idx_orders_user_course_active` hanya membatasi order yang BELUM lunas
 * (pending/awaiting_payment/pending_verification), sehingga siswa kelas bertahap 8 pertemuan
 * (Daily English Conversation) dapat melakukan pembayaran Tahap 2 & Tahap 3 dengan aman.
 */
export async function ensureOrdersMultiPaidIndex(): Promise<void> {
  if (multiPaidIndexPromise) return multiPaidIndexPromise;
  multiPaidIndexPromise = (async () => {
    try {
      const idxRows = await sql`
        SELECT indexdef
        FROM pg_indexes
        WHERE schemaname = 'public'
          AND tablename = 'orders'
          AND indexname = 'idx_orders_user_course_active'
        LIMIT 1
      `;
      const def = String((idxRows[0] as { indexdef?: unknown } | undefined)?.indexdef ?? "");
      if (def.includes("'paid'")) {
        await sql`DROP INDEX IF EXISTS idx_orders_user_course_active`;
        await sql`
          CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_user_course_active
          ON orders (user_id, course_id)
          WHERE status IN ('pending', 'awaiting_payment', 'pending_verification')
        `;
      }
    } catch (err) {
      console.warn("[staged-unlock] Gagal memperbarui index idx_orders_user_course_active:", err);
      multiPaidIndexPromise = null;
    }
  })();
  return multiPaidIndexPromise;
}

export async function countPaidOrdersForUserCourse(
  userId: number,
  courseId: number
): Promise<number> {
  const rows = await sql`
    SELECT COUNT(*)::int AS paid_count
    FROM orders
    WHERE user_id = ${userId}
      AND course_id = ${courseId}
      AND status = 'paid'
  `;
  return Number((rows[0] as { paid_count?: unknown } | undefined)?.paid_count ?? 0);
}

export async function countVideoLessonsForCourse(courseId: number): Promise<number> {
  const rows = await sql`
    SELECT COUNT(l.id)::int AS total
    FROM lessons l
    JOIN sections s ON s.id = l.section_id
    WHERE s.course_id = ${courseId}
      AND l.deleted_at IS NULL
      AND l.content_type = 'youtube_video'
  `;
  return Number((rows[0] as { total?: unknown } | undefined)?.total ?? 0);
}

export async function getUnpaidOrderForUserCourse(
  userId: number,
  courseId: number
): Promise<Order | null> {
  await sql`
    UPDATE orders
    SET status = 'expired', updated_at = NOW()
    WHERE user_id = ${userId}
      AND course_id = ${courseId}
      AND status IN ('pending', 'awaiting_payment')
      AND expires_at IS NOT NULL
      AND expires_at <= NOW()
  `.catch(() => {});

  const rows = await sql`
    SELECT * FROM orders
    WHERE user_id = ${userId}
      AND course_id = ${courseId}
      AND status IN ('pending', 'awaiting_payment', 'pending_verification')
    ORDER BY created_at DESC
    LIMIT 1
  `;
  return rows[0] ? mapOrder(rows[0] as Record<string, unknown>) : null;
}

export async function getCourseStageAccessForUser(params: {
  userId: number;
  course: {
    id: number;
    title: string;
    price: string | number;
    slug?: string | null;
    tier?: string | null;
  };
  totalLessons?: number;
  isEnrolled: boolean;
  isStaffPreview?: boolean;
}): Promise<CourseStageAccess> {
  const [paidOrdersCount, totalLessons] = await Promise.all([
    countPaidOrdersForUserCourse(params.userId, params.course.id),
    params.totalLessons !== undefined
      ? Promise.resolve(params.totalLessons)
      : countVideoLessonsForCourse(params.course.id),
  ]);

  return computeCourseStageAccess({
    courseId: params.course.id,
    courseTitle: params.course.title,
    coursePrice: Number(params.course.price || 0),
    courseSlug: params.course.slug,
    courseTier: params.course.tier,
    totalLessons,
    paidOrdersCount,
    isEnrolled: params.isEnrolled,
    isStaffPreview: params.isStaffPreview,
  });
}

/**
 * Menerapkan status kunci (isLocked) ke daftar section & lesson pada Classroom.
 * Materi yang terkunci akan dikosongkan URL video/dokumennya di sisi server agar aman.
 */
export function applyStageLocksToCurriculum(
  sections: PlayerSection[],
  stageAccess: CourseStageAccess
): PlayerSection[] {
  let globalIdx = 0;
  return sections.map((sec) => ({
    ...sec,
    lessons: sec.lessons.map((lesson) => {
      globalIdx += 1;
      const requiredStage = Math.ceil(globalIdx / STAGE_LESSONS_PER_PACK);
      const isLocked = stageAccess.isStaged && globalIdx > stageAccess.unlockedLessons;

      if (!isLocked) {
        return {
          ...lesson,
          lessonOrderIndex: globalIdx,
          requiredStage,
          isLocked: false,
          coursePrice: stageAccess.coursePrice,
        };
      }

      return {
        ...lesson,
        lessonOrderIndex: globalIdx,
        requiredStage,
        isLocked: true,
        coursePrice: stageAccess.coursePrice,
        // Amankan sumber media untuk materi yang masih terkunci
        youtubeVideoId: null,
        liveClassUrl: null,
        documentUrl: null,
        textContent: null,
      };
    }),
  }));
}

/**
 * Mengecek di server apakah sebuah lesson masih terkunci untuk user tertentu
 * (digunakan di API progress agar lesson terkunci tidak bisa ditandai selesai via API).
 */
export async function isLessonLockedForUser(
  userId: number,
  courseId: number,
  lessonId: number,
  userRole?: string
): Promise<{ locked: boolean; stageAccess: CourseStageAccess | null }> {
  if (userRole === "admin" || userRole === "instructor") {
    return { locked: false, stageAccess: null };
  }

  const courseRows = await sql`
    SELECT id, title, price, slug, tier
    FROM courses
    WHERE id = ${courseId} AND deleted_at IS NULL
    LIMIT 1
  `;
  const c = courseRows[0] as
    | { id: number; title: string; price: string; slug: string; tier: string }
    | undefined;
  if (!c) return { locked: false, stageAccess: null };

  const orderedLessons = await sql`
    SELECT l.id
    FROM lessons l
    JOIN sections s ON s.id = l.section_id
    WHERE s.course_id = ${courseId}
      AND l.deleted_at IS NULL
      AND l.content_type = 'youtube_video'
    ORDER BY s.sort_order ASC, l.sort_order ASC, l.id ASC
  `;

  const totalLessons = orderedLessons.length;
  const lessonIndex = orderedLessons.findIndex(
    (r) => Number((r as { id: unknown }).id) === Number(lessonId)
  );
  if (lessonIndex === -1) return { locked: false, stageAccess: null };

  const stageAccess = await getCourseStageAccessForUser({
    userId,
    course: c,
    totalLessons,
    isEnrolled: true,
    isStaffPreview: false,
  });

  const oneBasedPos = lessonIndex + 1;
  return {
    locked: stageAccess.isStaged && oneBasedPos > stageAccess.unlockedLessons,
    stageAccess,
  };
}
