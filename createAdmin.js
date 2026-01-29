const bcrypt = require('bcryptjs');
const pool = require('./config/database');

async function createAdmin() {
  try {
    const email = 'admin@fundipro.com';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (role, full_name, email, phone, password_hash) VALUES (?, ?, ?, ?, ?)',
      ['admin', 'Admin User', email, '0700000000', hashedPassword]
    );

    console.log('Admin user created successfully!');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('User ID:', result.insertId);
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error.message);
    process.exit(1);
  }
}

createAdmin();
