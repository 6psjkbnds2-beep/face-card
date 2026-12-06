import { NextResponse } from "next/server";
import { normalizeBuyPass } from "@/lib/normalize";
import { BUY_PASS_SYSTEM, buyPassUserText } from "@/lib/server/prompt";
import { VisionError, visionJson } from "@/lib/server/vision";
import type { BuyPassContext } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function contextFrom(value: unknown): BuyPassContext {
  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const colors = Array.isArray(record.bestColors)
    ? record.bestColors.filter((item): item is string => typeof item === "string").slice(0, 3)
    : [];
  const height = Number(record.heightCm);
  return {
    gender: clip(record.gender, 40),
    heightCm: Number.isFinite(height) ? height : null,
    vibe: clip(record.vibe, 40),
    season: clip(record.season, 80),
    undertone: clip(record.undertone, 80),
    bestMetal: clip(record.bestMetal, 60),
    bestColors: colors,
    archetype: clip(record.archetype, 80),
    houses: Array.isArray(record.houses)
      ? record.houses.filter((item): item is string => typeof item === "string").slice(0, 3)
      : [],
  };
}

export async function POST(request: Request) {
  let image: string | null = null;
  try {
    const body = (await request.json()) as { image?: unknown; context?: unknown };
    image = typeof body.image === "string" ? body.image : null;
    body.image = null;
    if (!image || !/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(image) || image.length > 2_500_000) {
      return NextResponse.json({ error: "Use one JPEG, PNG, or WebP product image." }, { status: 400 });
    }
    const context = contextFrom(body.context);
    const images = [image];
    image = null;
    const raw = await visionJson({
      images,
      system: BUY_PASS_SYSTEM,
      userText: buyPassUserText(context),
      maxTokens: 500,
    });
    return NextResponse.json(normalizeBuyPass(raw), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof VisionError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      return NextResponse.json(
        { error: "The scanner timed out. The product image was discarded." },
        { status: 504 },
      );
    }
    return NextResponse.json(
      { error: "The scanner failed. The product image was discarded." },
      { status: 502 },
    );
  } finally {
    image = null;
  }
}
