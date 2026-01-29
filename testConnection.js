const pool = require('./config/database');

async function testConnection() {
  try {
    console.log('Testing database connection...');
    
    // Test basic connection
    const [rows] = await pool.query('SELECT 1 as test');
    console.log('✅ Database connection successful');
    
    // Check if providers table exists and has data
    const [providers] = await pool.query(`
      SELECT COUNT(*) as total_providers,
             SUM(CASE WHEN verification_status = 'verified' THEN 1 ELSE 0 END) as verified_providers
      FROM providers
    `);
    
    console.log(`📊 Total providers: ${providers[0].total_providers}`);
    console.log(`✅ Verified providers: ${providers[0].verified_providers}`);
    
    // Check work_rates table
    const [workRates] = await pool.query('SELECT COUNT(*) as total_rates FROM work_rates');
    console.log(`💰 Work rates configured: ${workRates[0].total_rates}`);
    
    // Test the actual query used by getAvailableServices
    const [availableServices] = await pool.query(`
      SELECT 
        p.id,
        p.full_name,
        p.service_category,
        p.sub_service_category,
        p.area,
        p.constituency,
        p.county,
        wr.base_fee,
        wr.hourly_rate,
        COALESCE(AVG(r.rating), 0) as rating,
        COUNT(r.id) as review_count
       FROM providers p
       LEFT JOIN work_rates wr ON p.service_category = wr.service_category
       LEFT JOIN reviews r ON p.id = r.provider_id
       WHERE p.verification_status = 'verified'
       GROUP BY p.id, p.full_name, p.service_category, p.sub_service_category, p.area, p.constituency, p.county, wr.base_fee, wr.hourly_rate
       ORDER BY rating DESC, review_count DESC
    `);
    
    console.log(`🔍 Available services query returned: ${availableServices.length} results`);
    
    if (availableServices.length > 0) {
      console.log('Sample provider:', availableServices[0]);
    }
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('Full error:', error);
  } finally {
    process.exit(0);
  }
}

testConnection();