import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db/client";
import { getEnrollment } from "@/lib/db/enrollments.queries";
import { isLessonLockedForUser } from "@/lib/db/staged-unlock.queries";
import { auth } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = Number(session.user.id);

    const body = await req.json();
    const { courseId, lessonId, isCompleted } = body;

    if (!courseId || !lessonId || typeof isCompleted !== "boolean") {
      return NextResponse.json({ error: "Bad Request: Missing fields" }, { status: 400 });
    }

    // Check enrollment
    const enrollment = await getEnrollment(userId, courseId);
    if (!enrollment) {
      return NextResponse.json({ error: "Forbidden: Not enrolled" }, { status: 403 });
    }

    // Cegah menandai selesai materi yang masih terkunci (staged unlock 8 pertemuan)
    const lockCheck = await isLessonLockedForUser(userId, Number(courseId), Number(lessonId), session.user.role);
    if (lockCheck.locked) {
      return NextResponse.json(
        { error: "Materi ini masih terkunci. Silakan buka paket 8 pertemuan tahap berikutnya terlebih dahulu." },
        { status: 403 }
      );
    }

    // Check if lesson is a live class that hasn't ended yet
    if (isCompleted) {
      const lessonRes = await sql`
        SELECT id, content_type, live_class_datetime, COALESCE(duration_minutes, live_class_duration_min, 60) as duration_minutes
        FROM lessons
        WHERE id = ${lessonId}
        LIMIT 1
      `;
      if (lessonRes.length > 0 && lessonRes[0].content_type === "live_class") {
        const liveTime = lessonRes[0].live_class_datetime ? new Date(lessonRes[0].live_class_datetime).getTime() : 0;
        const durMin = Number(lessonRes[0].duration_minutes || 60);
        const endTime = liveTime + durMin * 60 * 1000;
        if (endTime > 0 && Date.now() < endTime) {
          return NextResponse.json(
            { error: "Sesi Live Mentoring belum selesai. Status Attended hanya dapat diberikan setelah sesi Live Mentoring selesai." },
            { status: 400 }
          );
        }
      }
    }

    // Check if progress already exists
    const existing = await sql`
      SELECT id FROM lesson_progress 
      WHERE user_id = ${userId} AND lesson_id = ${lessonId} 
      LIMIT 1
    `;

    if (existing.length > 0) {
      await sql`
        UPDATE lesson_progress SET
          is_completed = ${isCompleted},
          completed_at = ${isCompleted ? new Date().toISOString() : null},
          updated_at = NOW()
        WHERE id = ${existing[0].id}
      `;
    } else {
      await sql`
        INSERT INTO lesson_progress (user_id, lesson_id, enrollment_id, is_completed, completed_at, updated_at)
        VALUES (${userId}, ${lessonId}, ${enrollment.id}, ${isCompleted}, ${isCompleted ? new Date().toISOString() : null}, NOW())
      `;
    }

    // Recalculate and update enrollment progress_pct
    const countRes = await sql`
      SELECT COUNT(lp.id) as completed_count
      FROM lesson_progress lp
      JOIN lessons l ON l.id = lp.lesson_id
      JOIN sections s ON s.id = l.section_id
      WHERE lp.enrollment_id = ${enrollment.id}
        AND lp.is_completed = true
        AND l.deleted_at IS NULL
        AND l.content_type != 'exam'
    `;
    const completedCount = Number(countRes[0].completed_count);

    const totalRes = await sql`
      SELECT COUNT(l.id) as total_count
      FROM lessons l
      JOIN sections s ON l.section_id = s.id
      WHERE s.course_id = ${courseId}
        AND l.deleted_at IS NULL
        AND l.content_type != 'exam'
    `;
    const totalCount = Number(totalRes[0].total_count);
    
    const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    await sql`
      UPDATE enrollments
      SET progress_pct = ${progressPct}, updated_at = NOW()
      WHERE id = ${enrollment.id}
    `;

    revalidatePath("/dashboard", "layout");

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("Progress API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
