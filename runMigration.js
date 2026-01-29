const createWorkRatesTable = require('./migrations/createWorkRatesTable');

createWorkRatesTable().then(() => {
  console.log('Migration completed');
  process.exit(0);
}).catch(error => {
  console.error('Migration failed:', error);
  process.exit(1);
});