const mongoose = require('mongoose');

const CouponSchema = new mongoose.Schema({
  code:      { type: String, required: true, unique: true, uppercase: true },
  discount:  { type: Number, required: true },
  type:      { type: String, enum: ['percent', 'flat'], default: 'percent' },
  maxUses:   { type: Number, default: 100 },
  usedCount: { type: Number, default: 0 },
  active:    { type: Boolean, default: true },
  seller:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Coupon', CouponSchema);