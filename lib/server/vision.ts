export class VisionError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "VisionError";
    this.status = status;
  }
}

function release(images: string[] | null | undefined) {
  if (!images) return;
  for (let index = 0; index < images.length; index += 1) images[index] = "";
  images.length = 0;
}

function resolveModel(requested: string): string {
  if (requested === "gpt-4o" || requested.startsWith("gpt-4o-20")) return requested;
  if (requested === "gpt-4o-mini" || requested.startsWith("gpt-4o-mini-")) return requested;
  return "gpt-4o-mini";
}

export async function visionJson(options: {
  images: string[];
  system: string;
  userText: string;
  maxTokens?: number;
}): Promise<unknown> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new VisionError("Add OPENAI_API_KEY to .env.local and restart the server.", 503);
  }

  const model = resolveModel((process.env.OPENAI_MODEL ?? "gpt-4o-mini").trim());
  let payload: string | null = JSON.stringify({
    model,
    temperature: 0.4,
    max_completion_tokens: options.maxTokens ?? 2500,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: options.system },
      {
        role: "user",
        content: [
          { type: "text", text: options.userText },
          ...options.images.map((url) => ({
            type: "image_url",
            image_url: { url, detail: "auto" },
          })),
        ],
      },
    ],
  });

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: payload,
      signal: AbortSignal.timeout(55_000),
    });
    payload = null;
    release(options.images);

    if (!response.ok) {
      let message = `The reading failed (${response.status}). Your photos were discarded.`;
      try {
        const errorBody = (await response.json()) as { error?: { message?: string } };
        if (errorBody.error?.message) message = errorBody.error.message.slice(0, 280);
      } catch {
        // The provider returned an empty error body.
      }
      throw new VisionError(message, response.status === 401 ? 503 : 502);
    }

    const completion = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>;
    };
    const content = completion.choices?.[0]?.message?.content;
    if (!content) {
      throw new VisionError("The reading came back empty. Your photos were discarded.", 502);
    }
    try {
      return JSON.parse(content) as unknown;
    } catch {
      throw new VisionError("The reading came back unreadable. Your photos were discarded.", 502);
    }
  } finally {
    payload = null;
    release(options.images);
  }
}
