const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sender:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text:    { type: String, required: true },
  time:    { type: Date, default: Date.now }
});

const ChatSchema = new mongoose.Schema({
  buyer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  seller:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  meal:     { type: mongoose.Schema.Types.ObjectId, ref: 'Meal' },
  messages: [MessageSchema]
}, { timestamps: true });

module.exports = mongoose.model('Chat', ChatSchema);