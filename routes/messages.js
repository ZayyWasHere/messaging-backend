const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { getOrCreateConversation } = require('../models/conversation');

// Get message history (paginated)
router.get('/:user1/:user2', async (req, res) => {
  const { user1, user2 } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = 50;

  const convId = await getOrCreateConversation(user1, user2, pool);

  const result = await pool.query(`
    SELECT * FROM messages 
    WHERE conversation_id = $1 
    ORDER BY created_at DESC 
    LIMIT $2 OFFSET $3
  `, [convId, limit, (page-1)*limit]);

  res.json({ conversationId: convId, messages: result.rows.reverse() });
});

// Send message via REST (Socket.io is preferred for real-time)
router.post('/', async (req, res) => {
  const { sender, receiver, content } = req.body;
  const convId = await getOrCreateConversation(sender, receiver, pool);

  const result = await pool.query(`
    INSERT INTO messages (conversation_id, sender, content, created_at)
    VALUES ($1, $2, $3, NOW())
    RETURNING *
  `, [convId, sender, content]);

  res.json(result.rows[0]);
});

module.exports = router;