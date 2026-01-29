const pool = require('./config/database');

async function fixChatIdColumn() {
  let connection;
  
  try {
    connection = await pool.getConnection();
    
    // Check if booking_id column exists
    const [columns] = await connection.query(
      "SHOW COLUMNS FROM messages LIKE 'booking_id'"
    );
    
    if (columns.length === 0) {
      console.log('Adding booking_id column to messages table...');
      
      // Add booking_id column
      await connection.query(`
        ALTER TABLE messages 
        ADD COLUMN booking_id INT AFTER chat_id,
        ADD INDEX idx_booking_id (booking_id)
      `);
      
      console.log('✅ booking_id column added successfully');
    } else {
      console.log('✅ booking_id column already exists');
    }
    
    // Make chat_id nullable since we're using booking_id now
    await connection.query(`
      ALTER TABLE messages 
      MODIFY COLUMN chat_id INT NULL
    `);
    
    console.log('✅ chat_id column made nullable');
    
  } catch (error) {
    console.error('❌ Error fixing chat_id column:', error);
  } finally {
    if (connection) connection.release();
    process.exit(0);
  }
}

fixChatIdColumn();