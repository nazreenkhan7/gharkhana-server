const router = require('express').Router();
const Chat   = require('../models/Chat');
const auth   = require('../middleware/authMiddleware');

router.get('/', auth, async (req, res) => {
  try {
    const chats = await Chat.find({
      $or: [{ buyer: req.user.id }, { seller: req.user.id }]
    })
    .populate('buyer', 'name')
    .populate('seller', 'name')
    .populate('meal', 'name');
    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { sellerId, mealId } = req.body;
    let chat = await Chat.findOne({ buyer: req.user.id, seller: sellerId, meal: mealId });
    if (!chat) {
      chat = await Chat.create({ buyer: req.user.id, seller: sellerId, meal: mealId, messages: [] });
    }
    await chat.populate('buyer', 'name');
    await chat.populate('seller', 'name');
    await chat.populate('meal', 'name');
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/message', auth, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id);
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    chat.messages.push({ sender: req.user.id, text: req.body.text });
    await chat.save();
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.id)
      .populate('buyer', 'name')
      .populate('seller', 'name')
      .populate('meal', 'name')
      .populate('messages.sender', 'name');
    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;