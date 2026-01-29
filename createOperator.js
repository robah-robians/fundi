const bcrypt = require('bcryptjs');
const db = require('./config/database');

async function createCustomerOperator() {
  try {
    const hashedPassword = await bcrypt.hash('operator123', 10);
    
    const [result] = await db.execute(
      'INSERT INTO users (role, full_name, email, phone, password_hash) VALUES (?, ?, ?, ?, ?)',
      ['support', 'Customer Operator', 'operator@fundipro.com', '0700000001', hashedPassword]
    );
    
    console.log('✅ Customer operator created successfully!');
    console.log('Email: operator@fundipro.com');
    console.log('Password: operator123');
    console.log('User ID:', result.insertId);
    
    process.exit(0);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('⚠️  Customer operator already exists');
    } else {
      console.error('❌ Error creating customer operator:', error.message);
    }
    process.exit(1);
  }
}

createCustomerOperator();