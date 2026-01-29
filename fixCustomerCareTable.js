const mysql = require('mysql2/promise');

const fixCustomerCareTable = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smartservice'
  });

  try {
    console.log('Fixing customer_care_messages table...');
    
    // 1. Update sender_role enum to include 'support'
    await connection.execute(`
      ALTER TABLE customer_care_messages 
      MODIFY COLUMN sender_role ENUM('client', 'provider', 'admin', 'support') NOT NULL
    `);
    console.log('✅ Updated sender_role enum');
    
    // 2. Change sender_id from varchar to int and allow NULL
    await connection.execute(`
      ALTER TABLE customer_care_messages 
      MODIFY COLUMN sender_id INT NULL
    `);
    console.log('✅ Updated sender_id column type');
    
    // 3. Add foreign key constraint for conversation_id
    await connection.execute(`
      ALTER TABLE customer_care_messages 
      ADD CONSTRAINT fk_conversation_id 
      FOREIGN KEY (conversation_id) REFERENCES customer_care_conversations(id) ON DELETE CASCADE
    `);
    console.log('✅ Added conversation_id foreign key');
    
    // 4. Add foreign key constraint for sender_id (with NULL allowed)
    await connection.execute(`
      ALTER TABLE customer_care_messages 
      ADD CONSTRAINT fk_sender_id 
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL
    `);
    console.log('✅ Added sender_id foreign key');
    
    console.log('✅ customer_care_messages table fixed successfully');
  } catch (error) {
    console.error('❌ Error fixing customer_care_messages table:', error);
  } finally {
    await connection.end();
  }
};

if (require.main === module) {
  require('dotenv').config();
  fixCustomerCareTable();
}

module.exports = fixCustomerCareTable;