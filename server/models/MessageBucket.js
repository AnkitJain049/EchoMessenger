const mongoose = require('mongoose');

const messageEntrySchema = new mongoose.Schema(
  {
    author: { type: String, required: true },
    message: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: Number, default: 1 }, // 1 = Sent, 2 = Seen
  },
  { _id: true, timestamps: true }
);

const messageBucketSchema = new mongoose.Schema(
  {
    room: { type: String, required: true },
    messages: [messageEntrySchema],
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Compound index: load recent buckets for a room
messageBucketSchema.index({ room: 1, lastMessageAt: -1 });

module.exports = mongoose.model('MessageBucket', messageBucketSchema);
