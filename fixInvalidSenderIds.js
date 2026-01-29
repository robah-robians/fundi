const mysql = require('mysql2/promise');

const fixInvalidSenderIds = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smartservice'
  });

  try {
    console.log('Finding invalid sender_id values...');
    
    // Find messages with sender_id that don't exist in users table
    const [invalidMessages] = await connection.execute(`
      SELECT ccm.id, ccm.sender_id, ccm.sender_role 
      FROM customer_care_messages ccm
      LEFT JOIN users u ON ccm.sender_id = u.id
      WHERE u.id IS NULL
    `);
    
    console.log('Invalid messages:', invalidMessages);
    
    if (invalidMessages.length > 0) {
      // Set invalid sender_id values to NULL
      await connection.execute(`
        UPDATE customer_care_messages ccm
        LEFT JOIN users u ON ccm.sender_id = u.id
        SET ccm.sender_id = NULL
        WHERE u.id IS NULL
      `);
      console.log('✅ Fixed invalid sender_id values');
    }
    
    // Now add the foreign key constraint
    await connection.execute(`
      ALTER TABLE customer_care_messages 
      ADD CONSTRAINT fk_sender_id 
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL
    `);
    console.log('✅ Added sender_id foreign key constraint');
    
    console.log('✅ All fixes completed successfully');
  } catch (error) {
    console.error('❌ Error fixing sender_id values:', error);
  } finally {
    await connection.end();
  }
};

if (require.main === module) {
  require('dotenv').config();
  fixInvalidSenderIds();
}

module.exports = fixInvalidSenderIds;