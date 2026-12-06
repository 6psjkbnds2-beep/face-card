import { NextResponse } from "next/server";
import { assertProfile, ProfileError } from "@/lib/body";
import { normalizeAnalysis } from "@/lib/normalize";
import { ANALYSIS_SYSTEM, analysisUserText } from "@/lib/server/prompt";
import { VisionError, visionJson } from "@/lib/server/vision";

export const runtime = "nodejs";
export const maxDuration = 60;

function release(images: string[] | null) {
  if (!images) return;
  for (let index = 0; index < images.length; index += 1) images[index] = "";
  images.length = 0;
}

function isImageData(value: string) {
  return /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(value) && value.length < 2_500_000;
}

export async function POST(request: Request) {
  let images: string[] | null = null;
  try {
    const body = (await request.json()) as { images?: unknown; profile?: unknown };
    if (!Array.isArray(body.images)) {
      return NextResponse.json({ error: "Provide 1–2 photos." }, { status: 400 });
    }
    images = body.images.filter((item): item is string => typeof item === "string");
    body.images = null;

    if (images.length < 1 || images.length > 2 || images.some((image) => !isImageData(image))) {
      return NextResponse.json(
        { error: "Use 1–2 JPEG, PNG, or WebP photos." },
        { status: 400 },
      );
    }

    const profile = assertProfile(body.profile);
    const raw = await visionJson({
      images,
      system: ANALYSIS_SYSTEM,
      userText: analysisUserText(profile, images.length),
    });
    const analysis = normalizeAnalysis(raw, profile.targetMuse);
    return NextResponse.json(analysis, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ProfileError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof VisionError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      return NextResponse.json(
        { error: "The reading timed out. Your photos were discarded." },
        { status: 504 },
      );
    }
    return NextResponse.json(
      { error: "The reading failed. Your photos were discarded." },
      { status: 502 },
    );
  } finally {
    release(images);
    images = null;
  }
}
