const MessageBucket = require("../models/MessageBucket");

const MAX_MESSAGES_PER_BUCKET = 50;

/**
 * Initialize message handlers for a socket connection
 * @param {Socket} socket - Socket.io socket instance
 * @param {Map} connectedUsers - Map of userId -> connection count
 * @param {Server} io - Socket.io server instance
 */
function initializeMessageHandlers(socket, connectedUsers, io) {
  const userId = String(socket.user.id);
  const prevCount = connectedUsers.get(userId) ?? 0;
  connectedUsers.set(userId, prevCount + 1);
  const justWentOnline = prevCount === 0;

  // Notify others that user came online
  if (justWentOnline) {
    socket.broadcast.emit("user_online", { userId });
  }

  // Send online users list to this socket
  const onlineUserIds = [...connectedUsers.keys()].filter((id) => id !== userId);
  socket.emit("users_online_list", { userIds: onlineUserIds });

  console.log(`User Connected: ${socket.user.username}`);

  // Join room and load message history
  socket.on("join_room", async (room) => {
    socket.join(room);

    try {
      // Mark messages from OTHERS as seen (status 2) in all buckets for this room
      const result = await MessageBucket.updateMany(
        { room, "messages.author": { $ne: socket.user.username }, "messages.status": 1 },
        { $set: { "messages.$[elem].status": 2 } },
        { arrayFilters: [{ "elem.author": { $ne: socket.user.username }, "elem.status": 1 }] }
      );

      if (result.modifiedCount > 0) {
        io.in(room).emit("messages_seen", { room });
      }

      // Load last N messages from buckets (newest buckets first, then flatten and sort)
      const buckets = await MessageBucket.find({ room })
        .sort({ lastMessageAt: -1 })
        .limit(5)
        .lean();
      const allMessages = buckets.flatMap((b) =>
        b.messages.map((m) => ({ ...m, room: b.room }))
      );
      allMessages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      const messages = allMessages.slice(-MAX_MESSAGES_PER_BUCKET);
      socket.emit("load_messages", messages);
    } catch (err) {
      console.error("Error in join_room:", err);
    }
  });

  // Handle incoming message
  socket.on("send_message", async (data) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const entry = {
      author: socket.user.username,
      message: data.message,
      time,
      status: 1,
    };

    try {
      const buckets = await MessageBucket.find({ room: data.room })
        .sort({ lastMessageAt: -1 })
        .limit(5);
      let bucket = buckets.find((b) => b.messages.length < MAX_MESSAGES_PER_BUCKET);
      if (!bucket) {
        bucket = await MessageBucket.create({ room: data.room, messages: [] });
      }
      bucket.messages.push(entry);
      bucket.lastMessageAt = new Date();
      await bucket.save();

      const newMsg = bucket.messages[bucket.messages.length - 1];
      const result = {
        _id: newMsg._id,
        room: data.room,
        author: newMsg.author,
        message: newMsg.message,
        time: newMsg.time,
        status: newMsg.status,
        createdAt: newMsg.createdAt,
      };
      io.in(data.room).emit("receive_message", result);
    } catch (err) {
      console.error("Error in send_message:", err);
    }
  });

  // Handle message seen status
  socket.on("mark_as_seen", async (data) => {
    try {
      await MessageBucket.updateMany(
        { room: data.room, "messages.author": { $ne: socket.user.username }, "messages.status": 1 },
        { $set: { "messages.$[elem].status": 2 } },
        { arrayFilters: [{ "elem.author": { $ne: socket.user.username }, "elem.status": 1 }] }
      );
      // Always notify room so sender's UI updates (idempotent on client)
      io.in(data.room).emit("messages_seen", { room: data.room });
    } catch (err) {
      console.error("Error in mark_as_seen:", err);
    }
  });

  // Handle typing indicator
  socket.on("typing", (data) => {
    socket.to(data.room).emit("display_typing", {
      username: socket.user.username,
      isTyping: data.isTyping
    });
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    const count = connectedUsers.get(userId) - 1;
    if (count === 0) {
      connectedUsers.delete(userId);
      socket.broadcast.emit("user_offline", { userId });
    } else {
      connectedUsers.set(userId, count);
    }
    console.log(`User Disconnected: ${socket.user.username}`);
  });
}

module.exports = { initializeMessageHandlers };
