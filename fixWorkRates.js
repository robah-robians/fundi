const pool = require('./config/database');

async function fixWorkRates() {
  try {
    // Clear all existing work rates
    await pool.query("DELETE FROM work_rates");
    
    // Insert correct work rates for your system services
    await pool.query(
      "INSERT INTO work_rates (service_category, base_fee, hourly_rate) VALUES (?, ?, ?)",
      ['Mechanical', 1000, 1000]
    );
    
    await pool.query(
      "INSERT INTO work_rates (service_category, base_fee, hourly_rate) VALUES (?, ?, ?)",
      ['Electrical', 1000, 1000]
    );
    
    await pool.query(
      "INSERT INTO work_rates (service_category, base_fee, hourly_rate) VALUES (?, ?, ?)",
      ['Plumbing', 900, 900]
    );
    
    await pool.query(
      "INSERT INTO work_rates (service_category, base_fee, hourly_rate) VALUES (?, ?, ?)",
      ['Carpentry', 900, 900]
    );
    
    await pool.query(
      "INSERT INTO work_rates (service_category, base_fee, hourly_rate) VALUES (?, ?, ?)",
      ['Cleaning', 800, 800]
    );
    
    console.log('✅ Work rates updated correctly');
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

fixWorkRates();