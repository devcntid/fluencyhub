import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { getAdminPath, getAuthSecret } from "@/lib/auth";
import { getUserById } from "@/lib/db/users.queries";
import { createImpersonationToken, IMPERSONATE_COOKIE } from "@/lib/impersonate";
import { createAuditLog } from "@/lib/db/audit-logs.queries";

export async function POST(req: Request) {
  const gate = await requireAdmin();
  if (gate.error) return gate.error;

  const adminId = Number(gate.session!.user.id);
  const body = (await req.json().catch(() => ({}))) as { userId?: number | null };
  const adminBase = `/${getAdminPath()}`;

  // Stop impersonating -> return to admin panel
  if (!body.userId) {
    const res = NextResponse.json({
      success: true,
      redirectTo: `${adminBase}/users`,
    });
    res.cookies.set(IMPERSONATE_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
    return res;
  }

  const targetId = Number(body.userId);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return NextResponse.json({ error: "User ID tidak valid" }, { status: 400 });
  }

  const targetUser = await getUserById(targetId);
  if (!targetUser || targetUser.deletedAt) {
    return NextResponse.json({ error: "Pengguna tidak ditemukan" }, { status: 404 });
  }

  const token = createImpersonationToken(targetUser.id, adminId, getAuthSecret());
  const redirectTo =
    targetUser.role === "instructor"
      ? "/instructor"
      : targetUser.role === "admin"
      ? adminBase
      : "/dashboard";

  await createAuditLog({
    adminId,
    action: "IMPERSONATE_USER",
    entityType: "user",
    entityId: targetUser.id,
    newValueJson: {
      targetEmail: targetUser.email,
      targetRole: targetUser.role,
    },
    ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    userAgent: req.headers.get("user-agent") ?? undefined,
  }).catch(console.error);

  const res = NextResponse.json({
    success: true,
    redirectTo,
    user: {
      id: targetUser.id,
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role,
    },
  });

  res.cookies.set(IMPERSONATE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 4,
  });

  return res;
}
