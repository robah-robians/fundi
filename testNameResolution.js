const mysql = require('mysql2/promise');
require('dotenv').config();

async function testNameResolution() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== NAME RESOLUTION TEST ===');
    
    // Check what's in the conversations table
    const [conversations] = await connection.execute('SELECT * FROM customer_care_conversations');
    console.log('\nConversations:');
    conversations.forEach(conv => {
      console.log(`- Conv ${conv.id}: User ${conv.user_id} (${conv.user_role})`);
    });

    // Check users table
    console.log('\n=== USERS TABLE ===');
    const [users] = await connection.execute('SELECT id, full_name, role FROM users');
    users.forEach(user => {
      console.log(`- User ${user.id}: ${user.full_name} (${user.role})`);
    });

    // Check provider table structure
    console.log('\n=== PROVIDER TABLE STRUCTURE ===');
    const [providerColumns] = await connection.execute('DESCRIBE provider');
    console.log('Provider table columns:');
    providerColumns.forEach(col => {
      console.log(`- ${col.Field} (${col.Type})`);
    });

    // Check provider table data
    console.log('\n=== PROVIDER TABLE DATA ===');
    const [providers] = await connection.execute('SELECT * FROM provider LIMIT 5');
    providers.forEach(provider => {
      console.log('Provider:', provider);
    });

    // Test the actual admin query
    console.log('\n=== TESTING ACTUAL ADMIN QUERY ===');
    const [adminResult] = await connection.execute(`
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
      WHERE ccc.status = 'active' AND EXISTS (
        SELECT 1 FROM customer_care_messages WHERE conversation_id = ccc.id
      )
      ORDER BY ccc.updated_at DESC
    `);
    
    console.log(`\nAdmin query result (${adminResult.length} conversations):`);
    adminResult.forEach(conv => {
      console.log(`- ${conv.user_name} (${conv.user_role}): "${conv.last_message}"`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

testNameResolution();