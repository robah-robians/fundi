const addServiceRequestRelationships = require('./migrations/addServiceRequestRelationships');

console.log('🚀 Running service request relationships migration...');

addServiceRequestRelationships()
  .then(() => {
    console.log('✅ Migration completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  });