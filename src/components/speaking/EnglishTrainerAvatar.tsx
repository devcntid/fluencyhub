"use client";

import React, { useState, useEffect } from "react";
import { LandingIcon } from "@/components/landing/LandingIcon";

export type TrainerState = "idle" | "listening" | "thinking" | "speaking";
export type TrainerPersona = "rudy" | "sarah";

interface EnglishTrainerAvatarProps {
  state: TrainerState;
  currentSpeechText?: string;
  scenarioTitle?: string;
  moduleLabel?: string;
  starterHint?: string;
  activePersona?: TrainerPersona;
  voiceRate?: number;
  onToggleVoiceRate?: () => void;
  onPersonaChange?: (persona: TrainerPersona) => void;
  onReplaySpeech?: () => void;
}

export function EnglishTrainerAvatar({
  state,
  currentSpeechText = "",
  moduleLabel,
  starterHint,
  activePersona = "rudy",
  voiceRate = 0.95,
  onToggleVoiceRate,
  onPersonaChange,
  onReplaySpeech,
}: EnglishTrainerAvatarProps) {
  const [localPersona, setLocalPersona] = useState<TrainerPersona>(activePersona);
  const selectedPersona = onPersonaChange ? activePersona : localPersona;

  const [typedState, setTypedState] = useState<{ source: string; count: number }>({
    source: currentSpeechText,
    count: currentSpeechText.length,
  });
  const [hintState, setHintState] = useState<{ forText: string; open: boolean }>({
    forText: "",
    open: false,
  });

  const showHint = hintState.open && hintState.forText === currentSpeechText;
  const displayedText =
    typedState.source === currentSpeechText
      ? currentSpeechText.slice(0, typedState.count)
      : "";
  const isTyping = Boolean(currentSpeechText) && displayedText.length < currentSpeechText.length;

  // Smooth, readable typewriter reveal (only updates state asynchronously inside interval callback)
  useEffect(() => {
    if (!currentSpeechText) return;

    let charIndex = 0;
    const fullText = currentSpeechText;
    const speed = Math.max(12, Math.min(24, Math.floor(1400 / fullText.length)));

    const interval = setInterval(() => {
      charIndex++;
      setTypedState({ source: fullText, count: charIndex });
      if (charIndex >= fullText.length) {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [currentSpeechText]);

  const handleSwitchPersona = (persona: TrainerPersona) => {
    setLocalPersona(persona);
    onPersonaChange?.(persona);
  };

  const trainerInfo = {
    name: "Coach Jacko",
    title: "Master Trainer & Lead Speaking Partner · English Ready",
  };

  const statusMeta =
    state === "speaking"
      ? {
          label: `${trainerInfo.name} sedang berbicara`,
          dot: "bg-[#F26A12]",
          pill: "bg-[#F26A12]/20 text-[#FFD0AE] border-[#F26A12]/40",
        }
      : state === "listening"
      ? {
          label: "Menyimak suaramu...",
          dot: "bg-emerald-400",
          pill: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
        }
      : state === "thinking"
      ? {
          label: "Menyusun respons...",
          dot: "bg-blue-400",
          pill: "bg-blue-500/20 text-blue-100 border-blue-400/40",
        }
      : {
          label: "Siap melatih · Giliranmu bicara",
          dot: "bg-emerald-400",
          pill: "bg-white/10 text-white/90 border-white/15",
        };

  return (
    <div className="relative flex w-full flex-1 flex-col justify-between overflow-hidden bg-[#0B2559] select-none">
      {/* Subtle Architectural Studio Lighting (calm, no flashing blobs) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 18%, rgba(0,115,245,0.24) 0%, rgba(11,37,89,0.92) 60%, #07193D 100%)",
        }}
      />

      {/* Compact Studio Coach Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-black/20 px-4 py-2.5 backdrop-blur-md sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`h-2.5 w-2.5 shrink-0 rounded-full transition-colors ${statusMeta.dot}`} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-xs font-extrabold tracking-tight text-white sm:text-sm">
                {trainerInfo.name}
              </span>
              {moduleLabel && (
                <span className="hidden max-w-[200px] truncate rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-blue-100/90 md:inline-block">
                  {moduleLabel}
                </span>
              )}
            </div>
            <p className="m-0 truncate text-[10px] font-medium text-blue-200/75 sm:text-[11px]">
              {trainerInfo.title}
            </p>
          </div>
        </div>

        {/* Right Controls: Voice Speed */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleVoiceRate && (
            <button
              type="button"
              onClick={onToggleVoiceRate}
              title="Ubah kecepatan bicara Coach"
              className="cursor-pointer rounded-lg border border-white/15 bg-white/8 px-2.5 py-1 text-[10.5px] font-bold text-blue-100 transition hover:bg-white/15"
            >
              {voiceRate < 0.9 ? "Speed: 0.8x" : "Speed: 1.0x"}
            </button>
          )}
        </div>
      </div>

      {/* Center Stage: Sleek Portrait + Calm Acoustic Wave */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-5 pt-6 sm:px-6 sm:pb-6 sm:pt-8">
        <div className="relative flex items-center justify-center">
          {/* Calm Acoustic Breathing Ring (only active while speaking/listening) */}
          {(state === "speaking" || state === "listening") && (
            <div
              className={`gentle-ring pointer-events-none absolute -inset-3 rounded-full border ${
                state === "speaking" ? "border-[#F26A12]/45" : "border-emerald-400/45"
              }`}
            />
          )}

          {/* Avatar Portrait Ring - Opsi A: 3D Pixar Animated Studio Circle */}
          <div
            className={`relative h-28 w-28 rounded-full p-1 transition-all duration-500 sm:h-36 sm:w-36 ${
              state === "speaking"
                ? "ring-2 ring-[#F26A12] shadow-[0_0_32px_rgba(242,106,18,0.45)]"
                : state === "listening"
                ? "ring-2 ring-emerald-400 shadow-[0_0_26px_rgba(52,211,153,0.3)]"
                : state === "thinking"
                ? "ring-2 ring-[#0073F5] shadow-[0_0_22px_rgba(0,115,245,0.3)]"
                : "ring-1 ring-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
            }`}
          >
            <div className="relative h-full w-full overflow-hidden rounded-full bg-slate-900 shadow-inner">
              {/* Real CapCut AI Lip-Sync Motion: Coach Jacko Speaks Naturally */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/trainer/coach_jacko_capcut_speaking.webp"
                alt="Coach Jacko Speaking"
                className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
                  state === "speaking" ? "opacity-100 scale-105" : "opacity-0 pointer-events-none"
                }`}
              />

              {/* Natural Idle Frame when Listening / Idle */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/trainer/coach_jacko_capcut_idle.jpg"
                alt="Coach Jacko Idle"
                className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
                  state !== "speaking" ? "opacity-100 scale-100" : "opacity-0 pointer-events-none"
                }`}
              />

              {/* Persona Verified Coach Badge */}
              <div className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0073F5] border border-white text-[9px] font-black text-white shadow z-10">
                ✓
              </div>
            </div>
          </div>
        </div>

        {/* Status Pill + Calm Acoustic Bars */}
        <div className="mt-3.5 flex items-center gap-2.5">
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-bold backdrop-blur-md transition-colors ${statusMeta.pill}`}
          >
            {state === "thinking" ? (
              <span className="flex items-center gap-0.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-300" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-300 [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-300 [animation-delay:300ms]" />
              </span>
            ) : (
              <span className={`h-2 w-2 rounded-full ${statusMeta.dot}`} />
            )}
            <span>{statusMeta.label}</span>
          </div>

          {(state === "speaking" || state === "listening") && (
            <div className="flex h-5 items-center gap-[3px]" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((bar) => (
                <span
                  key={bar}
                  className={`calm-wave-bar w-[3px] rounded-full ${
                    state === "speaking" ? "bg-[#F26A12]" : "bg-emerald-400"
                  }`}
                  style={{ animationDelay: `${bar * 110}ms` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Crisp Glass Subtitle Prompt Card */}
      {currentSpeechText && (
        <div className="relative z-20 px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 text-white backdrop-blur-md sm:p-4">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-[#FFB07A]">
                {trainerInfo.name} · Pertanyaan
              </span>

              <div className="flex items-center gap-2">
                {starterHint && (
                  <button
                    type="button"
                    onClick={() =>
                      setHintState({ forText: currentSpeechText, open: !showHint })
                    }
                    className={`cursor-pointer rounded-lg px-2 py-0.5 text-[11px] font-bold transition ${
                      showHint
                        ? "bg-[#F26A12] text-white"
                        : "bg-white/10 text-blue-100 hover:bg-white/20"
                    }`}
                  >
                    {showHint ? "Tutup Bantuan" : "💡 Contoh Pembuka"}
                  </button>
                )}
                {onReplaySpeech && (
                  <button
                    type="button"
                    onClick={onReplaySpeech}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-bold text-blue-100 transition hover:bg-white/20 hover:text-white"
                  >
                    <LandingIcon name="RotateCcw" size={11} color="currentColor" />
                    <span>Putar Ulang</span>
                  </button>
                )}
              </div>
            </div>

            <p className="m-0 text-sm font-medium leading-relaxed text-white sm:text-[15px]">
              &ldquo;{displayedText}&rdquo;
              {isTyping && (
                <span className="ml-1 inline-block h-3.5 w-[2px] animate-pulse bg-[#F26A12] align-middle" />
              )}
            </p>

            {/* Collapsible Starter Hint */}
            {showHint && starterHint && (
              <div className="mt-3 rounded-xl border border-amber-300/30 bg-black/25 px-3 py-2 text-xs leading-relaxed text-amber-100">
                <span className="font-bold text-[#FFB07A]">Coba mulai dengan: </span>
                <span className="italic">&ldquo;{starterHint}&rdquo;</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtle, Refined Keyframes */}
      <style jsx>{`
        @keyframes organicBreathe {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-2.5px); }
        }
        @keyframes speechLipSync {
          0%, 100% { transform: scaleY(1); }
          35% { transform: scaleY(1.32) translateY(0.8px); }
          65% { transform: scaleY(0.75); }
        }
        @keyframes speechBob {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-1.5px) rotate(0.6deg); }
        }
        @keyframes naturalBlink {
          0%, 92%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.08); }
          98% { transform: scaleY(1); }
        }
        @keyframes gentleRing {
          0% { transform: scale(0.96); opacity: 0.55; }
          60% { transform: scale(1.07); opacity: 0.15; }
          100% { transform: scale(0.96); opacity: 0.55; }
        }
        @keyframes calmWave {
          0%, 100% { height: 5px; opacity: 0.55; }
          50% { height: 18px; opacity: 1; }
        }

        .character-idle { animation: organicBreathe 4.2s ease-in-out infinite; }
        .character-speaking { animation: speechBob 2.2s ease-in-out infinite; }
        .character-listening { transform: translateY(-1.5px); transition: transform 0.35s ease; }
        .character-eyes { transform-origin: 120px 102px; animation: naturalBlink 4.6s infinite ease-in-out; }
        .animated-speech-mouth { transform-origin: 120px 135px; animation: speechLipSync 0.32s infinite ease-in-out; }
        .gentle-ring { animation: gentleRing 2.6s ease-in-out infinite; }
        .calm-wave-bar { animation: calmWave 0.95s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
