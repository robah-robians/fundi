const mysql = require('mysql2/promise');

const addForeignKeyConstraint = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smartservice'
  });

  try {
    console.log('Adding foreign key constraint to customer_care_messages...');
    
    // Add the foreign key constraint for sender_id
    await connection.execute(`
      ALTER TABLE customer_care_messages 
      ADD CONSTRAINT fk_sender_id 
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE SET NULL
    `);
    console.log('✅ Added sender_id foreign key constraint');
    
    console.log('✅ Foreign key constraint added successfully');
  } catch (error) {
    console.error('❌ Error adding foreign key constraint:', error);
  } finally {
    await connection.end();
  }
};

if (require.main === module) {
  require('dotenv').config();
  addForeignKeyConstraint();
}

module.exports = addForeignKeyConstraint;