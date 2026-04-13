const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  meal:        { type: mongoose.Schema.Types.ObjectId, ref: 'Meal', required: true },
  buyer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  seller:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  qty:         { type: Number, default: 1 },
  total:       { type: Number, required: true },
  status:      { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  pickupTime:  { type: String },
  pointsEarned:{ type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);