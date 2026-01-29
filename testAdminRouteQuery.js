const mysql = require('mysql2/promise');
require('dotenv').config();

async function testAdminRoute() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== TESTING ADMIN ROUTE QUERY DIRECTLY ===');
    
    // This is the EXACT query from the admin route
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
    
    console.log(`\\nQuery returned ${conversations.length} conversations:`);
    console.log('Raw result:', JSON.stringify(conversations, null, 2));
    
    conversations.forEach((conv, index) => {
      console.log(`${index + 1}. ID: ${conv.id}, Name: ${conv.user_name}, Role: ${conv.user_role}, Message: "${conv.last_message}"`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

testAdminRoute();