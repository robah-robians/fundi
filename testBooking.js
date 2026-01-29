const pool = require('./config/database');

async function testBooking() {
  try {
    // Test data
    const testBooking = {
      providerId: 1,
      providerName: 'Test Provider',
      serviceName: 'Test Service',
      serviceId: 1,
      serviceAddress: 'Test Address',
      estimatedTime: 2,
      totalAmount: 1500,
      baseFee: 1000,
      hourlyRate: 500
    };

    // Insert test payment
    const [paymentResult] = await pool.query(
      'INSERT INTO service_payments (phone, amount, transaction_id, booking_data, status) VALUES (?, ?, ?, ?, ?)',
      ['254700000000', testBooking.totalAmount, 'TEST123', JSON.stringify(testBooking), 'completed']
    );

    const paymentId = paymentResult.insertId;

    // Insert test service request
    const [serviceResult] = await pool.query(
      'INSERT INTO service_requests (client_id, provider_id, service_id, service_address, estimated_time, total_amount, status, provider_name, service_name, base_fee, hourly_rate, payment_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [1, testBooking.providerId, testBooking.serviceId, testBooking.serviceAddress, testBooking.estimatedTime, testBooking.totalAmount, 'pending', testBooking.providerName, testBooking.serviceName, testBooking.baseFee, testBooking.hourlyRate, paymentId]
    );

    console.log('✅ Test booking created successfully');
    console.log('Payment ID:', paymentId);
    console.log('Service Request ID:', serviceResult.insertId);
    
    // Verify data exists
    const [payments] = await pool.query('SELECT * FROM service_payments WHERE id = ?', [paymentId]);
    const [requests] = await pool.query('SELECT * FROM service_requests WHERE payment_id = ?', [paymentId]);
    
    console.log('Payment record:', payments[0] ? 'Found' : 'Not found');
    console.log('Service request record:', requests[0] ? 'Found' : 'Not found');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testBooking();