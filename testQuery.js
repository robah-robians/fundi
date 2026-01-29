const pool = require('./config/database');

async function testBackendQuery() {
  try {
    const userId = 2; // Provider user ID
    console.log('Testing backend query with userId:', userId);
    
    // Test the exact query from the backend
    const [conversations] = await pool.execute(
      'SELECT * FROM customer_care_conversations WHERE user_id = ? AND status = "active"',
      [String(userId)]
    );
    console.log('Found conversations:', conversations);
    
    if (conversations.length > 0) {
      const conversationId = conversations[0].id;
      console.log('Using conversation ID:', conversationId);
      
      const [messages] = await pool.execute(
        'SELECT * FROM customer_care_messages WHERE conversation_id = ? ORDER BY sent_at ASC',
        [conversationId]
      );
      console.log('Found messages:', messages.length);
      console.log('Messages:', messages);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Test error:', error);
    process.exit(1);
  }
}

testBackendQuery();