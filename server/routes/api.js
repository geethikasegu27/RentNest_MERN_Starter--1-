import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import Property from "../models/Property.js";
import { Enquiry, Booking, Wishlist } from "../models/Interaction.js";
import { protect, allow } from "../middleware/auth.js";
const r = Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });
const tokenFor = (u) =>
  jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
const safe = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  verificationStatus: u.verificationStatus,
  verificationNote: u.verificationNote,
});
r.post("/auth/register", authLimit, async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !phone || !password || password.length < 8)
      return res
        .status(400)
        .json({
          message: "Enter all fields; password must be at least 8 characters",
        });
    if (!["tenant", "owner"].includes(role))
      return res.status(400).json({ message: "Invalid public role" });
    if (await User.findOne({ email }))
      return res.status(409).json({ message: "Email already registered" });
    const u = await User.create({
      name,
      email,
      phone,
      password: await bcrypt.hash(password, 12),
      role,
      verificationStatus: role === "owner" ? "pending" : "not_required",
    });
    res.status(201).json({ token: tokenFor(u), user: safe(u) });
  } catch (e) {
    res.status(500).json({ message: "Registration failed" });
  }
});
r.post("/auth/login", authLimit, async (req, res) => {
  const u = await User.findOne({ email: req.body.email }).select("+password");
  if (!u || !(await bcrypt.compare(req.body.password || "", u.password)))
    return res.status(401).json({ message: "Invalid email or password" });
  if (u.accountStatus !== "active")
    return res.status(403).json({ message: "Account is inactive" });
  res.json({ token: tokenFor(u), user: safe(u) });
});
r.get("/auth/me", protect, (req, res) => res.json({ user: safe(req.user) }));

r.get("/properties", async (req, res) => {
  const q = { verificationStatus: "approved", availability: "Available" };
  for (const k of [
    "city",
    "locality",
    "category",
    "listingType",
    "bhk",
    "furnishing",
  ])
    if (req.query[k]) q[k] = req.query[k];
  if (req.query.keyword) q.$text = { $search: req.query.keyword };
  const min = Number(req.query.minPrice),
    max = Number(req.query.maxPrice);
  if (req.query.minPrice || req.query.maxPrice) {
    const field = req.query.listingType === "Sale" ? "salePrice" : "rent";
    q[field] = {};
    if (req.query.minPrice) q[field].$gte = min;
    if (req.query.maxPrice) q[field].$lte = max;
  }
  const rows = await Property.find(q)
    .populate("ownerId", "name phone")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json(rows);
});
r.get("/properties/:id", async (req, res) => {
  const p = await Property.findOne({
    _id: req.params.id,
    verificationStatus: "approved",
  }).populate("ownerId", "name phone email");
  if (!p) return res.status(404).json({ message: "Property not found" });
  res.json(p);
});
r.post("/properties", protect, allow("owner"), async (req, res) => {
  if (req.user.verificationStatus !== "approved")
    return res
      .status(403)
      .json({ message: "Your owner account must be verified first" });
  const p = await Property.create({
    ...req.body,
    ownerId: req.user._id,
    verificationStatus: "pending",
  });
  res.status(201).json(p);
});
r.get("/owner/properties", protect, allow("owner"), async (req, res) =>
  res.json(
    await Property.find({ ownerId: req.user._id }).sort({ createdAt: -1 }),
  ),
);
r.put("/properties/:id", protect, allow("owner"), async (req, res) => {
  const p = await Property.findOne({
    _id: req.params.id,
    ownerId: req.user._id,
  });
  if (!p) return res.status(404).json({ message: "Property not found" });
  Object.assign(p, req.body, { verificationStatus: "pending", adminNotes: "" });
  await p.save();
  res.json(p);
});
r.delete("/properties/:id", protect, allow("owner"), async (req, res) => {
  const p = await Property.findOneAndDelete({
    _id: req.params.id,
    ownerId: req.user._id,
  });
  if (!p) return res.status(404).json({ message: "Property not found" });
  res.json({ message: "Property deleted" });
});

