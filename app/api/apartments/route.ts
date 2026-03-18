import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { Apartment } from "@/lib/models/apartment";

// GET /api/apartments — public listing with optional filters
export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(req.url);
    const city     = searchParams.get("city");
    const type     = searchParams.get("type");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const page     = parseInt(searchParams.get("page") || "1", 10);
    const limit    = 20;

    const filter: any = {};
    if (city)     filter["location.city"] = { $regex: city, $options: "i" };
    if (type)     filter.type = type;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const [apartments, total] = await Promise.all([
      Apartment.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Apartment.countDocuments(filter),
    ]);

    const mapped = apartments.map((a: any) => ({ ...a, id: a._id.toString() }));

    return NextResponse.json({
      apartments: mapped,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST /api/apartments — create (authenticated)
export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const body = await req.json();
    const apartment = await Apartment.create({ ...body, userId: session.user.id });

    return NextResponse.json({ ...apartment.toObject(), id: apartment._id.toString() }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
