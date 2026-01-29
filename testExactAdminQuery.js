const mysql = require('mysql2/promise');
require('dotenv').config();

async function testExactAdminQuery() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== TESTING EXACT ADMIN QUERY ===');
    
    // This is the exact query from adminRoutes.js
    const [result] = await connection.execute(`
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
    
    console.log(`Query returned ${result.length} conversations:`);
    result.forEach((conv, index) => {
      console.log(`${index + 1}. ${conv.user_name} (${conv.user_role}): "${conv.last_message}" (${conv.unread_count} unread)`);
    });

    // Also check messages for each conversation
    console.log('\n=== MESSAGES PER CONVERSATION ===');
    for (const conv of result) {
      const [messages] = await connection.execute(
        'SELECT COUNT(*) as count FROM customer_care_messages WHERE conversation_id = ?',
        [conv.id]
      );
      console.log(`Conversation ${conv.id} (${conv.user_name}): ${messages[0].count} messages`);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

testExactAdminQuery();