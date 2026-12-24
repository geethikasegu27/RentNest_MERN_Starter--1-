import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import api from "./routes/api.js";
import { protect } from "./middleware/auth.js";
import { Conversation, Message } from "./models/Chat.js";
const app = express(),
  server = http.createServer(app);
app.use(cors({ origin: ["http://localhost:5173", "http://localhost:5174", process.env.CLIENT_URL].filter(Boolean) }));
app.use(express.json({ limit: "2mb" }));
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", app: "RentNest" }),
);
app.use("/api", api);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});
const io = new Server(server, {
  cors: { origin: ["http://localhost:5173", "http://localhost:5174", process.env.CLIENT_URL].filter(Boolean) },
});
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    const jwt = (await import("jsonwebtoken")).default;
    const data = jwt.verify(token, process.env.JWT_SECRET);
    socket.user = await User.findById(data.id);
    if (!socket.user) throw Error();
    next();
  } catch {
    next(new Error("Unauthorized"));
  }
});
io.on("connection", (socket) => {
  socket.on("join", (id) => socket.join(String(id)));
  socket.on("typing", ({ conversationId, isTyping }) =>
    socket
      .to(String(conversationId))
      .emit("typing", { userId: String(socket.user._id), isTyping }),
  );
  socket.on("sendMessage", async ({ conversationId, message }) => {
    try {
      const c = await Conversation.findById(conversationId);
      if (
        !c ||
        !c.participants.some((p) => String(p) === String(socket.user._id))
      )
        return;
      const m = await Message.create({
        conversationId,
        senderId: socket.user._id,
        message,
        readBy: [socket.user._id],
      });
      c.lastMessage = message;
      await c.save();
      io.to(String(conversationId)).emit("newMessage", m);
    } catch (e) {
      socket.emit("chatError", "Unable to send message");
    }
  });
});
await connectDB();
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  let a = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (!a) {
    a = await User.create({
      name: "RentNest Admin",
      email: process.env.ADMIN_EMAIL,
      phone: "0000000000",
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
      role: "admin",
    });
    console.log("Development admin created:", a.email);
  }
}
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`RentNest API running on ${PORT}`));
