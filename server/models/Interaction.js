import mongoose from "mongoose";
const base = {
  tenantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Property",
    required: true,
  },
};
const enquirySchema = new mongoose.Schema(
  {
    ...base,
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true },
);
const bookingSchema = new mongoose.Schema(
  {
    ...base,
    visitDate: { type: Date, required: true },
    moveInDate: Date,
    contactDetails: String,
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true },
);
const wishlistSchema = new mongoose.Schema({
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
  propertyIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Property" }],
});
export const Enquiry = mongoose.model("Enquiry", enquirySchema);
export const Booking = mongoose.model("Booking", bookingSchema);
export const Wishlist = mongoose.model("Wishlist", wishlistSchema);
