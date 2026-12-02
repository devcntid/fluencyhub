import type { ProgramGoalSlug } from "@/lib/ready-check/types";
import type { PublishedCourseCard } from "@/types/db";

export interface ProgramTrackOption {
  id: string;
  label: string;
  shortDesc: string;
  preferredSlugs: string[];
  preferredCategoryIds: number[];
  keywords: string[];
  supportVideos: string[];
}

export interface ProgramGoalSpec {
  slug: ProgramGoalSlug;
  eyebrow: string;
  title: string;
  cardDescription: string;
  startFrom: string;
  featured?: boolean;
  cohortEyebrow: string;
  targetLevelLabel: string;
  heroDescription: string;
  stats: {
    duration: string;
    format: string;
    liveRoleplay: string;
    quota: string;
  };
  defaultTrackId: string;
  tracks: ProgramTrackOption[];
  outcomesTitle: string;
  outcomes: string[];
  dimensions: Array<{ label: string; pct: number; accent?: boolean }>;
  syllabusTitle: string;
  syllabus: Array<{
    week: string;
    focus: string;
    liveRoleplay: string;
    measure: string;
    highlight?: boolean;
  }>;
  coachBioFallback: string;
  cohortChecklist: string[];
  pricingNote: string;
}

export const PROGRAM_GOALS: ProgramGoalSpec[] = [
  {
    slug: "ready-to-speak",
    eyebrow: "ER 1 · Speak",
    title: "ER 1 – Daily English Conversation",
    cardDescription: "Komunikasi sehari-hari, speaking, listening, vocabulary, dan pronunciation natural.",
    startFrom: "Target: Pelajar, Mahasiswa, Karyawan, Umum",
    featured: false,
    cohortEyebrow: "ER 1 · Mandiri + AI & Latihan Harian",
    targetLevelLabel: "ER 1 · Fluent Daily Speaker",
    heroDescription:
      "Membantu peserta berkomunikasi dalam bahasa Inggris secara lancar, percaya diri, dan natural dalam kehidupan sehari-hari (Speak English confidently in everyday situations).",
    stats: {
      duration: "12 minggu (24 sesi)",
      format: "70% Praktik · 30% Teori",
      liveRoleplay: "AI 24/7 + Komunitas",
      quota: "Akses fleksibel",
    },
    defaultTrackId: "daily-habit",
    tracks: [
      {
        id: "daily-habit",
        label: "Daily Habit & AI Partner",
        shortDesc: "Biasakan otak merespons cepat dalam bahasa Inggris untuk percakapan harian.",
        preferredSlugs: ["ready-daily", "ready-coach-1on1", "essential-skills-development"],
        preferredCategoryIds: [2, 3],
        keywords: ["daily", "ai speaking", "essential", "grow"],
        supportVideos: [
          "Berhenti Menerjemahkan Kata per Kata",
          "Small Talk Sebelum Meeting Dimulai",
          "Menyampaikan Update Harian dalam 60 Detik",
          "Pelafalan Jelas Tanpa Menghilangkan Aksen Alami",
        ],
      },
      {
        id: "zero-to-confident",
        label: "Public Speaking Basics",
        shortDesc: "Mengatasi demam panggung dan berbicara lebih runtut di depan tim.",
        preferredSlugs: ["public-speaking-english-zero-confident", "ready-daily"],
        preferredCategoryIds: [3],
        keywords: ["public speaking", "confident", "grow your knowledge"],
        supportVideos: [
          "Teknik Mengatur Napas & Intonasi Saat Gugup",
          "Kerangka 3 Poin Untuk Jawaban Spontan",
          "Mengganti Filler 'Uh / Eee' Menjadi Jeda Elegan",
          "Mempresentasikan Ide Sederhana ke Rekan Kerja",
        ],
      },
    ],
    outcomesTitle: "Learning Outcomes (Capaian Pembelajaran)",
    outcomes: [
      "Mampu memperkenalkan diri sendiri dan orang lain secara lancar dan natural",
      "Mampu berkomunikasi dengan percaya diri dalam berbagai situasi kehidupan sehari-hari",
      "Meningkatkan kelancaran berbicara (fluency) dan pemahaman menyimak (listening)",
      "Menggunakan kosakata dan ungkapan harian (useful daily expressions) sesuai konteks",
      "Mengembangkan pelafalan (pronunciation), intonasi, dan kepercayaan diri tanpa ragu",
    ],
    dimensions: [
      { label: "Kelancaran & keberanian", pct: 92, accent: true },
      { label: "Pelafalan & kejelasan", pct: 78 },
      { label: "Pemahaman mendengar", pct: 65 },
      { label: "Ketepatan bahasa", pct: 55 },
      { label: "Komunikasi lintas budaya", pct: 45 },
    ],
    syllabusTitle: "Silabus 24 Pertemuan – Modul 01 Daily English Conversation",
    syllabus: [
      { week: "P01", focus: "Introduction & Getting to Know Each Other", liveRoleplay: "Introducing yourself and others", measure: "Baseline Assessment", highlight: true },
      { week: "P02", focus: "Daily Activities & Routines", liveRoleplay: "Talking about daily routines", measure: "Daily Habit Score" },
      { week: "P03", focus: "Family, Friends & Relationships", liveRoleplay: "Describing people and relationships", measure: "Pronunciation Drill" },
      { week: "P04", focus: "Hobbies & Interests", liveRoleplay: "Talking about hobbies and preferences", measure: "Fluency Pulse" },
      { week: "P05", focus: "Describing People & Things", liveRoleplay: "Describing appearance and objects", measure: "Vocabulary in Context" },
      { week: "P06", focus: "Time, Dates & Daily Schedules", liveRoleplay: "Making appointments and discussing schedules", measure: "Speaking Confidence" },
      { week: "P07", focus: "Asking & Giving Directions", liveRoleplay: "Giving and following directions", measure: "Real-life Drill" },
      { week: "P08", focus: "Shopping & Bargaining", liveRoleplay: "Shopping conversations and bargaining", measure: "Roleplay Simulation" },
      { week: "P09", focus: "Food, Drinks & Restaurants", liveRoleplay: "Ordering food and making requests", measure: "Conversational Flow" },
      { week: "P10", focus: "At the Market & Supermarket", liveRoleplay: "Asking prices and buying products", measure: "Useful Expressions" },
      { week: "P11", focus: "Transportation & Traveling", liveRoleplay: "Asking about transportation and travel", measure: "Situational Fluency" },
      { week: "P12", focus: "Hotel & Accommodation", liveRoleplay: "Booking a room and checking in", measure: "Mid-term Checkpoint", highlight: true },
      { week: "P13", focus: "Making Invitations & Arrangements", liveRoleplay: "Inviting, accepting, and refusing politely", measure: "Polite Interaction" },
      { week: "P14", focus: "Expressing Opinions", liveRoleplay: "Giving and supporting opinions", measure: "Opinion Delivery" },
      { week: "P15", focus: "Agreeing & Disagreeing", liveRoleplay: "Expressing agreement and disagreement", measure: "Discussion Skill" },
      { week: "P16", focus: "Feelings, Emotions & Experiences", liveRoleplay: "Expressing feelings and personal experiences", measure: "Expressive Speaking" },
      { week: "P17", focus: "Talking about Past Events", liveRoleplay: "Sharing past experiences and stories", measure: "Storytelling Flow" },
      { week: "P18", focus: "Future Plans & Predictions", liveRoleplay: "Talking about plans and expectations", measure: "Future Expressions" },
      { week: "P19", focus: "Telephone Conversations", liveRoleplay: "Making and receiving phone calls", measure: "Clarity & Tone" },
      { week: "P20", focus: "Giving Suggestions & Advice", liveRoleplay: "Giving recommendations and advice", measure: "Problem Solving" },
      { week: "P21", focus: "Problems & Complaints", liveRoleplay: "Explaining problems and making complaints", measure: "Handling Scenarios" },
      { week: "P22", focus: "Socializing & Small Talk", liveRoleplay: "Building conversations naturally", measure: "Small Talk Mastery" },
      { week: "P23", focus: "Storytelling & Presentation", liveRoleplay: "Telling stories and speaking in front of others", measure: "Presentation Delivery" },
      { week: "P24", focus: "Final Speaking Project", liveRoleplay: "Conversation simulation and speaking assessment", measure: "Exit Test + Sertifikat Resmi", highlight: true },
    ],
    coachBioFallback: "Spesialis pembiasaan refleks bicara & pengurangan kecemasan berbicara untuk penutur Indonesia.",
    cohortChecklist: [
      "8 kali latihan bersama AI Speaking Partner dengan evaluasi instan",
      "Akses penuh modul video self-paced",
      "Daily speaking challenge & pelacakan Ready Points",
      "Grup komunitas WhatsApp harian",
    ],
    pricingNote: "Aktif seketika via QRIS, transfer bank, atau e-wallet.",
  },
  {
    slug: "ready-for-work",
    eyebrow: "ER 2 · Connect",
    title: "ER 2 – English for Work",
    cardDescription:
      "Komunikasi profesional: wawancara kerja, rapat bisnis, email, negosiasi, dan presentasi.",
    startFrom: "Target: Staf Kantor, Supervisor, Manajer, Jobseeker",
    featured: true,
    cohortEyebrow: "ER 2 · Cohort Aktif",
    targetLevelLabel: "ER 2 · Workplace-Ready Communicator",
    heroDescription:
      "Mempersiapkan peserta menggunakan bahasa Inggris secara profesional di lingkungan kerja, baik di perusahaan nasional maupun internasional (Communicate professionally in the workplace).",
    stats: {
      duration: "12 minggu (24 sesi)",
      format: "70% Praktik · 30% Teori",
      liveRoleplay: "2x / minggu (Live Zoom)",
      quota: "Maks. 12 peserta",
    },
    defaultTrackId: "interview-prep",
    tracks: [
      {
        id: "interview-prep",
        label: "Interview Prep",
        shortDesc: "Wawancara HRD, user teknis, STAR stories, dan negosiasi tawaran kerja.",
        preferredSlugs: ["cohort-ready-for-work", "ready-coach-1on1", "english-interview-prep-tech"],
        preferredCategoryIds: [5, 2],
        keywords: ["interview", "cohort", "ready for work"],
        supportVideos: [
          "HRD Interview Preparation",
          "User / Hiring Manager Rounds",
          "Behavioral STAR Stories",
          "Offer & Follow-up",
        ],
      },
      {
        id: "business-english",
        label: "Business English",
        shortDesc: "Rapat lintas negara, negosiasi, menyampaikan keberatan dengan sopan, & email bisnis.",
        preferredSlugs: ["business-english-masterclass", "cohort-ready-for-work", "professional-learning-development"],
        preferredCategoryIds: [2, 3],
        keywords: ["business", "negotiation", "meeting", "cohort"],
        supportVideos: [
          "Memimpin & Membuka Rapat Regional",
          "Menyatakan Ketidaksetujuan Secara Diplomatis",
          "Negosiasi Kontrak & Ekspektasi Klien",
          "Email Follow-Up & Ringkasan Keputusan",
        ],
      },
      {
        id: "english-for-stem",
        label: "English for STEM",
        shortDesc: "Menjelaskan arsitektur, data, trade-off teknis, dan riset kepada audiens global.",
        preferredSlugs: ["applied-english-stem-professionals", "cohort-ready-for-work"],
        preferredCategoryIds: [1, 4],
        keywords: ["stem", "technical", "applied", "tech"],
        supportVideos: [
          "Menjelaskan Arsitektur & Trade-off Teknis",
          "Presentasi Data & Metrik ke Non-Teknis",
          "Incident Postmortem & Root-Cause Sync",
          "Code & Design Review Bahasa Inggris",
        ],
      },
    ],
    outcomesTitle: "Learning Outcomes (Capaian Pembelajaran)",
    outcomes: [
      "Berkomunikasi secara profesional di lingkungan kerja nasional maupun internasional",
      "Berpartisipasi aktif dalam rapat kerja, diskusi tim, dan pengambilan keputusan",
      "Menulis email bisnis, memo, dan korespondensi profesional yang jelas dan tepat",
      "Menangani komunikasi melalui telepon, online meeting, dan presentasi kerja",
      "Menyampaikan presentasi bisnis, negosiasi kerja, dan wawancara profesional",
    ],
    dimensions: [
      { label: "Kelancaran & keberanian", pct: 95, accent: true },
      { label: "Komunikasi lintas budaya", pct: 75 },
      { label: "Ketepatan bahasa", pct: 60 },
      { label: "Pelafalan & kejelasan", pct: 50 },
      { label: "Pemahaman mendengar", pct: 40 },
    ],
    syllabusTitle: "Silabus 24 Pertemuan – Modul 02 English for Work (General Business English)",
    syllabus: [
      { week: "P01", focus: "Professional Self-Introduction", liveRoleplay: "Introducing yourself and your job", measure: "Baseline Assessment", highlight: true },
      { week: "P02", focus: "Workplace Vocabulary & Expressions", liveRoleplay: "Describing departments, positions, and responsibilities", measure: "Vocabulary Score" },
      { week: "P03", focus: "Daily Workplace Communication", liveRoleplay: "Communicating with colleagues and supervisors", measure: "Office Drill" },
      { week: "P04", focus: "Giving Instructions & Explaining Procedures", liveRoleplay: "Explaining work processes", measure: "Instruction Clarity" },
      { week: "P05", focus: "Asking Questions & Clarification", liveRoleplay: "Asking for information professionally", measure: "Professional Inquiries" },
      { week: "P06", focus: "Telephone & Mobile Communication", liveRoleplay: "Handling professional phone calls", measure: "Business Call Handling" },
      { week: "P07", focus: "Professional Email Writing", liveRoleplay: "Writing and responding to business emails", measure: "Email Correspondence" },
      { week: "P08", focus: "Scheduling & Making Appointments", liveRoleplay: "Arranging meetings and schedules", measure: "Schedule Coordination" },
      { week: "P09", focus: "Welcoming Visitors & Business Guests", liveRoleplay: "Greeting and assisting business visitors", measure: "Guest Etiquette" },
      { week: "P10", focus: "Meeting Preparation & Participation", liveRoleplay: "Preparing and participating in meetings", measure: "Meeting Readiness" },
      { week: "P11", focus: "Expressing Opinions in Meetings", liveRoleplay: "Giving suggestions and recommendations", measure: "Meeting Contributions" },
      { week: "P12", focus: "Meeting Discussions & Decision Making", liveRoleplay: "Discussing issues and reaching agreements", measure: "Mid-term Evaluation", highlight: true },
      { week: "P13", focus: "Presentation Skills I – Preparation", liveRoleplay: "Organizing presentations", measure: "Structure & Deck Framing" },
      { week: "P14", focus: "Presentation Skills II – Delivery", liveRoleplay: "Delivering professional presentations", measure: "Delivery & Voice Presence" },
      { week: "P15", focus: "Reporting & Explaining Work Progress", liveRoleplay: "Giving updates and progress reports", measure: "Status Reporting" },
      { week: "P16", focus: "Business Correspondence & Documentation", liveRoleplay: "Writing memos, reports, and business letters", measure: "Formal Documentation" },
      { week: "P17", focus: "Customer Service & Client Communication", liveRoleplay: "Handling customer inquiries", measure: "Client Engagement" },
      { week: "P18", focus: "Handling Complaints & Difficult Situations", liveRoleplay: "Responding to customer complaints", measure: "De-escalation & Tact" },
      { week: "P19", focus: "Negotiation Skills I – Basic Negotiation", liveRoleplay: "Negotiating prices, terms, and conditions", measure: "Negotiation Fundamentals" },
      { week: "P20", focus: "Negotiation Skills II – Business Agreements", liveRoleplay: "Reaching agreements and closing negotiations", measure: "Deal Closing" },
      { week: "P21", focus: "Problem Solving & Decision Making", liveRoleplay: "Discussing workplace challenges", measure: "Solution Pitching" },
      { week: "P22", focus: "Job Interviews & Career Communication", liveRoleplay: "Participating in professional interviews", measure: "Behavioral STAR Interview" },
      { week: "P23", focus: "Business Case Study & Simulation", liveRoleplay: "Solving business problems in English", measure: "Executive Case Solving" },
      { week: "P24", focus: "Final Business Communication Project", liveRoleplay: "Integrated business simulation", measure: "Exit Test + Sertifikat Resmi", highlight: true },
    ],
    coachBioFallback: "Coach berpengalaman membimbing profesional teknologi & korporasi menghadapi rapat dan wawancara internasional.",
    cohortChecklist: [
      "Tes Baseline dan Exit + Ready Certificate",
      "Ready Pulse mingguan",
      "Grup WhatsApp cohort + English Coffee",
      "Akses perpustakaan video + AI Partner (8 kali pertemuan)",
    ],
    pricingNote: "Bayar dengan QRIS, transfer bank, atau e-wallet. Tersedia opsi Cohort & 1-on-1.",
  },
  {
    slug: "ready-for-the-world",
    eyebrow: "ER 3 · Contribute",
    title: "ER 3 – English for Specific Purposes (ESP)",
    cardDescription:
      "Bahasa Inggris kontekstual sesuai industri, profesi, dan kebutuhan okupasi spesifik eksekutif.",
    startFrom: "Target: Executive, Specialist & Leadership",
    featured: false,
    cohortEyebrow: "ER 3 · Executive & Industry Specific",
    targetLevelLabel: "ER 3 · Job-Specific Communicator",
    heroDescription:
      "Pendampingan eksekutif & profesional spesifik industri untuk menguasai diplomasi bisnis, presentasi teknis, serta negosiasi tingkat tinggi (Master English for your professional field).",
    stats: {
      duration: "12 minggu (24 sesi)",
      format: "70% Praktik · 30% Teori",
      liveRoleplay: "Privat 1-on-1 (Offline/Zoom)",
      quota: "Eksklusif privat",
    },
    defaultTrackId: "executive-1on1",
    tracks: [
      {
        id: "executive-1on1",
        label: "Executive 1-on-1 Coaching",
        shortDesc: "Mentoring privat tatap muka (offline di kafe/coworking) atau Zoom sesuai jadwal sibukmu.",
        preferredSlugs: ["ready-path-executive", "ready-coach-1on1", "ready-holiday-camp", "Leadership & Self-Development"],
        preferredCategoryIds: [2, 3],
        keywords: ["executive", "offline", "leadership", "1-on-1"],
        supportVideos: [
          "Executive Presence dalam Rapat Direksi",
          "Mengelola Konflik & Feedback Lintas Budaya",
          "Storytelling Strategis untuk Stakeholder Global",
          "Review Slide Deck & Naskah Pidato Bisnis",
        ],
      },
      {
        id: "global-negotiation",
        label: "Global Pitch & Negotiation",
        shortDesc: "Presentasi investor/klien internasional dan memimpin diskusi antar negara.",
        preferredSlugs: ["cohort-ready-for-the-world", "business-english-masterclass", "ready-holiday-camp", "ready-path-executive"],
        preferredCategoryIds: [2, 5],
        keywords: ["negotiation", "business", "leadership", "interview"],
        supportVideos: [
          "High-Stakes Q&A Handling",
          "Cross-Cultural Framing: APAC, US & Europe",
          "Value Proposition & ROI Pitching",
          "Closing Agreement dengan Percaya Diri",
        ],
      },
    ],
    outcomesTitle: "Learning Outcomes (Capaian Pembelajaran)",
    outcomes: [
      "Menguasai kosakata teknis dan bahasa Inggris sesuai bidang industri spesifik",
      "Mampu menjelaskan produk, layanan, proses teknis, dan prosedur kerja secara terstruktur",
      "Menangani komunikasi tingkat tinggi dengan klien, stakeholder, dan mitra internasional",
      "Menyampaikan presentasi profesional, memimpin diskusi industri, dan negosiasi kontrak",
      "Menyelesaikan studi kasus nyata (case studies) dan simulasi komunikasi okupasi",
    ],
    dimensions: [
      { label: "Komunikasi lintas budaya", pct: 95, accent: true },
      { label: "Kelancaran & executive framing", pct: 90 },
      { label: "Ketepatan bahasa strategis", pct: 80 },
      { label: "Pelafalan & kejelasan vokal", pct: 70 },
      { label: "Pemahaman mendengar nuansa", pct: 75 },
    ],
    syllabusTitle: "Silabus 24 Pertemuan – Modul 03 English for Specific Purposes (ESP)",
    syllabus: [
      { week: "P01", focus: "Introduction to Professional English", liveRoleplay: "Introducing professional roles", measure: "Baseline Assessment", highlight: true },
      { week: "P02", focus: "Industry-Specific Vocabulary I", liveRoleplay: "Learning essential technical terms", measure: "Technical Vocabulary" },
      { week: "P03", focus: "Industry-Specific Vocabulary II", liveRoleplay: "Using technical vocabulary in sentences", measure: "Terminology Accuracy" },
      { week: "P04", focus: "Professional Expressions & Terminology", liveRoleplay: "Practicing workplace expressions", measure: "Domain Expressions" },
      { week: "P05", focus: "Describing Job Responsibilities", liveRoleplay: "Explaining duties and responsibilities", measure: "Role Definition" },
      { week: "P06", focus: "Workplace Instructions & Procedures", liveRoleplay: "Giving and following instructions", measure: "Process Communication" },
      { week: "P07", focus: "Professional Communication with Colleagues", liveRoleplay: "Workplace conversations", measure: "Team Synchronization" },
      { week: "P08", focus: "Communicating with Clients & Customers", liveRoleplay: "Handling client interactions", measure: "Stakeholder Communication" },
      { week: "P09", focus: "Telephone & Online Communication", liveRoleplay: "Professional calls and online discussions", measure: "Virtual Executive Sync" },
      { week: "P10", focus: "Professional Email & Correspondence", liveRoleplay: "Writing industry-related emails", measure: "Specialized Correspondence" },
      { week: "P11", focus: "Explaining Products, Services & Processes", liveRoleplay: "Explaining products and procedures", measure: "Product/Process Demo" },
      { week: "P12", focus: "Handling Requests & Inquiries", liveRoleplay: "Responding to professional inquiries", measure: "Mid-term Evaluation", highlight: true },
      { week: "P13", focus: "Problem Solving in the Workplace", liveRoleplay: "Explaining and solving work problems", measure: "Technical Troubleshooting" },
      { week: "P14", focus: "Handling Complaints & Difficult Situations", liveRoleplay: "Managing professional complaints", measure: "Crisis Management" },
      { week: "P15", focus: "Reporting & Documentation", liveRoleplay: "Preparing workplace reports", measure: "Executive Reporting" },
      { week: "P16", focus: "Explaining Technical Information", liveRoleplay: "Presenting technical information", measure: "Technical to Business Translation" },
      { week: "P17", focus: "Meetings & Professional Discussions", liveRoleplay: "Participating in industry meetings", measure: "Industry Panel Discussion" },
      { week: "P18", focus: "Presentation Skills in Specific Fields", liveRoleplay: "Delivering professional presentations", measure: "Industry Keynote/Pitch" },
      { week: "P19", focus: "Negotiation & Professional Agreements", liveRoleplay: "Negotiating industry-related matters", measure: "Contract & Term Negotiation" },
      { week: "P20", focus: "Workplace Safety & Emergency Communication", liveRoleplay: "Giving safety instructions and warnings", measure: "Safety Protocols" },
      { week: "P21", focus: "Case Study I – Professional Situations", liveRoleplay: "Analyzing industry-related cases", measure: "Case Analysis" },
      { week: "P22", focus: "Case Study II – Problem Solving", liveRoleplay: "Solving professional challenges", measure: "Strategic Solution" },
      { week: "P23", focus: "Integrated Professional Simulation", liveRoleplay: "Full workplace communication simulation", measure: "Capstone Simulation" },
      { week: "P24", focus: "Final Assessment & Professional Performance", liveRoleplay: "Individual or group practical assessment", measure: "Executive Defense + Sertifikat", highlight: true },
    ],
    coachBioFallback: "Mentor senior dengan jam terbang tinggi mendampingi manajer, founder, dan pemimpin lintas negara.",
    cohortChecklist: [
      "Sesi privat 1-on-1 (Offline Tatap Muka / Online Zoom) bersama Coach",
      "Bebas atur lokasi temu (Coworking, Kafe, atau Kantor)",
      "Review slide deck, proposal, & naskah presentasi nyata",
      "Akses penuh perpustakaan video + Cohort + AI Partner 24/7",
    ],
    pricingNote: "Termasuk akses AI Partner, Cohort, & bimbingan privat prioritas.",
  },
];

