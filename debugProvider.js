const pool = require('./config/database');

async function debugProviderMessages() {
  try {
    console.log('=== DEBUGGING PROVIDER CUSTOMER CARE ===');
    
    // Check all conversations
    const [conversations] = await pool.execute('SELECT * FROM customer_care_conversations');
    console.log('All conversations:', conversations);
    
    // Check all messages
    const [messages] = await pool.execute('SELECT * FROM customer_care_messages ORDER BY sent_at DESC');
    console.log('All messages:', messages);
    
    // Check provider specific (user_id = 2)
    const [providerConversations] = await pool.execute('SELECT * FROM customer_care_conversations WHERE user_id = 2');
    console.log('Provider conversations:', providerConversations);
    
    if (providerConversations.length > 0) {
      const conversationId = providerConversations[0].id;
      const [providerMessages] = await pool.execute('SELECT * FROM customer_care_messages WHERE conversation_id = ?', [conversationId]);
      console.log('Provider messages:', providerMessages);
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Debug error:', error);
    process.exit(1);
  }
}

debugProviderMessages();