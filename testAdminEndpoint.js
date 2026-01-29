const fetch = require('node-fetch');

async function testAdminEndpoint() {
  try {
    // First get admin token (you'll need to replace with actual admin credentials)
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@fundipro.com',
        password: 'admin123'
      })
    });

    if (!loginResponse.ok) {
      console.log('Admin login failed, trying to create admin user...');
      // Try with a different admin email that might exist
      const altLoginResponse = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@gmail.com',
          password: 'admin123'
        })
      });
      
      if (!altLoginResponse.ok) {
        console.log('No admin user found. Please create one first.');
        return;
      }
      
      const altLoginData = await altLoginResponse.json();
      console.log('Admin login successful with alt email');
      
      // Test the conversations endpoint
      const conversationsResponse = await fetch('http://localhost:5000/api/admin/customercare/conversations', {
        headers: { 'Authorization': `Bearer ${altLoginData.token}` }
      });
      
      console.log('Conversations response status:', conversationsResponse.status);
      const conversations = await conversationsResponse.json();
      console.log('Conversations:', JSON.stringify(conversations, null, 2));
      return;
    }

    const loginData = await loginResponse.json();
    console.log('Admin login successful');

    // Test the conversations endpoint
    const conversationsResponse = await fetch('http://localhost:5000/api/admin/customercare/conversations', {
      headers: { 'Authorization': `Bearer ${loginData.token}` }
    });

    console.log('Conversations response status:', conversationsResponse.status);
    
    if (conversationsResponse.ok) {
      const conversations = await conversationsResponse.json();
      console.log('Conversations returned:', conversations.length);
      conversations.forEach((conv, index) => {
        console.log(`${index + 1}. ${conv.user_name} (${conv.user_role}): "${conv.last_message}"`);
      });
    } else {
      const errorText = await conversationsResponse.text();
      console.log('Error response:', errorText);
    }

  } catch (error) {
    console.error('Test error:', error);
  }
}

testAdminEndpoint();