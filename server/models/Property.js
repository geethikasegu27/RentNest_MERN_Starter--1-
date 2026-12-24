import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ["Residential", "Commercial", "Land/Plot"],
      required: true,
    },
    listingType: { type: String, enum: ["Rent", "Sale"], required: true },
    bhk: { type: String, default: "" },
    furnishing: {
      type: String,
      enum: ["Furnished", "Semi-Furnished", "Unfurnished", "Not Applicable"],
      default: "Not Applicable",
    },
    carpetArea: { type: Number, default: 0 },
    rent: { type: Number, default: 0 },
    salePrice: { type: Number, default: 0 },
    securityDeposit: { type: Number, default: 0 },
    maintenanceCharges: { type: Number, default: 0 },
    address: { type: String, required: true },
    locality: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    contactName: String,
    contactPhone: String,
    amenities: [String],
    images: [String],
    availability: {
      type: String,
      enum: ["Available", "Unavailable"],
      default: "Available",
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true },
);
schema.index({
  title: "text",
  city: "text",
  locality: "text",
  description: "text",
});
export default mongoose.model("Property", schema);
