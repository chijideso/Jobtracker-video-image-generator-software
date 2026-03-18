import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import {Apartment} from "../../lib/models/apartment";

// ── GET /api/apartments — public listing ──────────────────────────────────────
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const city      = searchParams.get("city")     || "";
  const type      = searchParams.get("type")     || "";
  const minPrice  = searchParams.get("minPrice") || "";
  const maxPrice  = searchParams.get("maxPrice") || "";
  const page      = parseInt(searchParams.get("page") || "1");
  const limit     = parseInt(searchParams.get("limit") || "12");

  await connectToDatabase();

  // Build filter
  const filter: any = { isAvailable: true };
  if (city)     filter["location.city"]    = { $regex: city, $options: "i" };
  if (type)     filter.type                = type;
  if (minPrice) filter.price               = { ...filter.price, $gte: Number(minPrice) };
  if (maxPrice) filter.price               = { ...filter.price, $lte: Number(maxPrice) };

  const [apartments, total] = await Promise.all([
    Apartment.find(filter)
      .sort({ isFeatured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Apartment.countDocuments(filter),
  ]);

  return NextResponse.json({
    apartments: apartments.map(serialize),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

// ── POST /api/apartments — landlord creates listing ───────────────────────────
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();

  // Basic validation
  const required = ["title", "description", "price", "location", "contact"];
  for (const field of required) {
    if (!body[field]) {
      return NextResponse.json({ error: `${field} is required` }, { status: 400 });
    }
  }

  await connectToDatabase();

  const apartment = await Apartment.create({
    ...body,
    userId: session.user.id,
  });

  return NextResponse.json(serialize(apartment.toObject()), { status: 201 });
}

// ── Serialize MongoDB doc ─────────────────────────────────────────────────────
function serialize(doc: any) {
  return {
    ...doc,
    id:        doc._id.toString(),
    _id:       undefined,
    createdAt: doc.createdAt?.toISOString?.() || doc.createdAt,
    updatedAt: doc.updatedAt?.toISOString?.() || doc.updatedAt,
  };
}