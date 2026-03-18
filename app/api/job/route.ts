import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth"; 
import  connectToDatabase  from "@/lib/mongoClient";
import { Job } from "@/lib/models/Job";
import { v2 as cloudinary } from "cloudinary";

export async function POST(req: NextRequest) {
  try {
    // 1. Check Authentication via Better-Auth
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase ;

    // 2. Parse Form Data
    const formData = await req.formData();
    const file = formData.get("logo") as File;
    const title = formData.get("title") as string;
    const company = formData.get("company") as string;
    const salary = formData.get("salary") as string;
    const description = formData.get("description") as string;

    let logoData = { url: "", publicId: "" };

    // 3. Upload to Cloudinary if file exists
    if (file) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploadResponse: any = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: "job_logos" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(buffer);
      });

      logoData = {
        url: uploadResponse.secure_url,
        publicId: uploadResponse.public_id,
      };
    }

    // 4. Save to MongoDB
    const newJob = await Job.create({
      userId: session.user.id, // Better-Auth user ID
      title,
      company,
      salary,
      description,
      logo: logoData,
    });

    return NextResponse.json(newJob, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}