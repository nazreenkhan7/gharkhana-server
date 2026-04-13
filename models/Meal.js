const mongoose = require('mongoose');

const MealSchema = new mongoose.Schema({
  seller:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:        { type: String, required: true },
  price:       { type: Number, required: true },
  type:        { type: String, enum: ['veg', 'nonveg'], required: true },
  timings:     { type: String },
  description: { type: String },
  image:       { type: String },
  available:   { type: Boolean, default: true },
  allergens:   [{ type: String }],
  isSpecial:   { type: Boolean, default: false },
  specialNote: { type: String },
  pickupSlots: [{ type: String }],
  ratings:     [{ buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, stars: Number, review: String }],
}, { timestamps: true });

module.exports = mongoose.model('Meal', MealSchema);