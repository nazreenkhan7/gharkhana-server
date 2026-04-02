const router = require('express').Router();
const Meal   = require('../models/Meal');
const auth   = require('../middleware/authMiddleware');

router.get('/', async (req, res) => {
  try {
    const { search, type } = req.query;
    let query = { available: true };
    if (type && type !== 'all') query.type = type;
    const meals = await Meal.find(query).populate('seller', 'name location phone rating');
    let results = meals;
    if (search) {
      const s = search.toLowerCase();
      results = meals.filter(m =>
        m.name.toLowerCase().includes(s) ||
        m.seller.name.toLowerCase().includes(s) ||
        m.seller.location?.toLowerCase().includes(s)
      );
    }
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


module.exports = router;
 