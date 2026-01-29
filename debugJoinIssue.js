const mysql = require('mysql2/promise');
require('dotenv').config();

async function debugJoinIssue() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== DEBUGGING JOIN ISSUE ===');
    
    // Check conversations table
    console.log('\n1. Customer Care Conversations:');
    const [conversations] = await connection.execute('SELECT * FROM customer_care_conversations');
    conversations.forEach(conv => {
      console.log(`- Conv ${conv.id}: user_id=${conv.user_id}, role=${conv.user_role}`);
    });

    // Check providers table
    console.log('\n2. Providers table:');
    const [providers] = await connection.execute('SELECT id, full_name FROM providers');
    providers.forEach(provider => {
      console.log(`- Provider id=${provider.id}, name=${provider.full_name}`);
    });

    // Check users table
    console.log('\n3. Users table:');
    const [users] = await connection.execute('SELECT id, full_name, role FROM users');
    users.forEach(user => {
      console.log(`- User id=${user.id}, name=${user.full_name}, role=${user.role}`);
    });

    // Test the problematic JOIN
    console.log('\n4. Testing the admin query step by step:');
    
    // Step 1: Basic conversations
    const [step1] = await connection.execute(`
      SELECT ccc.id, ccc.user_id, ccc.user_role 
      FROM customer_care_conversations ccc 
      WHERE ccc.status = 'active'
    `);
    console.log('Step 1 - Basic conversations:', step1.length);
    step1.forEach(conv => {
      console.log(`  Conv ${conv.id}: user_id=${conv.user_id}, role=${conv.user_role}`);
    });

    // Step 2: JOIN with users (clients)
    const [step2] = await connection.execute(`
      SELECT ccc.id, ccc.user_id, ccc.user_role, u.full_name as client_name
      FROM customer_care_conversations ccc
      LEFT JOIN users u ON ccc.user_id = u.id AND ccc.user_role = 'client'
      WHERE ccc.status = 'active'
    `);
    console.log('\nStep 2 - With users JOIN:');
    step2.forEach(conv => {
      console.log(`  Conv ${conv.id}: user_id=${conv.user_id}, role=${conv.user_role}, client_name=${conv.client_name}`);
    });

    // Step 3: JOIN with providers
    const [step3] = await connection.execute(`
      SELECT ccc.id, ccc.user_id, ccc.user_role, p.full_name as provider_name
      FROM customer_care_conversations ccc
      LEFT JOIN providers p ON ccc.user_id = p.id AND ccc.user_role = 'provider'
      WHERE ccc.status = 'active'
    `);
    console.log('\nStep 3 - With providers JOIN:');
    step3.forEach(conv => {
      console.log(`  Conv ${conv.id}: user_id=${conv.user_id}, role=${conv.user_role}, provider_name=${conv.provider_name}`);
    });

    // Step 4: Full query
    const [step4] = await connection.execute(`
      SELECT ccc.id, ccc.user_role, ccc.updated_at,
             CASE 
               WHEN ccc.user_role = 'client' THEN u.full_name
               WHEN ccc.user_role = 'provider' THEN p.full_name
               ELSE 'Unknown User'
             END as user_name
      FROM customer_care_conversations ccc
      LEFT JOIN users u ON ccc.user_id = u.id AND ccc.user_role = 'client'
      LEFT JOIN providers p ON ccc.user_id = p.id AND ccc.user_role = 'provider'
      WHERE ccc.status = 'active'
      ORDER BY ccc.updated_at DESC
    `);
    console.log('\nStep 4 - Full query result:');
    step4.forEach(conv => {
      console.log(`  Conv ${conv.id}: role=${conv.user_role}, name=${conv.user_name}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

debugJoinIssue();