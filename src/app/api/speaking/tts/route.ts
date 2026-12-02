import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { text, persona = "rudy" } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json({ error: "Missing text parameter" }, { status: 400 });
    }

    const elevenLabsApiKey = process.env.ELEVENLABS_API_KEY;
    const voiceId =
      persona === "rudy"
        ? process.env.ELEVENLABS_RUDY_VOICE_ID || "pNInz6obpgDQGcFmaJgB" // default professional male coach
        : process.env.ELEVENLABS_SARAH_VOICE_ID || "21m00Tcm4TlvDq8ikWAM"; // default professional female coach

    // If ElevenLabs API Key is configured, fetch ultra-realistic cloned voice audio
    if (elevenLabsApiKey) {
      const elevenRes = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "xi-api-key": elevenLabsApiKey,
          },
          body: JSON.stringify({
            text,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
              stability: 0.55,
              similarity_boost: 0.85,
              style: 0.25,
              use_speaker_boost: true,
            },
          }),
        }
      );

      if (elevenRes.ok) {
        const audioBuffer = await elevenRes.arrayBuffer();
        return new NextResponse(audioBuffer, {
          status: 200,
          headers: {
            "Content-Type": "audio/mpeg",
            "Cache-Control": "public, max-age=86400, stale-while-revalidate=43200",
          },
        });
      }
    }

    // Graceful fallback: signal client to use browser speech synthesis
    return NextResponse.json({
      fallback: true,
      message: "ElevenLabs API key not configured or failed. Using browser speech synthesis fallback.",
    });
  } catch (error) {
    console.error("[TTS Route Error]:", error);
    return NextResponse.json(
      { fallback: true, error: (error as Error).message },
      { status: 500 }
    );
  }
}
