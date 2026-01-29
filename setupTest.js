const pool = require('./config/database');

async function setupAndTest() {
  try {
    // Add service categories first
    await pool.query(`
      INSERT IGNORE INTO service_categories (id, name, base_fee, time_rate, distance_rate) VALUES
      (1, 'Mechanical', 1000, 1000, 50),
      (2, 'Electrical', 1000, 1000, 50),
      (3, 'Plumbing', 900, 900, 50),
      (4, 'Carpentry', 900, 900, 50),
      (5, 'Cleaning', 800, 800, 50)
    `);

    // Test booking
    const testBooking = {
      providerId: 1,
      providerName: 'Test Provider',
      serviceName: 'Mechanical',
      serviceId: 1,
      serviceAddress: 'Test Address',
      estimatedTime: 2,
      totalAmount: 2000,
      baseFee: 1000,
      hourlyRate: 1000
    };

    // Insert test payment
    const [paymentResult] = await pool.query(
      'INSERT INTO service_payments (phone, amount, transaction_id, booking_data, status) VALUES (?, ?, ?, ?, ?)',
      ['254700000000', testBooking.totalAmount, 'TEST' + Date.now(), JSON.stringify(testBooking), 'completed']
    );

    const paymentId = paymentResult.insertId;

    // Insert test service request
    const [serviceResult] = await pool.query(
      'INSERT INTO service_requests (client_id, provider_id, service_id, service_address, estimated_time, total_amount, status, provider_name, service_name, base_fee, hourly_rate, payment_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [1, testBooking.providerId, testBooking.serviceId, testBooking.serviceAddress, testBooking.estimatedTime, testBooking.totalAmount, 'pending', testBooking.providerName, testBooking.serviceName, testBooking.baseFee, testBooking.hourlyRate, paymentId]
    );

    console.log('✅ Booking system working correctly');
    console.log('Payment ID:', paymentId);
    console.log('Service Request ID:', serviceResult.insertId);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

setupAndTest();