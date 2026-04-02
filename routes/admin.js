const router = require('express').Router();
const User   = require('../models/User');
const Meal   = require('../models/Meal');
const Order  = require('../models/Order');
const auth   = require('../middleware/authMiddleware');

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin only' });
  next();
};

router.get('/users', auth, isAdmin, async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

router.delete('/users/:id', auth, isAdmin, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});

router.get('/meals', auth, isAdmin, async (req, res) => {
  const meals = await Meal.find().populate('seller', 'name');
  res.json(meals);
});

router.delete('/meals/:id', auth, isAdmin, async (req, res) => {
  await Meal.findByIdAndDelete(req.params.id);
  res.json({ message: 'Meal deleted' });
});

router.get('/orders', auth, isAdmin, async (req, res) => {
  const orders = await Order.find()
    .populate('meal', 'name price')
    .populate('buyer', 'name')
    .populate('seller', 'name');
  res.json(orders);
});

module.exports = router;