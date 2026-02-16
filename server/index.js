require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const { initializeMessageHandlers } = require('./socket/messages');

const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  methods: ["GET", "POST"],
  credentials: true
}));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error("❌ MongoDB Error:", err));

app.use("/api/auth", require("./routes/auth"));
app.use("/api/cloudinary", require("./routes/cloudinary"));

const io = new Server(server, {
  cors: { 
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
  },
});

// Track online users: userId (string) -> number of connected sockets
const connectedUsers = new Map();

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error("Auth error"));
  jwt.verify(token, process.env.JWT_SECRET || "SECRET_KEY", (err, decoded) => {
    if (err) return next(new Error("Auth error"));
    socket.user = decoded;
    next();
  });
});

io.on("connection", (socket) => {
  initializeMessageHandlers(socket, connectedUsers, io);
});

server.listen(process.env.PORT || 3001, () => console.log("🚀 SERVER RUNNING"));