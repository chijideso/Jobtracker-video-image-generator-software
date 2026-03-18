import mongoose, { Schema, Document } from "mongoose";

export interface IApartment extends Document {
  userId:       string;        // landlord who posted
  title:        string;
  description:  string;
  price:        number;
  priceType:    "monthly" | "yearly" | "nightly";
  location: {
    address:    string;
    city:       string;
    state:      string;
    country:    string;
  };
  images:       string[];      // URLs (uploaded or links)
  type:         "apartment" | "house" | "studio" | "duplex" | "room";
  bedrooms:     number;
  bathrooms:    number;
  amenities:    string[];      // ["WiFi", "Parking", "Pool"...]
  contact: {
    name:       string;
    phone:      string;
    email:      string;
    whatsapp?:  string;
  };
  isAvailable:  boolean;
  isFeatured:   boolean;
  createdAt:    Date;
  updatedAt:    Date;
}

const ApartmentSchema = new Schema<IApartment>(
  {
    userId:      { type: String, required: true, index: true },
    title:       { type: String, required: true },
    description: { type: String, required: true },
    price:       { type: Number, required: true },
    priceType:   { type: String, enum: ["monthly", "yearly", "nightly"], default: "monthly" },
    location: {
      address: { type: String, required: true },
      city:    { type: String, required: true },
      state:   { type: String, required: true },
      country: { type: String, default: "Nigeria" },
    },
    images:    [{ type: String }],
    type:      {
      type: String,
      enum: ["apartment", "house", "studio", "duplex", "room"],
      default: "apartment",
    },
    bedrooms:   { type: Number, default: 1 },
    bathrooms:  { type: Number, default: 1 },
    amenities:  [{ type: String }],
    contact: {
      name:     { type: String, required: true },
      phone:    { type: String, required: true },
      email:    { type: String, required: true },
      whatsapp: { type: String },
    },
    isAvailable: { type: Boolean, default: true },
    isFeatured:  { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Apartment =
  mongoose.models.Apartment ||
  mongoose.model<IApartment>("Apartment", ApartmentSchema);