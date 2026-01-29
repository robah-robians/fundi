const db = require('./config/database');

async function fixCustomerCareData() {
  try {
    console.log('=== DEBUGGING CUSTOMER CARE DATA ===');
    
    // Check all conversations
    const [conversations] = await db.execute('SELECT * FROM customer_care_conversations ORDER BY id');
    console.log('\nAll conversations:');
    conversations.forEach(conv => {
      console.log(`ID: ${conv.id}, User: ${conv.user_id}, Role: ${conv.user_role}, Status: ${conv.status}`);
    });
    
    // Check all messages
    const [messages] = await db.execute('SELECT * FROM customer_care_messages ORDER BY conversation_id, sent_at');
    console.log('\nAll messages:');
    messages.forEach(msg => {
      console.log(`ID: ${msg.id}, Conv: ${msg.conversation_id}, Sender: ${msg.sender_id}, Role: ${msg.sender_role}, Message: "${msg.message}"`);
    });
    
    // Check for duplicate conversations
    const [duplicates] = await db.execute(`
      SELECT user_id, user_role, COUNT(*) as count 
      FROM customer_care_conversations 
      WHERE status = 'active'
      GROUP BY user_id, user_role 
      HAVING COUNT(*) > 1
    `);
    
    if (duplicates.length > 0) {
      console.log('\n=== FOUND DUPLICATE CONVERSATIONS ===');
      duplicates.forEach(dup => {
        console.log(`User ${dup.user_id} (${dup.user_role}) has ${dup.count} conversations`);
      });
      
      // Clean up duplicates - keep only the latest one for each user
      for (const dup of duplicates) {
        const [userConvs] = await db.execute(
          'SELECT * FROM customer_care_conversations WHERE user_id = ? AND user_role = ? AND status = "active" ORDER BY created_at DESC',
          [dup.user_id, dup.user_role]
        );
        
        // Keep the first (latest), delete the rest
        for (let i = 1; i < userConvs.length; i++) {
          console.log(`Deleting duplicate conversation ${userConvs[i].id} for user ${dup.user_id}`);
          await db.execute('DELETE FROM customer_care_messages WHERE conversation_id = ?', [userConvs[i].id]);
          await db.execute('DELETE FROM customer_care_conversations WHERE id = ?', [userConvs[i].id]);
        }
      }
    }
    
    // Check users table to verify user IDs and roles
    const [users] = await db.execute('SELECT id, role, full_name FROM users ORDER BY id');
    console.log('\nAll users:');
    users.forEach(user => {
      console.log(`ID: ${user.id}, Role: ${user.role}, Name: ${user.full_name}`);
    });
    
    console.log('\n=== CLEANUP COMPLETE ===');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit(0);
  }
}

fixCustomerCareData();