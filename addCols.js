const pool = require('./config/database');

async function addColumns() {
  try {
    await pool.query("ALTER TABLE service_requests ADD COLUMN provider_name VARCHAR(255)");
  } catch (e) {}
  
  try {
    await pool.query("ALTER TABLE service_requests ADD COLUMN service_name VARCHAR(255)");
  } catch (e) {}
  
  try {
    await pool.query("ALTER TABLE service_requests ADD COLUMN base_fee DECIMAL(10,2)");
  } catch (e) {}
  
  try {
    await pool.query("ALTER TABLE service_requests ADD COLUMN hourly_rate DECIMAL(10,2)");
  } catch (e) {}
  
  try {
    await pool.query("ALTER TABLE service_requests ADD COLUMN payment_id INT");
  } catch (e) {}
  
  console.log('Columns added');
}

addColumns();