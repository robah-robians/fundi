const pool = require('./config/database');

async function testCustomerCare() {
  try {
    // Test if tables exist
    console.log('Testing customer care tables...');
    
    // Check if conversations table exists
    try {
      const [conversations] = await pool.execute('SELECT * FROM customer_care_conversations LIMIT 1');
      console.log('✅ customer_care_conversations table exists');
    } catch (error) {
      console.log('❌ customer_care_conversations table missing, creating...');
      await pool.execute(`
        CREATE TABLE customer_care_conversations (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          user_role ENUM('client', 'provider') NOT NULL,
          status ENUM('active', 'closed') DEFAULT 'active',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
      console.log('✅ customer_care_conversations table created');
    }
    
    // Check if messages table exists
    try {
      const [messages] = await pool.execute('SELECT * FROM customer_care_messages LIMIT 1');
      console.log('✅ customer_care_messages table exists');
    } catch (error) {
      console.log('❌ customer_care_messages table missing, creating...');
      await pool.execute(`
        CREATE TABLE customer_care_messages (
          id INT AUTO_INCREMENT PRIMARY KEY,
          conversation_id INT NOT NULL,
          sender_id INT NOT NULL,
          sender_role ENUM('client', 'provider', 'admin') NOT NULL,
          message TEXT NOT NULL,
          sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (conversation_id) REFERENCES customer_care_conversations(id) ON DELETE CASCADE,
          FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
      console.log('✅ customer_care_messages table created');
    }
    
    console.log('Customer care tables test completed');
    process.exit(0);
  } catch (error) {
    console.error('Error testing customer care:', error);
    process.exit(1);
  }
}

testCustomerCare();