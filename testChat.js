const pool = require('./config/database');

async function testChatEndpoint() {
  try {
    // Test the query directly
    const query = `SELECT 
       sr.id as booking_id,
       sr.service_address,
       sr.service_name,
       'Client' as client_name,
       sr.created_at as last_message_at,
       'No messages yet' as last_message
     FROM service_requests sr
     WHERE sr.provider_id = ?
       AND sr.status IN ('accepted', 'ongoing', 'completed')
     ORDER BY sr.created_at DESC`;
    
    // Test with a sample provider ID (replace with actual ID)
    const [result] = await pool.query(query, [1]);
    console.log('Query result:', result);
    
    // Also test if there are any service requests at all
    const [allRequests] = await pool.query('SELECT * FROM service_requests LIMIT 5');
    console.log('Sample service requests:', allRequests);
    
  } catch (error) {
    console.error('Test error:', error);
  }
  process.exit(0);
}

testChatEndpoint();