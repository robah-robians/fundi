const fetch = require('node-fetch');

async function testServer() {
  try {
    console.log('Testing server connection...');
    const response = await fetch('http://localhost:5000/');
    const data = await response.json();
    console.log('✅ Server is running:', data);
    
    // Test the bookings endpoint
    console.log('\nTesting bookings endpoint (should fail without auth)...');
    const bookingsResponse = await fetch('http://localhost:5000/api/services/client/bookings');
    console.log('Status:', bookingsResponse.status);
    const bookingsData = await bookingsResponse.json();
    console.log('Response:', bookingsData);
    
  } catch (error) {
    console.error('❌ Server connection failed:', error.message);
    console.log('\nTo start the server:');
    console.log('1. cd backend');
    console.log('2. npm start');
  }
}

testServer();