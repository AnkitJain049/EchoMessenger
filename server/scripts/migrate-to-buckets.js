/**
 * Migrates existing Message documents (1 doc per message) into MessageBucket (bucket pattern).
 * Run once: node scripts/migrate-to-buckets.js
 * Requires .env with MONGODB_URI.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Message = require('../models/Message');
const MessageBucket = require('../models/MessageBucket');

const MAX_MESSAGES_PER_BUCKET = 50;

async function migrate() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  const messages = await Message.find({}).sort({ room: 1, createdAt: 1 }).lean();
  if (messages.length === 0) {
    console.log('No messages to migrate.');
    await mongoose.disconnect();
    return;
  }

  const byRoom = new Map();
  for (const msg of messages) {
    const room = msg.room;
    if (!byRoom.has(room)) byRoom.set(room, []);
    byRoom.get(room).push({
      author: msg.author,
      message: msg.message,
      time: msg.time,
      status: msg.status ?? 1,
      createdAt: msg.createdAt,
    });
  }

  let bucketsCreated = 0;
  for (const [room, entries] of byRoom) {
    for (let i = 0; i < entries.length; i += MAX_MESSAGES_PER_BUCKET) {
      const chunk = entries.slice(i, i + MAX_MESSAGES_PER_BUCKET);
      const lastMessageAt = chunk[chunk.length - 1].createdAt;
      await MessageBucket.create({
        room,
        messages: chunk,
        lastMessageAt,
      });
      bucketsCreated++;
    }
  }

  console.log(`Migrated ${messages.length} messages into ${bucketsCreated} buckets across ${byRoom.size} rooms.`);
  console.log('To remove old collection (optional): db.messages.drop() in mongosh.');
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
