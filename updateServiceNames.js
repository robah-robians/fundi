const pool = require('./config/database');

// Service mapping from subcategory-helper.js
const SERVICES_MAP = {
  'mech-001-1': 'Car Repair & Maintenance',
  'mech-001-2': 'Engine Diagnostics',
  'mech-001-3': 'Brake System Repair',
  'mech-001-4': 'Transmission Service',
  'mech-001-5': 'Motorcycle Repair',
  'mech-001-6': 'Suspension & Alignment',
  'elec-001-1': 'Wiring Installation',
  'elec-001-2': 'Lighting Installation',
  'elec-001-3': 'Circuit Breaker Repair',
  'elec-001-4': 'Electrical Fault Diagnosis',
  'elec-001-5': 'Solar Panel Installation',
  'elec-001-6': 'Generator Installation',
  'clean-001-1': 'House Cleaning',
  'clean-001-2': 'Office Cleaning',
  'clean-001-3': 'Deep Cleaning',
  'clean-001-4': 'Carpet Cleaning',
  'clean-001-5': 'Window Cleaning',
  'clean-001-6': 'Post-Construction Cleaning',
  'plumb-001-1': 'Pipe Repair & Installation',
  'plumb-001-2': 'Drain Cleaning',
  'plumb-001-3': 'Tap & Faucet Repair',
  'plumb-001-4': 'Water Tank Installation',
  'plumb-001-5': 'Toilet Repair & Installation',
  'plumb-001-6': 'Leak Detection & Repair',
  'carp-001-1': 'Furniture Making',
  'carp-001-2': 'Door & Window Installation',
  'carp-001-3': 'Cabinet Making',
  'carp-001-4': 'Wood Flooring',
  'carp-001-5': 'Shelving & Storage',
  'carp-001-6': 'Roof Repair & Installation'
};

function formatSubcategories(subcategoryString) {
  if (!subcategoryString) return '';
  const ids = subcategoryString.split(',');
  const names = ids.map(id => SERVICES_MAP[id.trim()] || id.trim());
  return names[0]; // Take first subcategory for simplicity
}

async function updateExistingServiceNames() {
  try {
    // Get all service requests with providers
    const [requests] = await pool.query(`
      SELECT sr.id, sr.service_name, p.service_category, p.sub_service_category
      FROM service_requests sr
      LEFT JOIN providers p ON sr.provider_id = p.id
      WHERE sr.provider_id IS NOT NULL
    `);
    
    let updated = 0;
    
    for (const request of requests) {
      let newServiceName;
      
      if (request.sub_service_category) {
        const subcategoryName = formatSubcategories(request.sub_service_category);
        newServiceName = subcategoryName ? `${request.service_category} - ${subcategoryName}` : request.service_category;
      } else {
        newServiceName = request.service_category;
      }
      
      // Update the service name
      await pool.query(
        'UPDATE service_requests SET service_name = ? WHERE id = ?',
        [newServiceName, request.id]
      );
      
      updated++;
    }
    
    console.log(`✅ Updated ${updated} service request records`);
    
    // Show sample of updated records
    const [sample] = await pool.query(`
      SELECT id, service_name, status 
      FROM service_requests 
      WHERE provider_id IS NOT NULL 
      ORDER BY created_at DESC 
      LIMIT 10
    `);
    
    console.log('Sample updated records:');
    sample.forEach(record => {
      console.log(`ID: ${record.id}, Service: ${record.service_name}, Status: ${record.status}`);
    });
    
  } catch (error) {
    console.error('❌ Error updating service names:', error);
  } finally {
    process.exit();
  }
}

updateExistingServiceNames();