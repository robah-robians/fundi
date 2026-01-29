const pool = require('./config/database');

async function fixMessagesTable() {
  let connection;
  
  try {
    connection = await pool.getConnection();
    
    // Drop the old messages table and recreate with proper structure
    console.log('Dropping old messages table...');
    await connection.query('DROP TABLE IF EXISTS messages');
    
    console.log('Creating new messages table with booking_id...');
    await connection.query(`
      CREATE TABLE messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        booking_id INT NOT NULL,
        sender_id INT NOT NULL,
        message TEXT NOT NULL,
        sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (booking_id) REFERENCES service_requests(id) ON DELETE CASCADE,
        FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    console.log('✅ Messages table recreated successfully with booking_id');
    
  } catch (error) {
    console.error('❌ Error fixing messages table:', error);
  } finally {
    if (connection) connection.release();
    process.exit(0);
  }
}

fixMessagesTable();