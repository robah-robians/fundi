const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkProviderTables() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });

  try {
    console.log('=== ALL TABLES IN DATABASE ===');
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('Available tables:');
    tables.forEach(table => {
      const tableName = Object.values(table)[0];
      console.log(`- ${tableName}`);
    });

    // Look for provider-related tables
    console.log('\n=== PROVIDER-RELATED TABLES ===');
    const providerTables = tables.filter(table => {
      const tableName = Object.values(table)[0].toLowerCase();
      return tableName.includes('provider');
    });
    
    if (providerTables.length > 0) {
      for (const table of providerTables) {
        const tableName = Object.values(table)[0];
        console.log(`\n--- ${tableName} ---`);
        const [columns] = await connection.execute(`DESCRIBE ${tableName}`);
        columns.forEach(col => {
          console.log(`  ${col.Field} (${col.Type})`);
        });
        
        // Show sample data
        const [data] = await connection.execute(`SELECT * FROM ${tableName} LIMIT 3`);
        if (data.length > 0) {
          console.log('Sample data:');
          data.forEach((row, index) => {
            console.log(`  Row ${index + 1}:`, row);
          });
        }
      }
    } else {
      console.log('No provider-related tables found');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await connection.end();
  }
}

checkProviderTables();