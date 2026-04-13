const router = require('express').Router();
const Order  = require('../models/Order');
const Meal   = require('../models/Meal');
const User   = require('../models/User');
const auth   = require('../middleware/authMiddleware');

router.post('/', auth, async (req, res) => {
  try {
    const { mealId, qty, pickupTime } = req.body;
    const meal = await Meal.findById(mealId);
    if (!meal) return res.status(404).json({ message: 'Meal not found' });
    const total = meal.price * qty;
    const pointsEarned = Math.floor(total / 10);
    const order = await Order.create({
      meal: mealId, buyer: req.user.id,
      seller: meal.seller, qty, total,
      pickupTime, pointsEarned
    });
    await User.findByIdAndUpdate(req.user.id, { $inc: { loyaltyPoints: pointsEarned } });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/seller', auth, async (req, res) => {
  const orders = await Order.find({ seller: req.user.id })
    .populate('meal', 'name price')
    .populate('buyer', 'name phone');
  res.json(orders);
});

router.get('/buyer', auth, async (req, res) => {
  const orders = await Order.find({ buyer: req.user.id })
    .populate('meal', 'name price image')
    .populate('seller', 'name location phone');
  res.json(orders);
});

router.patch('/:id/status', auth, async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, seller: req.user.id },
      { status: req.body.status },
      { new: true }
    );
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;