r.get("/wishlist", protect, allow("tenant"), async (req, res) => {
  const w = await Wishlist.findOne({ tenantId: req.user._id }).populate(
    "propertyIds",
  );
  res.json(w?.propertyIds || []);
});
r.post("/wishlist/:propertyId", protect, allow("tenant"), async (req, res) => {
  const p = await Property.findOne({
    _id: req.params.propertyId,
    verificationStatus: "approved",
  });
  if (!p) return res.status(404).json({ message: "Property not found" });
  const w = await Wishlist.findOneAndUpdate(
    { tenantId: req.user._id },
    { $addToSet: { propertyIds: p._id } },
    { upsert: true, new: true },
  );
  res.json(w);
});
r.delete(
  "/wishlist/:propertyId",
  protect,
  allow("tenant"),
  async (req, res) => {
    await Wishlist.findOneAndUpdate(
      { tenantId: req.user._id },
      { $pull: { propertyIds: req.params.propertyId } },
    );
    res.json({ message: "Removed from wishlist" });
  },
);

r.post("/enquiries", protect, allow("tenant"), async (req, res) => {
  const p = await Property.findOne({
    _id: req.body.propertyId,
    verificationStatus: "approved",
  });
  if (!p) return res.status(404).json({ message: "Property not found" });
  res
    .status(201)
    .json(
      await Enquiry.create({
        tenantId: req.user._id,
        ownerId: p.ownerId,
        propertyId: p._id,
        message: req.body.message || "I am interested in this property.",
      }),
    );
});
r.get("/enquiries", protect, async (req, res) => {
  const q =
    req.user.role === "tenant"
      ? { tenantId: req.user._id }
      : req.user.role === "owner"
        ? { ownerId: req.user._id }
        : {};
  res.json(
    await Enquiry.find(q)
      .populate("tenantId", "name phone")
      .populate("ownerId", "name")
      .populate("propertyId", "title city")
      .sort({ createdAt: -1 }),
  );
});
r.put("/enquiries/:id", protect, allow("owner"), async (req, res) => {
  const e = await Enquiry.findOne({
    _id: req.params.id,
    ownerId: req.user._id,
  });
  if (!e) return res.status(404).json({ message: "Enquiry not found" });
  if (!["accepted", "rejected"].includes(req.body.status))
    return res.status(400).json({ message: "Invalid status" });
  e.status = req.body.status;
  await e.save();
  res.json(e);
});

r.post("/bookings", protect, allow("tenant"), async (req, res) => {
  const p = await Property.findOne({
    _id: req.body.propertyId,
    verificationStatus: "approved",
  });
  if (!p) return res.status(404).json({ message: "Property not found" });
  res
    .status(201)
    .json(
      await Booking.create({
        tenantId: req.user._id,
        ownerId: p.ownerId,
        propertyId: p._id,
        visitDate: req.body.visitDate,
        moveInDate: req.body.moveInDate,
        contactDetails: req.body.contactDetails,
      }),
    );
});
r.get("/bookings", protect, async (req, res) => {
  const q =
    req.user.role === "tenant"
      ? { tenantId: req.user._id }
      : req.user.role === "owner"
        ? { ownerId: req.user._id }
        : {};
  res.json(
    await Booking.find(q)
      .populate("tenantId", "name phone")
      .populate("ownerId", "name")
      .populate("propertyId", "title city")
      .sort({ createdAt: -1 }),
  );
});
r.put("/bookings/:id", protect, async (req, res) => {
  const b = await Booking.findById(req.params.id);
  if (!b) return res.status(404).json({ message: "Booking not found" });
  if (req.user.role === "owner" && String(b.ownerId) !== String(req.user._id))
    return res.sendStatus(403);
  if (req.user.role === "tenant" && String(b.tenantId) !== String(req.user._id))
    return res.sendStatus(403);
  if (req.user.role === "admin" || req.user.role === "owner") {
    if (!["approved", "rejected", "cancelled"].includes(req.body.status))
      return res.status(400).json({ message: "Invalid status" });
  } else if (req.body.status !== "cancelled") return res.sendStatus(403);
  b.status = req.body.status;
  await b.save();
  res.json(b);
});

