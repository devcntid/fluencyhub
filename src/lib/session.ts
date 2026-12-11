import { cache } from "react";
import { cookies } from "next/headers";
import { getServerSession } from "next-auth/next";
import { getAuthOptions, getAuthSecret } from "@/lib/auth";
import { IMPERSONATE_COOKIE, verifyImpersonationToken } from "@/lib/impersonate";
import { getUserById } from "@/lib/db/users.queries";

export const getRealSession = cache(async () => {
  const secret = getAuthSecret();
  if (!secret) {
    console.error("NEXTAUTH_SECRET is empty at runtime. Check Vercel env for Production.");
    return null;
  }
  try {
    return await getServerSession(getAuthOptions());
  } catch (error) {
    const digest = (error as { digest?: string } | null)?.digest;
    if (digest === "DYNAMIC_SERVER_USAGE" || digest?.startsWith("NEXT_")) {
      throw error;
    }
    const message = error instanceof Error ? error.message : String(error);
    const code = (error as { code?: string } | null)?.code;
    if (code === "NO_SECRET" || message.toLowerCase().includes("secret")) {
      console.error("NextAuth secret error:", message);
      return null;
    }
    console.warn("[session] NextAuth session error caught gracefully:", message);
    return null;
  }
});

export const auth = cache(async () => {
  const realSession = await getRealSession();
  if (!realSession?.user?.id || realSession.user.role !== "admin") {
    return realSession;
  }

  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(IMPERSONATE_COOKIE)?.value;
    if (!rawToken) return realSession;

    const targetUserId = verifyImpersonationToken(
      rawToken,
      Number(realSession.user.id),
      getAuthSecret()
    );
    if (!targetUserId || targetUserId === Number(realSession.user.id)) {
      return realSession;
    }

    const targetUser = await getUserById(targetUserId);
    if (!targetUser || targetUser.deletedAt) {
      return realSession;
    }

    return {
      ...realSession,
      user: {
        ...realSession.user,
        id: String(targetUser.id),
        role: targetUser.role,
        name: targetUser.name,
        email: targetUser.email,
        image: targetUser.avatarUrl,
        revenueSharePct: targetUser.revenueSharePct,
      },
      impersonatedBy: {
        id: realSession.user.id,
        name: realSession.user.name,
        email: realSession.user.email,
      },
    };
  } catch {
    return realSession;
  }
});
