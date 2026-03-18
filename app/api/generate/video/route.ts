import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// POST — start a video generation job
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { prompt, model = "sora-2", seconds = "4", size = "1280x720" } = await req.json();
  if (!prompt?.trim()) return NextResponse.json({ error: "Prompt is required" }, { status: 400 });

  try {
    const job = await openai.videos.create({ prompt: prompt.trim(), model, seconds, size });
    return NextResponse.json({ jobId: job.id, status: job.status, progress: job.progress });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.error?.message || error.message || "Failed to start video generation" },
      { status: 500 }
    );
  }
}

// GET — poll job status
export async function GET(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const jobId = searchParams.get("jobId");
  if (!jobId) return NextResponse.json({ error: "jobId is required" }, { status: 400 });

  try {
    const job = await openai.videos.retrieve(jobId);
    return NextResponse.json({
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      error: job.error?.message ?? null,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.error?.message || error.message || "Failed to retrieve job" },
      { status: 500 }
    );
  }
}
