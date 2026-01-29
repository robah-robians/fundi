const mysql = require('mysql2/promise');

const checkTableStructure = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smartservice'
  });

  try {
    console.log('Checking customer_care_messages table structure...');
    
    // Show table structure
    const [columns] = await connection.execute('DESCRIBE customer_care_messages');
    console.log('Table columns:', columns);
    
    // Show foreign key constraints
    const [constraints] = await connection.execute(`
      SELECT 
        CONSTRAINT_NAME,
        COLUMN_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
      WHERE TABLE_SCHEMA = 'smartservice' 
      AND TABLE_NAME = 'customer_care_messages'
      AND REFERENCED_TABLE_NAME IS NOT NULL
    `);
    console.log('Foreign key constraints:', constraints);
    
  } catch (error) {
    console.error('❌ Error checking table structure:', error);
  } finally {
    await connection.end();
  }
};

if (require.main === module) {
  require('dotenv').config();
  checkTableStructure();
}

module.exports = checkTableStructure;