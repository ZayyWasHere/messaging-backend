const { getOrCreateConversation } = require('../models/conversation');

module.exports = (io, pool) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join', async ({ userId, targetUser }) => {
      try {
        const convId = await getOrCreateConversation(userId, targetUser, pool);
        socket.join(convId);
        socket.emit('joined', { conversationId: convId });
      } catch (err) {
        console.error(err);
      }
    });

    socket.on('sendMessage', async ({ sender, receiver, content }) => {
      try {
        const convId = await getOrCreateConversation(sender, receiver, pool);

        const result = await pool.query(`
          INSERT INTO messages (conversation_id, sender, content, created_at)
          VALUES ($1, $2, $3, NOW()) 
          RETURNING *
        `, [convId, sender, content]);

        const message = result.rows[0];
        io.to(convId).emit('newMessage', message);
      } catch (err) {
        console.error(err);
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
};