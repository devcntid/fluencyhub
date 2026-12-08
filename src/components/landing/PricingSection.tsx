"use client";

import { useState } from "react";
import Link from "next/link";
import { LandingIcon } from "@/components/landing/LandingIcon";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
import { formatIdr } from "@/lib/utils/cn";
import {
  OFFICIAL_TIER_PRICING,
  isOfflineCourse,
  type DeliveryMode,
} from "@/lib/courses/delivery-pricing";
import type { PublishedCourseCard } from "@/types/db";

type TierFilter = "all" | "tier_bawah" | "tier_menengah" | "tier_tinggi";

export function PricingSection({
  courses,
  enrolledCourseIds = [],
}: {
  courses: PublishedCourseCard[];
  enrolledCourseIds?: number[];
}) {
  const [selectedTier, setSelectedTier] = useState<TierFilter>("all");
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("online");
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const isOffline = deliveryMode === "offline";

  // Match the exact 6 official courses in DB (3 Online + 3 Offline)
  const er1Course = courses.find(
    (c) =>
      c.slug ===
      (isOffline
        ? OFFICIAL_TIER_PRICING.tier_bawah.offlineSlug
        : OFFICIAL_TIER_PRICING.tier_bawah.onlineSlug)
  ) || courses.find((c) => c.tier === "tier_bawah" && isOfflineCourse(c) === isOffline);

  const er2Course = courses.find(
    (c) =>
      c.slug ===
      (isOffline
        ? OFFICIAL_TIER_PRICING.tier_menengah.offlineSlug
        : OFFICIAL_TIER_PRICING.tier_menengah.onlineSlug)
  ) || courses.find((c) => c.tier === "tier_menengah" && isOfflineCourse(c) === isOffline);

  const er3Course = courses.find(
    (c) =>
      c.slug ===
      (isOffline
        ? OFFICIAL_TIER_PRICING.tier_tinggi.offlineSlug
        : OFFICIAL_TIER_PRICING.tier_tinggi.onlineSlug)
  ) || courses.find((c) => c.tier === "tier_tinggi" && isOfflineCourse(c) === isOffline);

  const er1Fallback = isOffline
    ? OFFICIAL_TIER_PRICING.tier_bawah.offline
    : OFFICIAL_TIER_PRICING.tier_bawah.online;
  const er2Fallback = isOffline
    ? OFFICIAL_TIER_PRICING.tier_menengah.offline
    : OFFICIAL_TIER_PRICING.tier_menengah.online;
  const er3Fallback = isOffline
    ? OFFICIAL_TIER_PRICING.tier_tinggi.offline
    : OFFICIAL_TIER_PRICING.tier_tinggi.online;

  // Official 3-Tier Packages (each Online & Offline is its own real course in DB · 24 Pertemuan)
  const tierPackages = [
    {
      tierKey: "tier_bawah" as const,
      code: "ER 1",
      programSlug: "ready-to-speak",
      name: "Daily English Conversation",
      tagline: "Speak English confidently in everyday situations.",
      subBadge: isOffline ? "Offline · Tatap Muka" : "Online · Interaktif",
      price: er1Course ? Number(er1Course.price) : er1Fallback.price,
      originalPrice: er1Course?.originalPrice
        ? Number(er1Course.originalPrice)
        : er1Fallback.originalPrice,
      period: "/ 24 pertemuan",
      slug: er1Course
        ? er1Course.slug
        : isOffline
        ? OFFICIAL_TIER_PRICING.tier_bawah.offlineSlug
        : OFFICIAL_TIER_PRICING.tier_bawah.onlineSlug,
      courseId: er1Course?.id,
      isFeatured: false,
      partnerIcon: isOffline ? "MapPin" : "Video",
      partnerBadge: isOffline
        ? "Tatap Muka Offline · 24 Sesi"
        : "Online + AI Partner · 24 Sesi",
      partnerDesc: isOffline
        ? "Praktik percakapan harian tatap muka langsung bersama trainer."
        : "Belajar online fleksibel + latihan bicara 24/7 bersama Coach Jacko.",
      partnerBg: isOffline
        ? "bg-amber-50/80 border-amber-200/80 text-amber-900"
        : "bg-[#FBF6F1] border-[#E6DED4] text-[#0B2559]",
      features: isOffline
        ? [
            "24 pertemuan tatap muka langsung (Offline)",
            "70% praktik speaking harian + koreksi langsung",
            "Bonus akses AI Speaking Partner & modul 24/7",
            "Tes Baseline & Exit + Sertifikat Kelulusan",
            "Koreksi pelafalan (pronunciation) & intonasi di kelas",
            "Grup komunitas WhatsApp aktif & Ready Points",
          ]
        : [
            "24 pertemuan percakapan harian (Online)",
            "Modul video pembelajaran & latihan mandiri 24/7",
            "Latihan bicara interaktif AI Speaking Partner",
            "Auto-scoring pelafalan & tata bahasa instan",
            "Daily speaking challenge di platform English Ready",
            "Grup komunitas WhatsApp aktif & Ready Points",
          ],
    },
    {
      tierKey: "tier_menengah" as const,
      code: "ER 2",
      programSlug: "ready-for-work",
      name: "English for Work",
      tagline: "Communicate professionally in the workplace.",
      subBadge: isOffline ? "Offline · Tatap Muka" : "Online · Live Zoom",
      price: er2Course ? Number(er2Course.price) : er2Fallback.price,
      originalPrice: er2Course?.originalPrice
        ? Number(er2Course.originalPrice)
        : er2Fallback.originalPrice,
      period: "/ 24 pertemuan",
      slug: er2Course
        ? er2Course.slug
        : isOffline
        ? OFFICIAL_TIER_PRICING.tier_menengah.offlineSlug
        : OFFICIAL_TIER_PRICING.tier_menengah.onlineSlug,
      courseId: er2Course?.id,
      isFeatured: true,
      partnerIcon: isOffline ? "MapPin" : "Video",
      partnerBadge: isOffline
        ? "Trainer Offline · 24 Sesi"
        : "Live Trainer Zoom · 24 Sesi",
      partnerDesc: isOffline
        ? "Simulasi rapat kerja, negosiasi, presentasi & interview tatap muka."
        : "Mentoring Zoom interaktif: roleplay rapat, email bisnis & negosiasi.",
      partnerBg: "bg-orange-50/90 border-[#F26A12]/40 text-[#C2530A]",
      features: isOffline
        ? [
            "24 pertemuan tatap muka bersama Pro Trainer",
            "70% praktik: rapat, negosiasi, email & presentasi",
            "Akses modul video + AI Speaking Partner 24/7",
            "Ready Certificate kompetensi kerja (LinkedIn)",
            "Live feedback bahasa tubuh, aksen & kepercayaan diri",
            "Tes Baseline & Exit untuk mengukur Ready Score",
          ]
        : [
            "24 pertemuan Live Zoom bersama Pro Trainer",
            "70% praktik: rapat, negosiasi, email & presentasi",
            "Akses modul video + AI Speaking Partner 24/7",
            "Ready Certificate kompetensi kerja (LinkedIn)",
            "Kelas kecil interaktif fokus praktik dunia kerja",
            "Tes Baseline & Exit untuk mengukur Ready Score",
          ],
    },
    {
      tierKey: "tier_tinggi" as const,
      code: "ER 3",
      programSlug: "ready-for-the-world",
      name: "English for Specific Purposes (ESP)",
      tagline: "Master English for your professional field.",
      subBadge: isOffline ? "Offline · Tatap Muka" : "Online · Executive",
      price: er3Course ? Number(er3Course.price) : er3Fallback.price,
      originalPrice: er3Course?.originalPrice
        ? Number(er3Course.originalPrice)
        : er3Fallback.originalPrice,
      period: "/ 24 pertemuan",
      slug: er3Course
        ? er3Course.slug
        : isOffline
        ? OFFICIAL_TIER_PRICING.tier_tinggi.offlineSlug
        : OFFICIAL_TIER_PRICING.tier_tinggi.onlineSlug,
      courseId: er3Course?.id,
      isFeatured: false,
      partnerIcon: isOffline ? "MapPin" : "Video",
      partnerBadge: isOffline
        ? "Executive Trainer Offline · 24 Sesi"
        : "Executive Trainer Online · 24 Sesi",
      partnerDesc: isOffline
        ? "Tatap muka kustom sesuai industri & profesi (Tech, Law, Finance, dll)."
        : "Intensif online kustom sesuai terminologi industri & profesimu.",
      partnerBg: isOffline
        ? "bg-amber-50/80 border-amber-200/80 text-amber-900"
        : "bg-[#F0F7FF] border-[#B9DDFE] text-[#0B2559]",
      features: isOffline
        ? [
            "24 pertemuan tatap muka khusus bidang industri",
            "Simulasi interview, negosiasi & pitch presentation",
            "Review dokumen nyata (CV, proposal & slide deck)",
            "Executive Certificate of Completion resmi",
            "Jadwal & lokasi Learning Hub terstruktur",
            "Konsultasi prioritas bersama Master Trainer",
          ]
        : [
            "24 pertemuan online khusus bidang industri",
            "Simulasi interview, negosiasi & pitch presentation",
            "Review dokumen nyata (CV, proposal & slide deck)",
            "Executive Certificate of Completion resmi",
            "Jadwal fleksibel Zoom bersama Master Trainer",
            "Akses penuh modul digital + AI Partner 24/7",
          ],
    },
  ];

  // Helper counts per tier
  const countBawah = courses.filter((c) => c.tier === "tier_bawah").length;
  const countMenengah = courses.filter((c) => c.tier === "tier_menengah").length;
  const countTinggi = courses.filter((c) => c.tier === "tier_tinggi").length;

  // Filtered courses based on selected tab
  const filteredCourses = courses.filter((c) => {
    if (selectedTier === "all") return true;
    return c.tier === selectedTier;
  });

  function handleFilterTier(tier: TierFilter) {
    setSelectedTier(tier);
    const catalogEl = document.getElementById("katalog-kelas");
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <section id="harga" className="border-b border-[#E6DED4] bg-[#FBF6F1] px-4 py-16 scroll-mt-20 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1200px]">
        {/* Section Header */}
        <ScrollReveal variant="rise">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <div className="mb-3 text-[13px] font-bold uppercase tracking-[0.12em] text-[#C2530A]">
              Pilihan Program &amp; Tingkat Kelas
            </div>
            <h2 className="mb-3.5 text-3xl font-extrabold tracking-[-0.02em] text-[#0B2559] sm:text-[38px]">
              Tiga Program Utama · Satu Tujuan Komunikasi
            </h2>
            <p className="text-sm leading-relaxed text-[#3D4760] sm:text-base">
              Learn English. Speak Confidently. Be Ready. Pilih mode belajar{" "}
              <strong>Online</strong> atau <strong>Offline (Tatap Muka)</strong> dengan kurikulum lengkap <strong>24 pertemuan</strong> di setiap program.
            </p>
          </div>
        </ScrollReveal>

        {/* Online vs Offline Mode Switcher */}
        <ScrollReveal variant="zoom" delay={90}>
          <div className="mb-9 flex flex-col items-center justify-center gap-2.5">
          <div
            role="tablist"
            aria-label="Pilih Tipe Kelas Online atau Offline"
            className="inline-flex items-center rounded-2xl border border-[#E6DED4] bg-white p-1.5 shadow-sm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={deliveryMode === "online"}
              onClick={() => setDeliveryMode("online")}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                deliveryMode === "online"
                  ? "bg-[#0B2559] text-white shadow-sm"
                  : "text-[#3D4760] hover:bg-[#FBF6F1] hover:text-[#0B2559]"
              }`}
            >
              <LandingIcon name="Video" size={16} color="currentColor" />
              <span>Kelas Online</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  deliveryMode === "online"
                    ? "bg-white/20 text-white"
                    : "bg-[#FBF6F1] text-[#C2530A]"
                }`}
              >
                24 Pertemuan
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={deliveryMode === "offline"}
              onClick={() => setDeliveryMode("offline")}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                deliveryMode === "offline"
                  ? "bg-[#C2530A] text-white shadow-sm"
                  : "text-[#3D4760] hover:bg-[#FBF6F1] hover:text-[#0B2559]"
              }`}
            >
              <LandingIcon name="MapPin" size={16} color="currentColor" />
              <span>Kelas Offline</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  deliveryMode === "offline"
                    ? "bg-white/20 text-white"
                    : "bg-[#FFF4EC] text-[#C2530A]"
                }`}
              >
                Tatap Muka
              </span>
            </button>
          </div>

          <p className="text-xs font-semibold text-[#4A5468]">
            {deliveryMode === "online" ? (
              <>
                Menampilkan paket <strong className="text-[#0B2559]">Kelas Online</strong> (Zoom Interaktif &amp; Platform Belajar · 24 Pertemuan)
              </>
            ) : (
              <>
                Menampilkan paket <strong className="text-[#C2530A]">Kelas Offline</strong> (Tatap Muka Langsung bersama Trainer · 24 Pertemuan)
              </>
            )}
          </p>
        </div>
        </ScrollReveal>

        {/* 3-Tier Pricing Grid */}
        <div className="mb-14 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3 lg:gap-6">
          {tierPackages.map((pkg, pkgIdx) => {
            const isEnrolled = pkg.courseId ? enrolledCourseIds.includes(pkg.courseId) : false;
            const isFeatured = pkg.isFeatured;
            const isExpanded = Boolean(expandedCards[pkg.tierKey]);
            const visibleFeatures = isExpanded ? pkg.features : pkg.features.slice(0, 4);
            const hiddenCount = Math.max(0, pkg.features.length - 4);
            const classCountInTier =
              pkg.tierKey === "tier_bawah"
                ? countBawah
                : pkg.tierKey === "tier_menengah"
                ? countMenengah
                : countTinggi;

            return (
              <ScrollReveal
                key={pkg.tierKey}
                variant="tilt-up"
                delay={pkgIdx * 110}
                className="flex h-full"
              >
              <div
                className={`relative flex w-full flex-col rounded-[22px] transition-all duration-200 ${
                  isFeatured
                    ? "z-10 border-2 border-[#0B2559] bg-white shadow-[0_14px_34px_rgba(11,37,89,0.11)] lg:-translate-y-1.5"
                    : "border border-[#E6DED4] bg-white shadow-[0_1px_0_#E6DED4] hover:border-[#0B2559]/30 hover:shadow-md"
                }`}
              >
                {/* Popular Badge on Top */}
                {isFeatured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0B2559] px-3.5 py-1 text-[10px] font-extrabold tracking-wide text-white shadow-sm">
                      <LandingIcon name="Sparkles" size={12} color="#F26A12" />
                      REKOMENDASI UTAMA
                    </span>
                  </div>
                )}

                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  {/* Tier Badges */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="rounded-lg bg-[#0B2559] px-2.5 py-0.5 text-[11px] font-black tracking-wider text-white shadow-xs">
                      {pkg.code}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isFeatured
                          ? "border border-[#F26A12]/40 bg-[#FFF4EC] text-[#C2530A]"
                          : "border border-[#E6DED4] bg-[#FBF6F1] text-[#4A5468]"
                      }`}
                    >
                      {pkg.subBadge}
                    </span>
                  </div>

                  {/* Title & Tagline (compact & horizontally aligned) */}
                  <div className="min-h-[48px] flex items-center">
                    <h3 className="text-[18px] sm:text-[19px] font-extrabold leading-[1.25] text-[#0B2559]">
                      {pkg.name}
                    </h3>
                  </div>
                  <p className="mt-1 mb-3.5 text-[11.5px] text-zinc-500 font-medium italic line-clamp-1">
                    &ldquo;{pkg.tagline}&rdquo;
                  </p>

                  {/* Compact Pricing Box */}
                  <div className="mb-4 pb-4 border-b border-zinc-100">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <span className="text-[28px] sm:text-[30px] font-extrabold tracking-tight text-[#0B2559] tabular-nums leading-none">
                        {formatIdr(pkg.price)}
                      </span>
                      <span className="whitespace-nowrap text-[11.5px] text-zinc-500 font-semibold">
                        {pkg.period}
                      </span>
                    </div>
                    {pkg.originalPrice > pkg.price && (
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[11.5px] text-zinc-400 line-through tabular-nums">
                          {formatIdr(pkg.originalPrice)}
                        </span>
                        <span className="text-[10px] font-bold text-[#F26A12] bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
                          Hemat {formatIdr(pkg.originalPrice - pkg.price)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Sleek Compact Partner Strip */}
                  <div className={`rounded-xl px-3.5 py-2.5 mb-4 border ${pkg.partnerBg}`}>
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white shadow-2xs">
                        <LandingIcon name={pkg.partnerIcon as any} size={13} color="currentColor" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-extrabold text-[12px] text-[#0B2559] leading-tight truncate">
                          {pkg.partnerBadge}
                        </div>
                        <p className="mt-0.5 text-[11px] text-zinc-600 leading-snug line-clamp-2">
                          {pkg.partnerDesc}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Compact Features List (4 highlights + optional expand) */}
                  <div className="space-y-2 mb-5 flex-1">
                    {visibleFeatures.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-[12px] text-zinc-700">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mt-0.5">
                          <svg className="w-2.5 h-2.5 stroke-current stroke-[3]" viewBox="0 0 24 24" fill="none">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                        <span className="leading-snug">{feat}</span>
                      </div>
                    ))}
                    {hiddenCount > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCards((prev) => ({
                            ...prev,
                            [pkg.tierKey]: !prev[pkg.tierKey],
                          }))
                        }
                        className="mt-1 inline-flex items-center gap-1 pl-6 text-[11px] font-bold text-[#0062D1] hover:text-[#0B2559] cursor-pointer"
                      >
                        <span>
                          {isExpanded ? "Sembunyikan rincian" : `+ ${hiddenCount} fasilitas lainnya`}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* CTA Buttons */}
                  <div className="space-y-1.5 mt-auto">
                    {isEnrolled ? (
                      <Link
                        href={`/dashboard/classroom?c=${pkg.courseId}`}
                        className="w-full py-3 px-4 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs text-center border border-emerald-200 shadow-2xs hover:bg-emerald-100 transition flex items-center justify-center gap-2"
                      >
                        <span>Sudah Terdaftar · Buka Kelas</span>
                        <LandingIcon name="ArrowRight" size={14} color="currentColor" />
                      </Link>
                    ) : (
                      <Link
                        href={`/courses/${pkg.slug}`}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-center text-xs font-extrabold shadow-xs transition active:scale-98 ${
                          isFeatured
                            ? "bg-[#C2530A] text-white hover:bg-[#a84507]"
                            : "bg-[#0B2559] text-white hover:bg-[#133882]"
                        }`}
                      >
                        <span>
                          Pilih {pkg.code} ({isOffline ? "Offline" : "Online"})
                        </span>
                        <LandingIcon name="ArrowRight" size={14} color="#fff" />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => handleFilterTier(pkg.tierKey)}
                      className="flex w-full cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 text-[11.5px] font-semibold text-[#4A5468] transition hover:text-[#0B2559]"
                    >
                      <span>Lihat {classCountInTier} kelas di {pkg.code}</span>
                      <LandingIcon name="ChevronDown" size={13} color="currentColor" />
                    </button>
                  </div>
                </div>
              </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* ---------------------------------------------------- */}
        {/* Course Catalog Filter Section */}
        {/* ---------------------------------------------------- */}
        <div id="katalog-kelas" className="pt-10 border-t border-[#E6DED4] scroll-mt-24">
          <ScrollReveal variant="rise">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F7FF] text-[#0062D1] text-xs font-bold border border-[#B9DDFE] mb-2">
                <LandingIcon name="BookOpen" size={13} color="currentColor" />
                <span>Katalog Kelas & Spesialisasi</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B2559] mb-2">
                Pilihan Kelas Sesuai Tingkatan Program
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500">
                Tekan tombol program di bawah untuk menyaring kelas yang ingin kamu ikuti berdasarkan tingkatan kurikulum English Ready.
              </p>
            </div>
          </ScrollReveal>

          {/* Interactive Tier Filter Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-8">
            {/* Filter All */}
            <button
              type="button"
              onClick={() => setSelectedTier("all")}
              className={`px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-2xs ${
                selectedTier === "all"
                  ? "bg-[#0B2559] text-white shadow-md scale-102"
                  : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-200"
              }`}
            >
              <span>🌐 Semua Kelas</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                  selectedTier === "all"
                    ? "bg-white/20 text-white"
                    : "bg-zinc-100 text-zinc-600"
                }`}
              >
                {courses.length}
              </span>
            </button>

            {/* Filter ER 1 */}
            <button
              type="button"
              onClick={() => setSelectedTier("tier_bawah")}
              className={`px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-2xs ${
                selectedTier === "tier_bawah"
                  ? "bg-amber-600 text-white shadow-md scale-102 ring-2 ring-amber-400/40"
                  : "bg-white text-zinc-700 hover:bg-amber-50 hover:text-amber-800 border border-zinc-200"
              }`}
            >
              <span>🥉 ER 1 · Daily Conversation</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                  selectedTier === "tier_bawah"
                    ? "bg-white/20 text-white"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {countBawah}
              </span>
            </button>

            {/* Filter ER 2 */}
            <button
              type="button"
              onClick={() => setSelectedTier("tier_menengah")}
              className={`px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-2xs ${
                selectedTier === "tier_menengah"
                  ? "bg-[#0073F5] text-white shadow-md scale-102 ring-2 ring-[#0073F5]/35"
                  : "bg-white text-zinc-700 hover:bg-[#F0F7FF] hover:text-[#0062D1] border border-zinc-200"
              }`}
            >
              <span>🥈 ER 2 · English for Work</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                  selectedTier === "tier_menengah"
                    ? "bg-white/20 text-white"
                    : "bg-[#F0F7FF] text-[#0062D1] border border-[#B9DDFE]"
                }`}
              >
                {countMenengah}
              </span>
            </button>

            {/* Filter ER 3 */}
            <button
              type="button"
              onClick={() => setSelectedTier("tier_tinggi")}
              className={`flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold shadow-2xs transition-all sm:text-sm ${
                selectedTier === "tier_tinggi"
                  ? "scale-102 bg-[#C2530A] text-white shadow-md ring-2 ring-[#F26A12]/40"
                  : "border border-[#E6DED4] bg-white text-[#0B2559] hover:border-[#C2530A]/40 hover:bg-[#FFF4EC]"
              }`}
            >
              <span>🥇 ER 3 · Specific Purposes</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  selectedTier === "tier_tinggi"
                    ? "bg-white/20 text-white"
                    : "border border-[#F26A12]/30 bg-[#FFF4EC] text-[#C2530A]"
                }`}
              >
                {countTinggi}
              </span>
            </button>
          </div>

          {/* Active Filter Explanatory Banner */}
          <div className="mb-8 p-4 rounded-2xl bg-white border border-[#E6DED4] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F7FF] text-[#0073F5]">
                <LandingIcon name="Sparkles" size={18} color="currentColor" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-[#0B2559]">
                  {selectedTier === "all" && "Menampilkan Semua Kelas di Platform English Ready"}
                  {selectedTier === "tier_bawah" && "ER 1 – Daily English Conversation: Komunikasi sehari-hari, speaking, listening, vocabulary, & pronunciation."}
                  {selectedTier === "tier_menengah" && "ER 2 – English for Work: Komunikasi profesional di tempat kerja, email bisnis, meeting, & presentasi."}
                  {selectedTier === "tier_tinggi" && "ER 3 – English for Specific Purposes (ESP): Bahasa Inggris sesuai industri, profesi, & kebutuhan pekerjaan spesifik."}
                </p>
                <p className="text-[11px] text-zinc-500">
                  {selectedTier === "all"
                    ? "Kamu bisa memilih tombol program di atas untuk menyaring kelas sesuai tingkatan kurikulum English Ready."
                    : selectedTier === "tier_bawah"
                    ? "Target peserta: Pelajar, mahasiswa, karyawan, profesional, dan pembelajar umum (Speak English confidently in everyday situations)."
                    : selectedTier === "tier_menengah"
                    ? "Target peserta: Karyawan, staf kantor, supervisor, manajer, jobseeker (Communicate professionally in the workplace)."
                    : "Target peserta: Supervisors, managers, executives, dan profesional di bidang industri spesifik (Master English for your professional field)."}
                </p>
              </div>
            </div>
            <div className="text-xs font-bold text-zinc-600 shrink-0 self-end sm:self-auto">
              Total: <span className="text-[#0062D1] font-extrabold">{filteredCourses.length}</span> kelas
            </div>
          </div>

          {/* Courses Grid */}
          {filteredCourses.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-12 text-center text-zinc-500">
              <p className="text-sm font-bold text-zinc-700">Belum ada kelas yang terdaftar pada paket ini.</p>
              <p className="text-xs text-zinc-500 mt-1">Silakan pilih paket lain atau hubungi admin kami.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((c, cIdx) => {
                const isEnrolled = enrolledCourseIds.includes(c.id);
                const isBawah = c.tier === "tier_bawah";
                const isTinggi = c.tier === "tier_tinggi";
                const courseIsOffline = isOfflineCourse(c);
                const displayPrice = Number(c.price);

                return (
                  <ScrollReveal
                    key={c.id}
                    variant="rise"
                    delay={(cIdx % 3) * 90}
                    className="flex h-full"
                  >
                  <article
                    className="group flex w-full flex-col bg-white rounded-3xl border border-[#E6DED4] overflow-hidden shadow-2xs hover:shadow-lg hover:border-zinc-300 transition-all duration-300"
                  >
                    {/* Thumbnail Section */}
                    <div className="relative aspect-video w-full bg-zinc-100 overflow-hidden">
                      {c.thumbnailUrl ? (
                        <img
                          src={c.thumbnailUrl}
                          alt={c.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#FBF6F1] text-[#0B2559]">
                          <LandingIcon name="BookOpen" size={28} color="currentColor" />
                        </div>
                      )}

                      {/* Top Badges (Tier & Level) */}
                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-1.5 pointer-events-none">
                        {/* Tier Badge */}
                        <span
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md shadow-xs ${
                            isBawah
                              ? "bg-[#0B2559]/90 text-white"
                              : isTinggi
                              ? "bg-[#C2530A]/95 text-white"
                              : "bg-[#0073F5]/95 text-white"
                          }`}
                        >
                          {isBawah
                            ? "🥉 ER 1 · Daily Conversation"
                            : isTinggi
                            ? "🥇 ER 3 · Specific Purposes"
                            : "🥈 ER 2 · English for Work"}
                        </span>

                        {/* Level Badge */}
                        {c.level && (
                          <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white/90 text-zinc-800 capitalize backdrop-blur-md shadow-xs border border-white/60">
                            {c.level.replace("_", " ")}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      {/* Speaking Partner Indicator Pill */}
                      <div className="mb-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border ${
                            isBawah
                              ? "bg-[#FBF6F1] text-[#0B2559] border-[#E6DED4]"
                              : isTinggi
                              ? "bg-[#FFF4EC] text-[#C2530A] border-[#F26A12]/40"
                              : "bg-[#F0F7FF] text-[#0062D1] border-[#B9DDFE]"
                          }`}
                        >
                          <LandingIcon
                            name={courseIsOffline ? "MapPin" : "Video"}
                            size={12}
                            color="currentColor"
                          />
                          <span>
                            {courseIsOffline
                              ? "📍 Kelas Offline · 24 Pertemuan"
                              : "💻 Kelas Online · 24 Pertemuan"}
                          </span>
                        </span>
                      </div>

                      {/* Course Title */}
                      <h4 className="font-extrabold text-base text-[#0B2559] mb-2 line-clamp-2 leading-snug group-hover:text-[#0062D1] transition-colors">
                        {c.title}
                      </h4>

                      {/* Short Description */}
                      {c.shortDescription && (
                        <p className="text-xs text-zinc-500 line-clamp-2 mb-4 leading-relaxed">
                          {c.shortDescription}
                        </p>
                      )}

                      <p className="text-xs text-zinc-400 mb-4 mt-auto">
                        Instruktur: <span className="font-semibold text-zinc-600">{c.instructorName || "English Ready Trainer"}</span>
                      </p>

                      {/* Footer: Price & CTA Link */}
                      <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                        <div>
                          <div className="text-[10px] uppercase font-bold text-zinc-400">
                            {courseIsOffline ? "Investasi (Offline)" : "Investasi (Online)"}
                          </div>
                          <div className="font-extrabold text-lg text-[#0B2559]">
                            {c.isFree ? "Gratis" : formatIdr(displayPrice)}
                          </div>
                        </div>

                        <Link
                          href={
                            isEnrolled
                              ? `/dashboard/classroom?c=${c.id}`
                              : `/courses/${c.slug}`
                          }
                          className={`py-2 px-3.5 rounded-xl font-bold text-xs shadow-2xs transition flex items-center gap-1.5 active:scale-98 ${
                            isEnrolled
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                              : "bg-[#0B2559] text-white hover:bg-[#F26A12]"
                          }`}
                        >
                          <span>{isEnrolled ? "Buka Materi" : "Lihat Detail"}</span>
                          <LandingIcon name="ArrowRight" size={13} color="currentColor" />
                        </Link>
                      </div>
                    </div>
                  </article>
                  </ScrollReveal>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default PricingSection;
