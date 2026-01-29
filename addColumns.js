const pool = require('./config/database');

async function addBookingColumns() {
  try {
    // Check and add columns one by one
    try {
      await pool.query("ALTER TABLE service_requests ADD COLUMN provider_name VARCHAR(255)");
      console.log('✅ Added provider_name column');
    } catch (error) {
      if (!error.message.includes('Duplicate column name')) {
        throw error;
      }
    }
    
    try {
      await pool.query("ALTER TABLE service_requests ADD COLUMN service_name VARCHAR(255)");
      console.log('✅ Added service_name column');
    } catch (error) {
      if (!error.message.includes('Duplicate column name')) {
        throw error;
      }
    }
    
    try {
      await pool.query("ALTER TABLE service_requests ADD COLUMN base_fee DECIMAL(10,2)");
      console.log('✅ Added base_fee column');
    } catch (error) {
      if (!error.message.includes('Duplicate column name')) {
        throw error;
      }
    }
    
    try {
      await pool.query("ALTER TABLE service_requests ADD COLUMN hourly_rate DECIMAL(10,2)");
      console.log('✅ Added hourly_rate column');
    } catch (error) {
      if (!error.message.includes('Duplicate column name')) {
        throw error;
      }
    }
    
    console.log('✅ All booking data columns processed');
  } catch (error) {
    console.error('❌ Error adding columns:', error);
  }
}

addBookingColumns();