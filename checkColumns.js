const db = require('./app/models');

async function checkColumns() {
  try {
    console.log('🔍 Checking columns in portalauthorizations table...\n');
    
    const queryInterface = db.sequelize.getQueryInterface();
    const columns = await queryInterface.describeTable('portalauthorizations');
    
    console.log('📋 Columns found:');
    Object.keys(columns).forEach(col => {
      console.log(`  - ${col}`);
    });
    
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkColumns();
