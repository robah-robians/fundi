const mysql = require('mysql2/promise');
require('dotenv').config();

async function testCustomerCareMessages() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== CUSTOMER CARE MESSAGES TEST ===');
    
    // Check all customer care messages
    const [messages] = await connection.execute(`
      SELECT ccm.*, 
             CASE 
               WHEN ccm.sender_role = 'client' THEN 'CLIENT'
               WHEN ccm.sender_role = 'provider' THEN 'PROVIDER'
               WHEN ccm.sender_role = 'admin' THEN 'ADMIN'
               ELSE 'UNKNOWN'
             END as role_display
      FROM customer_care_messages ccm
      ORDER BY ccm.conversation_id, ccm.sent_at ASC
    `);
    
    console.log(`\nFound ${messages.length} customer care messages:`);
    
    let currentConversation = null;
    messages.forEach(msg => {
      if (msg.conversation_id !== currentConversation) {
        console.log(`\n--- CONVERSATION ${msg.conversation_id} ---`);
        currentConversation = msg.conversation_id;
      }
      console.log(`[${msg.role_display}] ${msg.message} (${new Date(msg.sent_at).toLocaleString()})`);
    });

    // Test the admin query that should show all conversations
    console.log('\n=== ADMIN CONVERSATIONS QUERY ===');
    const [conversations] = await connection.execute(`
      SELECT DISTINCT ccc.id, ccc.user_role, ccc.updated_at,
             'Test User' as user_name,
             (SELECT message FROM customer_care_messages WHERE conversation_id = ccc.id ORDER BY sent_at DESC LIMIT 1) as last_message,
             (SELECT COUNT(*) FROM customer_care_messages WHERE conversation_id = ccc.id) as message_count
      FROM customer_care_conversations ccc
      WHERE ccc.status = 'active' AND EXISTS (
        SELECT 1 FROM customer_care_messages WHERE conversation_id = ccc.id
      )
      ORDER BY ccc.updated_at DESC
    `);
    
    console.log(`\nAdmin should see ${conversations.length} conversations:`);
    conversations.forEach(conv => {
      console.log(`- Conversation ${conv.id} (${conv.user_role}): "${conv.last_message}" (${conv.message_count} messages)`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

testCustomerCareMessages();