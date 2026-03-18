import mongoose from "mongoose";

// This helps prevent stale schema issues during development
if (process.env.NODE_ENV === "development") {
  delete mongoose.models.Job;
}

const JobSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  title: { type: String, required: true },
  company: { type: String, required: true },
  salary: { type: String },
  description: { type: String },
  logo: {
    url: { type: String },
    publicId: { type: String }
  },
  status: { 
    type: String, 
    enum: ["Applied", "Interviewing", "Offer", "Rejected"], 
    default: "Applied" 
  },
}, { timestamps: true });

export const Job = mongoose.models.Job || mongoose.model("Job", JobSchema);