const pool = require('./config/database');

async function cleanupSampleData() {
  try {
    // Remove ALL sample data that was added
    await pool.query("DELETE FROM providers WHERE full_name IN ('John Mwangi', 'Mary Wanjiku', 'Peter Kiprotich')");
    await pool.query("DELETE FROM providers WHERE email IN ('john@example.com', 'mary@example.com', 'peter@example.com')");
    await pool.query("DELETE FROM provider_wallets WHERE provider_id IN (1, 2, 3)");
    
    // Remove ALL work_rates entries that were added as sample data
    await pool.query("DELETE FROM work_rates");
    
    // Remove ALL service_categories that were added as sample data
    await pool.query("DELETE FROM service_categories WHERE id IN (1, 2, 3, 4, 5)");
    
    await pool.query("DELETE FROM users WHERE email IN ('client@demo.com', 'john@example.com', 'mary@example.com', 'peter@example.com')");
    
    console.log('✅ All sample data cleaned up successfully');
  } catch (error) {
    console.error('❌ Error cleaning up data:', error);
  }
}

cleanupSampleData();