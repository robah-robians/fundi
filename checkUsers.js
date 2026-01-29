const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkUsers() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== ALL USERS ===');
    const [users] = await connection.execute('SELECT * FROM users ORDER BY id');
    console.log(`Total users: ${users.length}`);
    users.forEach(user => {
      console.log(`- ID: ${user.id}, Name: ${user.full_name}, Email: ${user.email}, Role: ${user.role}`);
    });

    console.log('\n=== CUSTOMER CARE CONVERSATIONS ===');
    const [conversations] = await connection.execute('SELECT * FROM customer_care_conversations');
    conversations.forEach(conv => {
      console.log(`- Conv ID: ${conv.id}, User ID: ${conv.user_id}, Role: ${conv.user_role}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

checkUsers();