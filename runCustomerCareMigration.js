const mysql = require('mysql2');
require('dotenv').config();

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3307,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'smartservice'
});

const queries = [
  `CREATE TABLE IF NOT EXISTS customer_care_conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    user_role ENUM('client', 'provider') NOT NULL,
    status ENUM('active', 'closed') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )`,
  
  `CREATE TABLE IF NOT EXISTS customer_care_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    sender_id VARCHAR(36) NOT NULL,
    sender_role ENUM('client', 'provider', 'admin') NOT NULL,
    message TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`
];

connection.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  
  console.log('Connected to database');
  
  queries.forEach((query, index) => {
    connection.query(query, (err, results) => {
      if (err) {
        console.error(`Query ${index + 1} failed:`, err);
      } else {
        console.log(`Query ${index + 1} executed successfully`);
      }
      
      if (index === queries.length - 1) {
        connection.end();
        console.log('Customer care tables created successfully');
      }
    });
  });
});