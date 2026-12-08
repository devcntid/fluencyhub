import { notFound, redirect } from "next/navigation";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";
import { checkEnrollment } from "@/lib/db/enrollments.queries";
import { getCourseById } from "@/lib/db/courses.queries";
import { getActiveOrderForUserCourse, getOrderByNumber } from "@/lib/db/orders.queries";
import {
  getCourseStageAccessForUser,
  getUnpaidOrderForUserCourse,
} from "@/lib/db/staged-unlock.queries";
import {
  parseDeliveryMode,
  resolveCoursePricingForMode,
} from "@/lib/courses/delivery-pricing";
import { getActivePaymentMethods } from "@/lib/db/payment-methods.queries";
import { midtransClientKey, midtransSnapScriptUrl } from "@/lib/payment/midtrans-public";
import { auth } from "@/lib/session";
import { getUserById } from "@/lib/db/users.queries";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ courseId?: string; editMethod?: string; orderNumber?: string; stage?: string; mode?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const deliveryMode = parseDeliveryMode(params.mode);

  let existingOrder = null;
  if (params.orderNumber && session?.user?.id) {
    const found = await getOrderByNumber(params.orderNumber);
    if (found && found.userId === Number(session.user.id)) {
      existingOrder = found;
    }
  }

  const courseId = Number(params.courseId) || (existingOrder ? existingOrder.courseId : 0);
  if (!courseId) notFound();

  const [course, methods] = await Promise.all([
    getCourseById(courseId),
    getActivePaymentMethods(),
  ]);
  if (!course || course.status !== "published") notFound();

  if (!session?.user.id) {
    redirect(`/auth/signin?callbackUrl=${encodeURIComponent(`/checkout?courseId=${courseId}${params.orderNumber ? `&orderNumber=${params.orderNumber}` : ""}${params.stage ? `&stage=${params.stage}` : ""}${params.mode ? `&mode=${params.mode}` : ""}`)}`);
  }

  const resolvedPricing = resolveCoursePricingForMode(course, deliveryMode);
  const actualMode = resolvedPricing.mode;
  const checkoutCourse = resolvedPricing.isFlagshipDualMode
    ? {
        ...course,
        price: resolvedPricing.price.toFixed(2),
        originalPrice: resolvedPricing.originalPrice
          ? resolvedPricing.originalPrice.toFixed(2)
          : course.originalPrice,
      }
    : course;

  let dbUser = null;
  let stageBannerText: string | null = resolvedPricing.isFlagshipDualMode
    ? `${actualMode === "offline" ? "📍 Kelas Offline (Tatap Muka)" : "💻 Kelas Online"} · 24 Pertemuan`
    : null;
  if (session?.user?.id) {
    const userId = Number(session.user.id);
    const [fetchedUser, enrolled] = await Promise.all([
      getUserById(userId),
      checkEnrollment(userId, courseId),
    ]);
    dbUser = fetchedUser;

    const stageAccess = await getCourseStageAccessForUser({
      userId,
      course,
      isEnrolled: enrolled,
      isStaffPreview: false,
    });

    const canBuyNextStage = enrolled && stageAccess.isStaged && !stageAccess.isFullyUnlocked;

    if (!existingOrder) {
      // Jika sedang membeli tahap lanjutan (Tahap 2/3), hanya lanjutkan order yg belum lunas agar tidak ketarik order Tahap 1 yang sudah paid
      existingOrder = canBuyNextStage
        ? await getUnpaidOrderForUserCourse(userId, courseId)
        : await getActiveOrderForUserCourse(userId, courseId);
    }

    // Jika order baru saja lunas (bukan sedang beli tahap berikutnya), arahkan ke halaman sukses
    if (existingOrder && existingOrder.status === "paid" && !canBuyNextStage) {
      const paidTime = existingOrder.paidAt
        ? new Date(existingOrder.paidAt).getTime()
        : new Date(existingOrder.updatedAt).getTime();
      const isRecent = Date.now() - paidTime < 60 * 60 * 1000; // 1 jam terakhir
      if (isRecent) {
        redirect(`/checkout/success?orderNumber=${existingOrder.orderNumber}`);
      }
    }

    if (enrolled && !canBuyNextStage) {
      redirect(`/dashboard/classroom?tab=videos&c=${courseId}`);
    }

    if (stageAccess.isStaged && stageAccess.nextStageNumber && stageAccess.nextRangeStart && stageAccess.nextRangeEnd) {
      stageBannerText = `Paket Tahap ${stageAccess.nextStageNumber}/${stageAccess.totalStages} · Membuka Pertemuan ${stageAccess.nextRangeStart}–${stageAccess.nextRangeEnd} (8 Pertemuan)`;
    }
  }

  return (
    <CheckoutStepper
      course={checkoutCourse}
      methods={methods}
      user={
        session?.user
          ? {
              name: session.user.name ?? "",
              email: session.user.email ?? "",
              whatsappNumber: dbUser?.whatsappNumber ?? null,
            }
          : null
      }
      midtransClientKey={midtransClientKey()}
      midtransSnapScriptUrl={midtransSnapScriptUrl()}
      initialOrder={existingOrder}
      initialStep={params.editMethod === '1' ? 1 : undefined}
      stageBannerText={stageBannerText}
      deliveryMode={actualMode}
    />
  );
}
