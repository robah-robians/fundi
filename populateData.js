const pool = require('./config/database');

async function populateData() {
  try {
    // Clear and add service categories
    await pool.query("DELETE FROM service_categories");
    await pool.query(`
      INSERT INTO service_categories (id, name, base_fee, time_rate, distance_rate) VALUES
      (1, 'Mechanical', 1000, 1000, 50),
      (2, 'Electrical', 1000, 1000, 50),
      (3, 'Plumbing', 900, 900, 50),
      (4, 'Carpentry', 900, 900, 50),
      (5, 'Cleaning', 800, 800, 50)
    `);

    // Clear and add work rates
    await pool.query("DELETE FROM work_rates");
    await pool.query(`
      INSERT INTO work_rates (service_category, base_fee, hourly_rate) VALUES
      ('Mechanical', 1000, 1000),
      ('Electrical', 1000, 1000),
      ('Plumbing', 900, 900),
      ('Carpentry', 900, 900),
      ('Cleaning', 800, 800)
    `);

    console.log('✅ Data populated successfully');
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

populateData();