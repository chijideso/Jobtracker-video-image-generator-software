"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Job } from "@/lib/models/Job";
import { revalidatePath } from "next/cache";
import { v2 as cloudinary } from "cloudinary";
import { connectToDatabase } from "@/lib/db"; // Ensure this points to your Mongoose connection file

// 1. Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function createJob(formData: FormData) {
  // 2. Authenticate the user
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) throw new Error("Unauthorized");

  try {
    // 3. Connect to Database
    await connectToDatabase();

    // 4. Extract fields from FormData
    const title = formData.get("title") as string;
    const company = formData.get("company") as string;
    const salary = formData.get("salary") as string;
    const status = formData.get("status") as string;
    const description = formData.get("description") as string;
    const file = formData.get("logo") as File | null;

    let logoData = { url: "", publicId: "" };

    // 5. Handle Cloudinary Upload if a file exists
    if (file && file.size > 0) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploadResponse: any = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { 
            folder: "job_tracker_logos",
            resource_type: "auto" 
          },
          (error, result) => {
            if (error) {
              console.error("Cloudinary Upload Error:", error);
              reject(error);
            } else {
              resolve(result);
            }
          }
        ).end(buffer);
      });

      logoData = {
        url: uploadResponse.secure_url,
        publicId: uploadResponse.public_id,
      };
    }

    // 6. Create Job Entry in MongoDB
   // 6. Create Job Entry in MongoDB
    const jobData = {
      userId: session.user.id,
      title,
      company,
      salary,
      status,
      description: description || null,
      // Be explicit: only send the object if the URL exists
      logo: logoData.url ? {
        url: logoData.url,
        publicId: logoData.publicId
      } : null,
    };

    console.log("Saving to Mongo:", jobData); // Watch your terminal for this!

    const createdJob = await Job.create(jobData);
    
    console.log("Saved Document:", createdJob); // Check if 'logo' appears here
    return { success: true };

  } catch (error: any) {
    console.error("Server Action Error (createJob):", error);
    return { 
      success: false, 
      error: error.message || "An unexpected error occurred while saving the job." 
    };
  }
}


export async function updateJobStatus(jobId: string, newStatus: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) throw new Error("Unauthorized");

  try {
    await connectToDatabase();
    
    // Ensure the user owns the job they are trying to update
    await Job.findOneAndUpdate(
      { _id: jobId, userId: session.user.id },
      { status: newStatus }
    );

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Server Action Error (updateJobStatus):", error);
    return { success: false, error: "Failed to update job status" };
  }
}