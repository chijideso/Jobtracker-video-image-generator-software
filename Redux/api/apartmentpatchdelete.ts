import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { Apartment } from "@/lib/models/apartment";

function serialize(doc: any) {
  return {
    ...doc,
    id:        doc._id.toString(),
    _id:       undefined,
    createdAt: doc.createdAt?.toISOString?.() || doc.createdAt,
    updatedAt: doc.updatedAt?.toISOString?.() || doc.updatedAt,
  };
}

// GET /api/apartments/:id
export async function GET(_: Request, { params }: { params: { id: string } }) {
  await connectToDatabase();
  const apt = await Apartment.findById(params.id).lean();
  if (!apt) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(serialize(apt));
}

// PATCH /api/apartments/:id — landlord edits their own listing
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectToDatabase();

  const apt = await Apartment.findById(params.id);
  if (!apt) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (apt.userId !== session.user.id)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body    = await req.json();
  const updated = await Apartment.findByIdAndUpdate(
    params.id,
    { $set: body },
    { new: true, lean: true }
  );

  return NextResponse.json(serialize(updated));
}

// DELETE /api/apartments/:id
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await connectToDatabase();

  const apt = await Apartment.findById(params.id);
  if (!apt) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (apt.userId !== session.user.id)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await Apartment.findByIdAndDelete(params.id);
  return NextResponse.json({ success: true });
}