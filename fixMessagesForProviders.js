const pool = require('./config/database');

async function fixMessagesForProviders() {
  let connection;
  
  try {
    connection = await pool.getConnection();
    
    console.log('Adding provider_id column and sender_type to messages table...');
    
    // Add provider_id and sender_type columns
    await connection.query(`
      ALTER TABLE messages 
      ADD COLUMN provider_id INT NULL AFTER sender_id,
      ADD COLUMN sender_type ENUM('user', 'provider') NOT NULL DEFAULT 'user' AFTER provider_id,
      ADD FOREIGN KEY (provider_id) REFERENCES providers(id) ON DELETE CASCADE
    `);
    
    // Make sender_id nullable since we'll use either sender_id OR provider_id
    await connection.query(`
      ALTER TABLE messages 
      MODIFY COLUMN sender_id INT NULL
    `);
    
    console.log('✅ Messages table updated to support both users and providers');
    
  } catch (error) {
    console.error('❌ Error updating messages table:', error);
  } finally {
    if (connection) connection.release();
    process.exit(0);
  }
}

fixMessagesForProviders();