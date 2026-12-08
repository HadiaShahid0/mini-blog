import nextEnv from "@next/env";

const { loadEnvConfig } = nextEnv;

loadEnvConfig(process.cwd());
import { createServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import * as cookie from "cookie";
import express from "express";

const app = express();
const server = createServer(app);

app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("Socket.IO server is running");
});

// Socket.IO configuration
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.use((socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie || "";

    const token = cookieHeader
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith("token="))
      ?.substring("token=".length);

    if (!token) {
      console.log("Socket authentication failed: No token cookie");
      return next(new Error("Token cookie not received"));
    }

    const user = jwt.verify(
      decodeURIComponent(token),
      process.env.JWT_SECRET
    );

    console.log("Socket JWT verified:", {
      userId: user.userId,
      role: user.role,
    });

    if (user.role !== "publisher") {
      return next(new Error("Publisher access only"));
    }

    socket.userId = user.userId;

    next();
  } catch (error) {
    console.error("Socket JWT verification failed:", error.message);
    next(new Error("Invalid token"));
  }
});

io.on("connection", (socket) => {
  console.log("Publisher connected:", socket.userId);

  socket.join(socket.userId);

  socket.on("disconnect", () => {
    console.log("Publisher disconnected:", socket.userId);
  });
});

app.post("/notify", (req, res) => {
  const secret = req.headers["x-socket-secret"];

  if (
    !process.env.SOCKET_INTERNAL_SECRET ||
    secret !== process.env.SOCKET_INTERNAL_SECRET
  ) {
    return res.status(401).json({
      message: "Unauthorized",
    });
  }

  const { recipientId, notification } = req.body;

  if (!recipientId || !notification) {
    return res.status(400).json({
      message: "Recipient and notification are required",
    });
  }

  io.to(recipientId.toString()).emit(
    "new-notification",
    notification
  );

  console.log("Notification sent to:", recipientId);

  return res.json({
    message: "Notification sent",
  });
});

// Start server
server.listen(4001, () => {
  console.log("Socket.IO server running on port 4001");
  console.log(
    "JWT_SECRET loaded:",
    Boolean(process.env.JWT_SECRET)
  );
  console.log(
    "SOCKET_INTERNAL_SECRET loaded:",
    Boolean(process.env.SOCKET_INTERNAL_SECRET)
  );
});