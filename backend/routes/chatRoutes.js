const express = require('express');
const router = express.Router();
const {
  askAdvisor,
  getConversations,
  getConversationById,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, askAdvisor);
router.get('/conversations', protect, getConversations);
router.get('/conversations/:id', protect, getConversationById);

module.exports = router;
