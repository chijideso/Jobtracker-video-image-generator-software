import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Apartment } from "@/lib/models/apartment";

// GET /api/apartments/mine — landlord's own listings
export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const apartments = await Apartment.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .lean();

    const mapped = apartments.map((a: any) => ({ ...a, id: a._id.toString() }));

    return NextResponse.json(mapped);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
