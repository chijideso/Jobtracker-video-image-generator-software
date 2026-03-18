import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Apartment } from "@/lib/models/apartment";

// GET /api/apartments/:id
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectToDatabase();
    const apartment = await Apartment.findById(params.id).lean() as any;
    if (!apartment) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ...apartment, id: apartment._id.toString() });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PATCH /api/apartments/:id
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();

    const apartment = await Apartment.findById(params.id);
    if (!apartment) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (apartment.userId !== session.user.id)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const updated = await Apartment.findByIdAndUpdate(params.id, body, { new: true }).lean() as any;
    return NextResponse.json({ ...updated, id: updated._id.toString() });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE /api/apartments/:id
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectToDatabase();

    const apartment = await Apartment.findById(params.id);
    if (!apartment) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (apartment.userId !== session.user.id)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await Apartment.findByIdAndDelete(params.id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
