import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { gender, height, weight, desiredVibe, targetMuse, images } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "Missing key" }, { status: 500 });

    const prompt = "Luxury VIP stylist AI for FACE CARD. Analyze Gender=" + gender + ", Height=" + height + "cm, Weight=" + weight + "kg, Vibe=" + desiredVibe + ", Target=" + (targetMuse || "None") + ". Return ONLY valid JSON with exact keys: { cardStatus: \"NEVER DECLINES\", currentScore: number (76-88), potentialScore: number (93-98), aiVerdict: string (1 sharp sentence on best facial/proportion asset + exact styling bottleneck), personalColor: { season: string, bestMetal: string }, naturalStyleMuse: { name: string, match: number }, targetMuseMatch: " + (targetMuse ? "{ match: number }" : "null") + ", styleArchetype: string (UPPERCASE), iconicHouses: string[], lockedStylistBlueprint: { silhouetteAndFitRecipe: string, barberOrderCard: string, makeupAndGroomingGuide: string, strictAvoidList: string, sevenDayGlowUp: string, targetMuseBridge: string } }";

    const content: any[] = [{ type: "text", text: prompt }];
    if (Array.isArray(images)) {
      images.slice(0, 2).forEach((u: string) => {
        if (u) content.push({ type: "image_url", image_url: { url: u, detail: "low" } });
      });
    }

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: JSON.stringify({ model: "gpt-4o-mini", response_format: { type: "json_object" }, messages: [{ role: "user", content }], max_tokens: 750 })
    });
    const d = await r.json();
    return NextResponse.json({ result: JSON.parse(d.choices?.[0]?.message?.content || "{}") });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
