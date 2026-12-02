"use client";

import { useState } from "react";
import Link from "next/link";
import { LandingIcon } from "@/components/landing/LandingIcon";
import { formatIdr } from "@/lib/utils/cn";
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

  // Find official 3-tier flagship packages
  const bawahCourse = courses.find((c) => c.tier === "tier_bawah" || c.slug === "ready-daily");
  const menengahCourse =
    courses.find((c) => c.tier === "tier_menengah" && (c.slug === "cohort-ready-for-work" || c.isFeatured)) ||
    courses.find((c) => c.tier === "tier_menengah");
  const tinggiCourse = courses.find((c) => c.tier === "tier_tinggi" || c.slug === "ready-path-executive");

  // Fallback defaults if specific tier courses are not in the database yet
  const tierPackages = [
    {
      tierKey: "tier_bawah" as const,
      code: "ER 1",
      programSlug: "ready-to-speak",
      name: "Daily English Conversation",
      tagline: "Speak English confidently in everyday situations.",
      subBadge: "Komunikasi Sehari-hari",
      price: bawahCourse ? Number(bawahCourse.price) : 99000,
      originalPrice: bawahCourse ? Number(bawahCourse.originalPrice || 199000) : 199000,
      period: "/ 8 sesi latihan AI",
      slug: bawahCourse ? bawahCourse.slug : "ready-daily",
      courseId: bawahCourse?.id,
      isFeatured: false,
      partnerIcon: "Bot",
      partnerBadge: "8 Kali Sesi AI Speaking Partner",
      partnerDesc: "Latihan bicara interaktif 24/7 dengan auto-scoring poin & feedback instan per sesi percakapan sehari-hari.",
      partnerBg: "bg-[#FBF6F1] border-[#E6DED4] text-[#0B2559]",
      features: [
        "Kurikulum 24 topik percakapan harian (Daily Activities, Shopping, Travel, dll.)",
        "8 kali sesi latihan bicara bersama AI Speaking Partner (Coach Jacko)",
        "Auto-scoring kelancaran & evaluasi pelafalan/tata bahasa instan",
        "Daily speaking challenge harian di platform English Ready",
        "Grup komunitas diskusi WhatsApp aktif",
        "Pelacakan grafik Ready Points di dashboard kemajuan belajar",
      ],
    },
    {
      tierKey: "tier_menengah" as const,
      code: "ER 2",
      programSlug: "ready-for-work",
      name: "English for Work",
      tagline: "Communicate professionally in the workplace.",
      subBadge: "General Business English",
      price: menengahCourse ? Number(menengahCourse.price) : 1490000,
      originalPrice: menengahCourse ? Number(menengahCourse.originalPrice || 1990000) : 1990000,
      period: "/ program (6 minggu)",
      slug: menengahCourse ? menengahCourse.slug : "cohort-ready-for-work",
      courseId: menengahCourse?.id,
      isFeatured: true,
      partnerIcon: "Video",
      partnerBadge: "Live Trainer Online (Cohort Zoom)",
      partnerDesc: "Sesi intensif kelas kelompok online (maks. 12 peserta) dengan roleplay rapat, email bisnis, negosiasi, dan presentasi bersama instruktur.",
      partnerBg: "bg-orange-50/90 border-[#F26A12]/40 text-[#C2530A]",
      features: [
        "Semua fasilitas materi modul pembelajaran video + AI Speaking Partner",
        "6 sesi live online mentoring (90 menit) via Zoom bersama Professional Trainer",
        "Kelas kecil interaktif (maksimal 12 orang per kelompok)",
        "Praktik 70% communicative: rapat kerja, negosiasi, email bisnis & presentasi",
        "Tes Baseline & Exit untuk mengukur kenaikan Ready Score",
        "Ready Certificate resmi berbasis kompetensi kerja untuk profil LinkedIn",
        "Opsi cicilan 3x Rp 497.000 / bulan",
      ],
    },
    {
      tierKey: "tier_tinggi" as const,
      code: "ER 3",
      programSlug: "ready-for-the-world",
      name: "English for Specific Purposes (ESP)",
      tagline: "Master English for your professional field.",
      subBadge: "Industri & Okupasi",
      price: tinggiCourse ? Number(tinggiCourse.price) : 2690000,
      originalPrice: tinggiCourse ? Number(tinggiCourse.originalPrice || 3490000) : 3490000,
      period: "/ program privat (6 minggu)",
      slug: tinggiCourse ? tinggiCourse.slug : "ready-path-executive",
      courseId: tinggiCourse?.id,
      isFeatured: false,
      partnerIcon: "MapPin",
      partnerBadge: "Trainer Tatap Muka (Offline / Zoom)",
      partnerDesc: "12 sesi bimbingan privat 1-on-1 tatap muka langsung (bebas tentukan lokasi: kafe/kantor/coworking) atau online khusus kebutuhan industri & profesimu.",
      partnerBg: "bg-amber-50/80 border-amber-200/80 text-amber-800",
      features: [
        "Kurikulum khusus disesuaikan bidang kerja spesifik (Hospitality, Tech, Law, Finance, dll.)",
        "12 pertemuan privat 1-on-1 dalam 6 minggu (Offline Tatap Muka / Zoom)",
        "Fitur Bebas Atur Titik Lokasi Temu (Coworking Space, Kafe, atau Kantor)",
        "Simulasi intensif wawancara kerja & pitch presentation personal",
        "Review eksklusif dokumen nyata (CV, proposal kerja, slide deck eksekutif)",
        "Akses konsultasi prioritas personal langsung dengan Master Trainer",
        "Executive Certificate of Completion English Ready",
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
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <div className="mb-3 text-[13px] font-bold uppercase tracking-[0.12em] text-[#C2530A]">
            Pilihan Program & Tingkat Kelas
          </div>
          <h2 className="mb-3.5 text-3xl font-extrabold tracking-[-0.02em] text-[#0B2559] sm:text-[38px]">
            Tiga Program Utama · Satu Tujuan Komunikasi
          </h2>
          <p className="text-sm leading-relaxed text-[#3D4760] sm:text-base">
            Learn English. Speak Confidently. Be Ready. Pilih tingkatan program pelatihan yang dirancang terstruktur mulai dari komunikasi harian, profesional kerja, hingga spesialisasi industri.
          </p>
        </div>

        {/* 3-Tier Pricing Grid */}
        <div className="mb-20 grid grid-cols-1 items-stretch gap-7 lg:grid-cols-3">
          {tierPackages.map((pkg) => {
            const isEnrolled = pkg.courseId ? enrolledCourseIds.includes(pkg.courseId) : false;
            const isFeatured = pkg.isFeatured;
            const classCountInTier =
              pkg.tierKey === "tier_bawah"
                ? countBawah
                : pkg.tierKey === "tier_menengah"
                ? countMenengah
                : countTinggi;

            return (
              <div
                key={pkg.tierKey}
                className={`relative flex flex-col rounded-[24px] transition-all duration-200 ${
                  isFeatured
                    ? "z-10 border-2 border-[#0B2559] bg-white shadow-[0_12px_32px_rgba(11,37,89,0.1)] lg:-translate-y-2"
                    : "border border-[#E6DED4] bg-white shadow-[0_1px_0_#E6DED4] hover:shadow-md"
                }`}
              >
                {/* Popular Badge on Top */}
                {isFeatured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0B2559] px-4 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-sm">
                      <LandingIcon name="Sparkles" size={13} color="#F26A12" />
                      PALING DIMINATI · REKOMENDASI UTAMA
                    </span>
                  </div>
                )}

                <div className="p-7 sm:p-8 flex flex-col flex-1">
                  {/* Tier Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <span className="rounded-lg bg-[#0B2559] px-3 py-1 text-xs font-black tracking-wider text-white shadow-xs">
                      {pkg.code}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        isFeatured
                          ? "border border-[#F26A12]/40 bg-[#FFF4EC] text-[#C2530A]"
                          : "border border-[#E6DED4] bg-[#FBF6F1] text-[#4A5468]"
                      }`}
                    >
                      {pkg.subBadge}
                    </span>
                  </div>

                  {/* Title & Tagline with consistent vertical alignment */}
                  <div className="min-h-[58px] flex items-center mb-1">
                    <h3 className="text-xl sm:text-[22px] font-extrabold leading-snug text-[#0B2559]">
                      {pkg.name}
                    </h3>
                  </div>
                  <div className="min-h-[38px] flex items-start mb-6">
                    <p className="text-xs text-zinc-500 font-medium italic leading-relaxed">
                      &ldquo;{pkg.tagline}&rdquo;
                    </p>
                  </div>

                  {/* Pricing Box */}
                  <div className="mb-6 pb-6 border-b border-zinc-100">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-[#0B2559]">
                        {formatIdr(pkg.price)}
                      </span>
                      <span className="text-xs text-zinc-500 font-medium">
                        {pkg.period}
                      </span>
                    </div>
                    {pkg.originalPrice > pkg.price && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-zinc-400 line-through">
                          {formatIdr(pkg.originalPrice)}
                        </span>
                        <span className="text-[10px] font-bold text-[#F26A12] bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
                          Hemat {formatIdr(pkg.originalPrice - pkg.price)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Speaking Partner Highlight Card */}
                  <div className={`rounded-2xl p-4 mb-6 border ${pkg.partnerBg}`}>
                    <div className="flex items-center gap-2 mb-1.5 font-bold text-xs">
                      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white shadow-2xs">
                        <LandingIcon name={pkg.partnerIcon as any} size={13} color="currentColor" />
                      </span>
                      <span>Partner Bicara:</span>
                    </div>
                    <div className="font-extrabold text-sm mb-1 text-[#0B2559]">
                      {pkg.partnerBadge}
                    </div>
                    <p className="text-xs text-zinc-600 leading-relaxed font-normal">
                      {pkg.partnerDesc}
                    </p>
                  </div>

                  {/* Features List */}
                  <div className="space-y-3 mb-6 flex-1">
                    <p className="text-xs font-bold text-[#0B2559] uppercase tracking-wider">
                      Fasilitas yang Didapat:
                    </p>
                    {pkg.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-zinc-700">
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mt-0.5">
                          <svg className="w-2.5 h-2.5 stroke-current stroke-[3]" viewBox="0 0 24 24" fill="none">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                        <span className="leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>

                  {/* CTA Buttons */}
                  <div className="space-y-2 mt-auto">
                    {isEnrolled ? (
                      <Link
                        href={`/dashboard/classroom?c=${pkg.courseId}`}
                        className="w-full py-3.5 px-4 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs text-center border border-emerald-200 shadow-2xs hover:bg-emerald-100 transition flex items-center justify-center gap-2"
                      >
                        <span>Sudah Terdaftar · Buka Kelas</span>
                        <LandingIcon name="ArrowRight" size={14} color="currentColor" />
                      </Link>
                    ) : (
                      <Link
                        href={`/courses/${pkg.slug}`}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-center text-xs font-bold shadow-xs transition active:scale-98 ${
                          isFeatured
                            ? "bg-[#C2530A] text-white hover:bg-[#a84507]"
                            : "bg-[#0B2559] text-white hover:bg-[#133882]"
                        }`}
                      >
                        <span>Pilih Program {pkg.code}</span>
                        <LandingIcon name="ArrowRight" size={14} color="#fff" />
                      </Link>
                    )}

                    {/* Secondary button to filter classes below */}
                    <button
                      type="button"
                      onClick={() => handleFilterTier(pkg.tierKey)}
                      className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E6DED4] px-4 py-2.5 text-xs font-semibold text-[#3D4760] transition hover:border-[#0B2559]/40 hover:bg-[#FBF6F1] hover:text-[#0B2559]"
                    >
                      <span>Lihat {classCountInTier} Kelas di {pkg.code}</span>
                      <LandingIcon name="ChevronDown" size={14} color="currentColor" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ---------------------------------------------------- */}
        {/* Course Catalog Filter Section */}
        {/* ---------------------------------------------------- */}
        <div id="katalog-kelas" className="pt-10 border-t border-[#E6DED4] scroll-mt-24">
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
              {filteredCourses.map((c) => {
                const isEnrolled = enrolledCourseIds.includes(c.id);
                const isBawah = c.tier === "tier_bawah";
                const isMenengah = c.tier === "tier_menengah";
                const isTinggi = c.tier === "tier_tinggi";

                return (
                  <article
                    key={c.id}
                    className="group flex flex-col bg-white rounded-3xl border border-[#E6DED4] overflow-hidden shadow-2xs hover:shadow-lg hover:border-zinc-300 transition-all duration-300"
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
                            name={isBawah ? "Bot" : isTinggi ? "MapPin" : "Video"}
                            size={12}
                            color="currentColor"
                          />
                          <span>
                            {isBawah
                              ? "🤖 8 Kali Pertemuan AI"
                              : isTinggi
                              ? "📍 Offline 12 Pertemuan (6 Mgg)"
                              : "💻 Live Zoom Cohort"}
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
                          <div className="text-[10px] uppercase font-bold text-zinc-400">Investasi</div>
                          <div className="font-extrabold text-lg text-[#0B2559]">
                            {c.isFree ? "Gratis" : formatIdr(c.price)}
                          </div>
                        </div>

                        <Link
                          href={isEnrolled ? `/dashboard/classroom?c=${c.id}` : `/courses/${c.slug}`}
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