r.get("/owner/dashboard", protect, allow("owner"), async (req, res) => {
  const [total, approved, pending, rejected, enquiries, bookings] =
    await Promise.all([
      Property.countDocuments({ ownerId: req.user._id }),
      Property.countDocuments({
        ownerId: req.user._id,
        verificationStatus: "approved",
      }),
      Property.countDocuments({
        ownerId: req.user._id,
        verificationStatus: "pending",
      }),
      Property.countDocuments({
        ownerId: req.user._id,
        verificationStatus: "rejected",
      }),
      Enquiry.countDocuments({ ownerId: req.user._id }),
      Booking.countDocuments({ ownerId: req.user._id, status: "pending" }),
    ]);
  res.json({
    total,
    approved,
    pending,
    rejected,
    enquiries,
    pendingBookings: bookings,
    verificationStatus: req.user.verificationStatus,
  });
});
r.get("/tenant/dashboard", protect, allow("tenant"), async (req, res) => {
  const [w, e, pending, approved] = await Promise.all([
    Wishlist.findOne({ tenantId: req.user._id }),
    Enquiry.countDocuments({ tenantId: req.user._id }),
    Booking.countDocuments({ tenantId: req.user._id, status: "pending" }),
    Booking.countDocuments({ tenantId: req.user._id, status: "approved" }),
  ]);
  res.json({
    wishlist: w?.propertyIds.length || 0,
    enquiries: e,
    pendingVisits: pending,
    approvedVisits: approved,
  });
});

r.get("/admin/dashboard", protect, allow("admin"), async (req, res) => {
  const [
    users,
    tenants,
    owners,
    properties,
    approved,
    pending,
    rejected,
    bookings,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "tenant" }),
    User.countDocuments({ role: "owner" }),
    Property.countDocuments(),
    Property.countDocuments({ verificationStatus: "approved" }),
    Property.countDocuments({ verificationStatus: "pending" }),
    Property.countDocuments({ verificationStatus: "rejected" }),
    Booking.countDocuments(),
  ]);
  res.json({
    users,
    tenants,
    owners,
    properties,
    approved,
    pending,
    rejected,
    bookings,
  });
});
r.get("/admin/users", protect, allow("admin"), async (req, res) =>
  res.json((await User.find().sort({ createdAt: -1 })).map(safe)),
);
r.put("/admin/users/:id/verify", protect, allow("admin"), async (req, res) => {
  const { status, note = "" } = req.body;
  if (!["approved", "rejected"].includes(status))
    return res.status(400).json({ message: "Invalid status" });
  const u = await User.findByIdAndUpdate(
    req.params.id,
    { verificationStatus: status, verificationNote: note },
    { new: true },
  );
  if (!u) return res.sendStatus(404);
  res.json(safe(u));
});
r.get("/admin/properties", protect, allow("admin"), async (req, res) =>
  res.json(
    await Property.find()
      .populate("ownerId", "name email phone")
      .sort({ createdAt: -1 }),
  ),
);
r.put(
  "/admin/properties/:id/verify",
  protect,
  allow("admin"),
  async (req, res) => {
    const { status, note = "" } = req.body;
    if (!["approved", "rejected"].includes(status))
      return res.status(400).json({ message: "Invalid status" });
    const p = await Property.findByIdAndUpdate(
      req.params.id,
      { verificationStatus: status, adminNotes: note },
      { new: true },
    );
    if (!p) return res.sendStatus(404);
    res.json(p);
  },
);
r.get("/admin/bookings", protect, allow("admin"), async (req, res) =>
  res.json(
    await Booking.find()
      .populate("tenantId", "name phone")
      .populate("ownerId", "name")
      .populate("propertyId", "title")
      .sort({ createdAt: -1 }),
  ),
);
export default r;
