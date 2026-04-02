const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name:       { type: String, required: true },
  email:      { type: String, required: true, unique: true },
  password:   { type: String, required: true },
  role:       { type: String, enum: ['buyer', 'seller'], default: 'buyer' },
  phone:      { type: String },
  location:   { type: String },
  bio:        { type: String },
  speciality: { type: String },
  rating:     { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);