const pool = require('./config/database');

async function addRelationship() {
  try {
    // Add payment_id column to service_requests
    await pool.query("ALTER TABLE service_requests ADD COLUMN payment_id INT");
    
    // Add foreign key relationship
    await pool.query("ALTER TABLE service_requests ADD FOREIGN KEY (payment_id) REFERENCES service_payments(id)");
    
    console.log('✅ Relationship added between service_payments and service_requests');
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

addRelationship();