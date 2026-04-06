const router = require('express').Router();
const Coupon = require('../models/Coupon');
const auth   = require('../middleware/authMiddleware');

router.post('/validate', auth, async (req, res) => {
  try {
    const coupon = await Coupon.findOne({ code: req.body.code.toUpperCase(), active: true });
    if (!coupon) return res.status(404).json({ message: 'Invalid coupon code' });
    if (coupon.usedCount >= coupon.maxUses) return res.status(400).json({ message: 'Coupon expired' });
    res.json(coupon);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const coupon = await Coupon.create({ ...req.body, seller: req.user.id });
    res.status(201).json(coupon);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/mine', auth, async (req, res) => {
  const coupons = await Coupon.find({ seller: req.user.id });
  res.json(coupons);
});

module.exports = router;