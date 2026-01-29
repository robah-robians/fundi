const mysql = require('mysql2/promise');
require('dotenv').config();

async function testFinalQuery() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== FINAL ADMIN QUERY TEST ===');
    
    // Test the corrected admin query
    const [conversations] = await connection.execute(`
      SELECT ccc.id, ccc.user_role, ccc.updated_at,
             CASE 
               WHEN ccc.user_role = 'client' THEN u.full_name
               WHEN ccc.user_role = 'provider' THEN p.full_name
               ELSE 'Unknown User'
             END as user_name,
             (SELECT message FROM customer_care_messages WHERE conversation_id = ccc.id ORDER BY sent_at DESC LIMIT 1) as last_message,
             (SELECT COUNT(*) FROM customer_care_messages WHERE conversation_id = ccc.id AND sender_role != 'admin') as unread_count
      FROM customer_care_conversations ccc
      LEFT JOIN users u ON ccc.user_id = u.id AND ccc.user_role = 'client'
      LEFT JOIN providers p ON ccc.user_id = p.id AND ccc.user_role = 'provider'
      WHERE ccc.status = 'active' AND EXISTS (
        SELECT 1 FROM customer_care_messages WHERE conversation_id = ccc.id
      )
      ORDER BY ccc.updated_at DESC
    `);
    
    console.log(`\nAdmin should see ${conversations.length} conversations:`);
    conversations.forEach(conv => {
      console.log(`- ${conv.user_name} (${conv.user_role}): "${conv.last_message}" (${conv.unread_count} unread)`);
    });

    // Also test message loading for each conversation
    for (const conv of conversations) {
      console.log(`\n=== MESSAGES FOR CONVERSATION ${conv.id} (${conv.user_name}) ===`);
      const [messages] = await connection.execute(`
        SELECT ccm.*, 
               CASE 
                 WHEN ccm.sender_role = 'client' THEN u.full_name
                 WHEN ccm.sender_role = 'provider' THEN p.full_name
                 WHEN ccm.sender_role = 'admin' THEN 'Admin'
                 ELSE 'Unknown'
               END as sender_name
        FROM customer_care_messages ccm
        LEFT JOIN users u ON ccm.sender_id = u.id AND ccm.sender_role = 'client'
        LEFT JOIN providers p ON ccm.sender_id = p.id AND ccm.sender_role = 'provider'
        WHERE ccm.conversation_id = ?
        ORDER BY ccm.sent_at ASC
        LIMIT 3
      `, [conv.id]);
      
      console.log(`First 3 messages (of ${messages.length}):`);
      messages.forEach(msg => {
        console.log(`  [${msg.sender_name}]: ${msg.message}`);
      });
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

testFinalQuery();