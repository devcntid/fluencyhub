export type DeliveryMode = "online" | "offline";

export function parseDeliveryMode(raw?: string | null): DeliveryMode {
  return raw?.toLowerCase() === "offline" ? "offline" : "online";
}

export interface TierDeliveryPricing {
  tierKey: "tier_bawah" | "tier_menengah" | "tier_tinggi";
  code: "ER 1" | "ER 2" | "ER 3";
  onlineSlug: string;
  offlineSlug: string;
  sessions: number;
  online: {
    price: number;
    originalPrice: number;
    label: string;
  };
  offline: {
    price: number;
    originalPrice: number;
    label: string;
  };
}

export const OFFICIAL_TIER_PRICING: Record<
  "tier_bawah" | "tier_menengah" | "tier_tinggi",
  TierDeliveryPricing
> = {
  tier_bawah: {
    tierKey: "tier_bawah",
    code: "ER 1",
    onlineSlug: "ready-daily",
    offlineSlug: "daily-english-offline",
    sessions: 24,
    online: {
      price: 350000,
      originalPrice: 500000,
      label: "Kelas Online · 24 Pertemuan",
    },
    offline: {
      price: 1155000,
      originalPrice: 1450000,
      label: "Kelas Offline · 24 Pertemuan",
    },
  },
  tier_menengah: {
    tierKey: "tier_menengah",
    code: "ER 2",
    onlineSlug: "cohort-ready-for-work",
    offlineSlug: "english-for-work-offline",
    sessions: 24,
    online: {
      price: 999000,
      originalPrice: 1350000,
      label: "Kelas Online · 24 Pertemuan",
    },
    offline: {
      price: 2250000,
      originalPrice: 2750000,
      label: "Kelas Offline · 24 Pertemuan",
    },
  },
  tier_tinggi: {
    tierKey: "tier_tinggi",
    code: "ER 3",
    onlineSlug: "ready-path-executive",
    offlineSlug: "esp-offline",
    sessions: 24,
    online: {
      price: 1550000,
      originalPrice: 1950000,
      label: "Kelas Online · 24 Pertemuan",
    },
    offline: {
      price: 3550000,
      originalPrice: 4250000,
      label: "Kelas Offline · 24 Pertemuan",
    },
  },
};

export function isOfflineCourse(course: {
  slug?: string | null;
  speakingPartnerType?: string | null;
}): boolean {
  if (course.speakingPartnerType === "trainer_offline") return true;
  if (course.slug && course.slug.endsWith("-offline")) return true;
  return false;
}

export function getCourseDeliveryPair(slug?: string | null): {
  mode: DeliveryMode;
  onlineSlug: string;
  offlineSlug: string;
  spec: TierDeliveryPricing;
} | null {
  if (!slug) return null;
  for (const spec of Object.values(OFFICIAL_TIER_PRICING)) {
    if (slug === spec.onlineSlug) {
      return { mode: "online", onlineSlug: spec.onlineSlug, offlineSlug: spec.offlineSlug, spec };
    }
    if (slug === spec.offlineSlug) {
      return { mode: "offline", onlineSlug: spec.onlineSlug, offlineSlug: spec.offlineSlug, spec };
    }
  }
  return null;
}

export function resolveCoursePricingForMode(
  course: {
    slug?: string | null;
    tier?: string | null;
    speakingPartnerType?: string | null;
    price: string | number;
    originalPrice?: string | number | null;
  },
  _mode?: DeliveryMode
): {
  isFlagshipDualMode: boolean;
  mode: DeliveryMode;
  price: number;
  originalPrice: number | null;
  sessions: number | null;
  modeLabel: string;
} {
  const pair = getCourseDeliveryPair(course.slug);
  const actualMode: DeliveryMode = pair
    ? pair.mode
    : isOfflineCourse(course)
    ? "offline"
    : "online";

  return {
    isFlagshipDualMode: Boolean(pair),
    mode: actualMode,
    price: Number(course.price || 0),
    originalPrice: course.originalPrice ? Number(course.originalPrice) : null,
    sessions: pair ? pair.spec.sessions : 24,
    modeLabel:
      actualMode === "offline"
        ? "Kelas Offline (Tatap Muka) · 24 Pertemuan"
        : "Kelas Online · 24 Pertemuan",
  };
}
