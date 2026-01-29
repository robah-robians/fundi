const mysql = require('mysql2/promise');
require('dotenv').config();

async function testCustomerCareAdmin() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== CUSTOMER CARE ADMIN TEST ===');
    
    // Check all conversations
    const [conversations] = await connection.execute('SELECT * FROM customer_care_conversations');
    console.log(`\nTotal conversations: ${conversations.length}`);
    conversations.forEach(conv => {
      console.log(`- ID: ${conv.id}, User: ${conv.user_id}, Role: ${conv.user_role}, Status: ${conv.status}`);
    });

    // Check all messages
    const [messages] = await connection.execute('SELECT * FROM customer_care_messages');
    console.log(`\nTotal messages: ${messages.length}`);
    messages.forEach(msg => {
      console.log(`- ID: ${msg.id}, Conv: ${msg.conversation_id}, Sender: ${msg.sender_id} (${msg.sender_role}), Message: "${msg.message}"`);
    });

    // Check users and providers
    const [users] = await connection.execute('SELECT id, full_name, role FROM users WHERE role = "client"');
    console.log(`\nTotal clients: ${users.length}`);
    users.forEach(user => {
      console.log(`- ID: ${user.id}, Name: ${user.full_name}, Role: ${user.role}`);
    });

    const [providers] = await connection.execute('SELECT user_id, full_name FROM provider');
    console.log(`\nTotal providers: ${providers.length}`);
    providers.forEach(provider => {
      console.log(`- User ID: ${provider.user_id}, Name: ${provider.full_name}`);
    });

    // Test admin query with correct joins
    console.log('\n=== TESTING ADMIN QUERY (FIXED) ===');
    const [adminConversations] = await connection.execute(`
      SELECT ccc.id, ccc.user_role, ccc.updated_at,
             CASE 
               WHEN ccc.user_role = 'client' THEN u.full_name
               WHEN ccc.user_role = 'provider' THEN p.full_name
               ELSE 'Unknown User'
             END as user_name,
             (SELECT message FROM customer_care_messages WHERE conversation_id = ccc.id ORDER BY sent_at DESC LIMIT 1) as last_message
      FROM customer_care_conversations ccc
      LEFT JOIN users u ON ccc.user_id = u.id AND ccc.user_role = 'client'
      LEFT JOIN provider p ON ccc.user_id = p.user_id AND ccc.user_role = 'provider'
      WHERE ccc.status = 'active'
      ORDER BY ccc.updated_at DESC
    `);
    
    console.log(`Fixed admin query returned ${adminConversations.length} conversations:`);
    adminConversations.forEach(conv => {
      console.log(`- ${conv.user_name} (${conv.user_role}): "${conv.last_message || 'No messages'}"`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

testCustomerCareAdmin();