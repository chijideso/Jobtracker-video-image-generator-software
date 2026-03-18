import mongoose from "mongoose";

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.Profile;
}

const ProfileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    name: { type: String },
    email: { type: String },
    phone: { type: String },
    city: { type: String },
    state: { type: String },
    nextOfKin: { type: String },
    qualification: { type: String },
    bio: { type: String },
    location: { type: String },
    avatar: {
      url: { type: String },
      publicId: { type: String },
    },
  },
  { timestamps: true }
);

export const Profile =
  mongoose.models.Profile || mongoose.model("Profile", ProfileSchema);
