
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  room: { type: String, required: true },
  author: { type: String, required: true },
  message: { type: String, required: true },
  time: { type: String, required: true },
  // Status: 1 = Sent (Single Tick), 2 = Delivered/Seen (Double Tick)
  status: { type: Number, default: 1 } 
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);