import crypto from "crypto";

export const IMPERSONATE_COOKIE = "fh_impersonate";
const TTL_SECONDS = 60 * 60 * 4; // 4 hours

export function createImpersonationToken(
  targetUserId: number,
  adminUserId: number,
  secret: string
): string {
  const exp = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  const payload = `${targetUserId}.${adminUserId}.${exp}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyImpersonationToken(
  token: string | undefined | null,
  expectedAdminId: number,
  secret: string
): number | null {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;

  const [targetRaw, adminRaw, expRaw, sigRaw] = parts;
  const targetUserId = Number(targetRaw);
  const adminUserId = Number(adminRaw);
  const exp = Number(expRaw);

  if (
    !Number.isInteger(targetUserId) ||
    targetUserId <= 0 ||
    adminUserId !== expectedAdminId ||
    !Number.isFinite(exp) ||
    exp < Math.floor(Date.now() / 1000)
  ) {
    return null;
  }

  const payload = `${targetRaw}.${adminRaw}.${expRaw}`;
  const expectedSig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const sigBuf = Buffer.from(sigRaw, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  return targetUserId;
}
