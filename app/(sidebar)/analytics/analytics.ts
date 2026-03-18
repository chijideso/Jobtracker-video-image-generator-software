import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const {
    prompt,
    model   = "openai",
    size    = "1024x1024",
    quality = "standard",
    style   = "vivid",
  } = await req.json();

  if (!prompt?.trim()) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  try {
    // ── OpenAI DALL-E 3 ───────────────────────────────────────────────────
    if (model === "openai") {
      const response = await openai.images.generate({
        model:   "dall-e-3",
        prompt:  prompt.trim(),
        n:       1,
        size:    size,    // "1024x1024" | "1792x1024" | "1024x1792"
        quality: quality, // "standard" | "hd"
        style:   style,   // "vivid" | "natural"
      });

      const image = response.data?.[0];
      return NextResponse.json({
        url:            image?.url,
        revised_prompt: image?.revised_prompt,
        model:          "openai",
      });
    }

    // ── Pollinations (free fallback) ──────────────────────────────────────
    if (model === "pollinations") {
      const encoded = encodeURIComponent(prompt.trim());
      const seed    = Math.floor(Math.random() * 99999);
      const url     = `https://image.pollinations.ai/prompt/${encoded}?width=1024&height=1024&model=flux&nologo=true&seed=${seed}`;
      return NextResponse.json({ url, model: "pollinations" });
    }

    return NextResponse.json({ error: "Unknown model" }, { status: 400 });

  } catch (error: any) {
    console.error("Image generation error:", error);
    // OpenAI gives detailed error messages
    return NextResponse.json(
      { error: error?.error?.message || error.message || "Generation failed" },
      { status: 500 }
    );
  }
}