export function getProgramGoal(slug?: string | null): ProgramGoalSpec | null {
  if (!slug) return null;
  if (slug === "ready-to-go") {
    return PROGRAM_GOALS.find((g) => g.slug === "ready-for-the-world") ?? null;
  }
  return PROGRAM_GOALS.find((g) => g.slug === slug) ?? null;
}

const QA_TITLE_OR_SLUG_PATTERN =
  /^(test|coba|qa\b|tess+|dsada|ui\/ux|daffa)/i;

export function isPublicCatalogCourse(course: PublishedCourseCard): boolean {
  if (QA_TITLE_OR_SLUG_PATTERN.test(course.title.trim())) return false;
  if (course.slug.includes("-deleted-") || course.slug.startsWith("qa-")) return false;
  if (Number(course.price) <= 0 && !course.isFree) return false;
  return true;
}

export function scoreCourseMatch(
  course: PublishedCourseCard,
  goal: ProgramGoalSpec,
  track?: ProgramTrackOption
): number {
  let score = 0;
  const hay = `${course.title} ${course.slug} ${course.shortDescription ?? ""}`.toLowerCase();

  if (track) {
    const slugIdx = track.preferredSlugs.indexOf(course.slug);
    if (slugIdx !== -1) score += 100 - slugIdx * 10;
    if (course.categoryId && track.preferredCategoryIds.includes(course.categoryId)) {
      score += 35;
    }
    for (const kw of track.keywords) {
      if (hay.includes(kw.toLowerCase())) score += 15;
    }
  }

  for (const t of goal.tracks) {
    if (t.preferredSlugs.includes(course.slug)) score += 30;
    if (course.categoryId && t.preferredCategoryIds.includes(course.categoryId)) score += 12;
  }

  // Goal-specific tier alignment
  if (goal.slug === "ready-to-speak" && course.tier === "tier_bawah") score += 25;
  if (goal.slug === "ready-for-work" && course.tier === "tier_menengah") score += 25;
  if (goal.slug === "ready-for-the-world" && course.tier === "tier_tinggi") score += 30;

  return score;
}

export function getCoursesForProgramGoal(
  allCourses: PublishedCourseCard[],
  goalSlug: ProgramGoalSlug,
  trackId?: string
): PublishedCourseCard[] {
  const goal = getProgramGoal(goalSlug);
  const clean = allCourses.filter(isPublicCatalogCourse);
  if (!goal) return clean;

  const track = goal.tracks.find((t) => t.id === trackId) ?? goal.tracks[0];
  const preferredSlugsAcrossGoal = new Set(goal.tracks.flatMap((t) => t.preferredSlugs));

  // First match courses relevant to this goal
  const scored = clean
    .map((course) => ({
      course,
      score: scoreCourseMatch(course, goal, track),
      inGoal:
        preferredSlugsAcrossGoal.has(course.slug) ||
        scoreCourseMatch(course, goal, track) >= 25,
    }))
    .filter((x) => x.inGoal)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    return scored.map((s) => s.course);
  }

  return clean;
}

