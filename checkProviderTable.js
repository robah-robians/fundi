const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkProviderTable() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== PROVIDER_PROFILES TABLE STRUCTURE ===');
    const [columns] = await connection.execute('DESCRIBE provider_profiles');
    console.log('Columns:');
    columns.forEach(col => {
      console.log(`- ${col.Field} (${col.Type})`);
    });

    console.log('\n=== SAMPLE PROVIDER DATA ===');
    const [providers] = await connection.execute('SELECT * FROM provider_profiles LIMIT 3');
    console.log(`Found ${providers.length} providers:`);
    providers.forEach(provider => {
      console.log('Provider:', provider);
    });

    console.log('\n=== USERS TABLE FOR PROVIDERS ===');
    const [users] = await connection.execute('SELECT * FROM users WHERE role = "provider" LIMIT 3');
    console.log(`Found ${users.length} provider users:`);
    users.forEach(user => {
      console.log('User:', user);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

checkProviderTable();