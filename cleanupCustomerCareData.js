const mysql = require('mysql2/promise');

const cleanupCustomerCareData = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smartservice'
  });

  try {
    console.log('Cleaning up customer_care_messages data...');
    
    // Check current data
    const [messages] = await connection.execute('SELECT * FROM customer_care_messages');
    console.log('Current messages:', messages);
    
    // Set sender_id to NULL for support messages or invalid IDs
    await connection.execute(`
      UPDATE customer_care_messages 
      SET sender_id = NULL 
      WHERE sender_role = 'support' 
      OR sender_id NOT IN (SELECT id FROM users)
      OR sender_id = 'support-desk'
    `);
    console.log('✅ Cleaned up invalid sender_id values');
    
    // Now add the foreign key constraint
    await connection.execute(`
      ALTER TABLE customer_care_messages 
      ADD CONSTRAINT fk_sender_id 
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL
    `);
    console.log('✅ Added sender_id foreign key constraint');
    
    console.log('✅ Data cleanup completed successfully');
  } catch (error) {
    console.error('❌ Error cleaning up data:', error);
  } finally {
    await connection.end();
  }
};

if (require.main === module) {
  require('dotenv').config();
  cleanupCustomerCareData();
}

module.exports = cleanupCustomerCareData;