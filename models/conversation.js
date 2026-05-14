async function getOrCreateConversation(user1, user2, pool) {
  const sorted = [user1, user2].sort().join('_');
  
  await pool.query(`
    INSERT INTO conversations (id, participants, created_at)
    VALUES ($1, $2, NOW())
    ON CONFLICT (id) DO NOTHING
  `, [sorted, [user1, user2]]);

  return sorted;
}

module.exports = { getOrCreateConversation };