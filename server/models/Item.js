// server/models/Item.js
const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
  userId: String,
  category: String,     // e.g. "Movies"
  type: String,          // "video" | "image" | "text" | "quiz"
  dataUrl: String,       // URL or Base64
  data: Object,           // optional for quiz JSON
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Item', ItemSchema);
