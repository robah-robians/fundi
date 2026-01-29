const pool = require('./config/database');

async function syncProviderWallets() {
  try {
    console.log('🔄 Syncing provider wallets...');
    
    // Create wallet entries for all providers who don't have one
    await pool.query(`
      INSERT INTO provider_wallets (provider_id, balance)
      SELECT id, 0 
      FROM providers 
      WHERE id NOT IN (SELECT provider_id FROM provider_wallets)
    `);
    
    // Recalculate balances based on completed payments
    await pool.query(`
      UPDATE provider_wallets pw
      SET balance = (
        SELECT COALESCE(SUM(p.provider_amount), 0)
        FROM payments p
        JOIN service_requests sr ON p.service_request_id = sr.id
        WHERE sr.provider_id = pw.provider_id
        AND p.payment_status = 'completed'
      )
    `);
    
    console.log('✅ Provider wallets synced successfully');
    
    // Show current wallet balances
    const [wallets] = await pool.query(`
      SELECT pw.provider_id, pr.full_name, pw.balance,
             (SELECT COUNT(*) FROM service_requests sr 
              WHERE sr.provider_id = pw.provider_id AND sr.status = 'completed') as completed_jobs
      FROM provider_wallets pw
      JOIN providers pr ON pw.provider_id = pr.id
      ORDER BY pw.balance DESC
    `);
    
    console.log('\n📊 Current wallet balances:');
    wallets.forEach(wallet => {
      console.log(`${wallet.full_name}: KES ${wallet.balance} (${wallet.completed_jobs} completed jobs)`);
    });
    
  } catch (error) {
    console.error('❌ Error syncing wallets:', error);
  } finally {
    process.exit(0);
  }
}

syncProviderWallets();