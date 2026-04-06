const router = require('express').Router();
const Meal   = require('../models/Meal');
const auth   = require('../middleware/authMiddleware');

router.get('/', async (req, res) => {
  try {
    const { search, type, lat, lng, radius } = req.query;
    let query = { available: true };
    if (type && type !== 'all') query.type = type;
    const meals = await Meal.find(query).populate('seller', 'name location phone rating coordinates');
    let results = meals;

    if (lat && lng) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);
      const maxRadius = parseFloat(radius) || 10;
      const toRad = (val) => (val * Math.PI) / 180;
      results = meals.filter(m => {
        if (!m.seller?.coordinates?.lat) return true;
        const dLat = toRad(m.seller.coordinates.lat - userLat);
        const dLng = toRad(m.seller.coordinates.lng - userLng);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(toRad(userLat)) * Math.cos(toRad(m.seller.coordinates.lat)) *
          Math.sin(dLng/2) * Math.sin(dLng/2);
        const distance = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        m._doc.distance = distance.toFixed(1);
        return distance <= maxRadius;
      });
    } else if (search) {
      const s = search.toLowerCase();
      results = meals.filter(m =>
        m.name.toLowerCase().includes(s) ||
        m.seller?.name?.toLowerCase().includes(s) ||
        m.seller?.location?.toLowerCase().includes(s)
      );
    }

    results.sort((a, b) => (a._doc?.distance || 999) - (b._doc?.distance || 999));
    res.json(results);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/mine', auth, async (req, res) => {
  try {
    const meals = await Meal.find({ seller: req.user.id });
    res.json(meals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const meal = await Meal.create({ ...req.body, seller: req.user.id });
    res.status(201).json(meal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    const meal = await Meal.findOneAndUpdate(
      { _id: req.params.id, seller: req.user.id },
      req.body,
      { new: true }
    );
    res.json(meal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const meal = await Meal.findById(req.params.id);
    if (!meal) return res.status(404).json({ message: 'Meal not found' });
    meal.available = !meal.available;
    await meal.save();
    res.json(meal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Meal.findOneAndDelete({ _id: req.params.id, seller: req.user.id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/rating', auth, async (req, res) => {
  try {
    const { stars, review } = req.body;
    const meal = await Meal.findById(req.params.id);
    meal.ratings = meal.ratings.filter(r => r.buyer.toString() !== req.user.id);
    meal.ratings.push({ buyer: req.user.id, stars, review });
    await meal.save();
    res.json(meal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;