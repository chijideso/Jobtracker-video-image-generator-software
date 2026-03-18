"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import { Profile } from "@/lib/models/Profile";
import { revalidatePath } from "next/cache";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function updateProfile(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Unauthorized");

  await connectToDatabase();

  const file = formData.get("avatar") as File | null;
  let avatarData: { url: string; publicId: string } | undefined;

  if (file && file.size > 0) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResponse: any = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder: "profile_avatars", resource_type: "image" },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        )
        .end(buffer);
    });

    avatarData = {
      url: uploadResponse.secure_url,
      publicId: uploadResponse.public_id,
    };
  }

  const update: Record<string, any> = {
    userId: session.user.id,
    email: session.user.email,
    name: formData.get("name") as string,
    phone: formData.get("phone") as string,
    city: formData.get("city") as string,
    state: formData.get("state") as string,
    nextOfKin: formData.get("nextOfKin") as string,
    qualification: formData.get("qualification") as string,
  };

  if (avatarData) {
    update.avatar = avatarData;
  }

  await Profile.findOneAndUpdate({ userId: session.user.id }, update, {
    upsert: true,
    new: true,
  });

  // Sync name back to the Better Auth user document so session.user.name stays fresh
  const newName = formData.get("name") as string;
  if (newName) {
    await auth.api.updateUser({
      body: { name: newName },
      headers: await headers(),
    });
  }

  revalidatePath("/settings");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function getProfile(userId: string) {
  await connectToDatabase();
  const profile = await Profile.findOne({ userId }).lean();
  return profile as any;
}
