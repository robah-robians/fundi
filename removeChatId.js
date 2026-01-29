const pool = require('./config/database');

async function removeUnusedChatId() {
  let connection;
  
  try {
    connection = await pool.getConnection();
    
    console.log('Removing unused chat_id column from messages table...');
    await connection.query('ALTER TABLE messages DROP COLUMN chat_id');
    
    console.log('✅ chat_id column removed successfully');
    
  } catch (error) {
    console.error('❌ Error removing chat_id column:', error);
  } finally {
    if (connection) connection.release();
    process.exit(0);
  }
}

removeUnusedChatId();