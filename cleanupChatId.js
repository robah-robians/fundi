const pool = require('./config/database');

async function cleanupChatId() {
  let connection;
  
  try {
    connection = await pool.getConnection();
    
    console.log('Dropping foreign key constraint for chat_id...');
    await connection.query('ALTER TABLE messages DROP FOREIGN KEY messages_ibfk_1');
    
    console.log('Removing chat_id column...');
    await connection.query('ALTER TABLE messages DROP COLUMN chat_id');
    
    console.log('✅ chat_id column and constraint removed successfully');
    
  } catch (error) {
    console.error('❌ Error cleaning up chat_id:', error);
  } finally {
    if (connection) connection.release();
    process.exit(0);
  }
}

cleanupChatId();