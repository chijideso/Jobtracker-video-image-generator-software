import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { Profile } from "@/lib/models/Profile";
import { NextResponse } from "next/server";

// GET /api/profile
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectToDatabase();

  const profile = await Profile.findOne({ userId: session.user.id }).lean() as any;

  return NextResponse.json({
    id:        session.user.id,
    name:      profile?.name        || session.user.name || "",
    email:     session.user.email   || "",
    image:     profile?.avatar?.url || null,
    bio:       profile?.bio         || "",
    location:  profile?.location    || "",
    createdAt: profile?.createdAt?.toISOString() || null,
  });
}

// PATCH /api/profile
export async function PATCH(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  await connectToDatabase();

  const updated = await Profile.findOneAndUpdate(
    { userId: session.user.id },
    { $set: { name: body.name, bio: body.bio, location: body.location } },
    { new: true, upsert: true, lean: true }
  ) as any;

  return NextResponse.json({
    id:       session.user.id,
    name:     updated.name          || "",
    email:    session.user.email    || "",
    image:    updated.avatar?.url   || null,
    bio:      updated.bio           || "",
    location: updated.location      || "",
    createdAt: updated.createdAt?.toISOString() || null,
  });
}