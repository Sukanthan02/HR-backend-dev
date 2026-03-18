const db = require('./app/models');

async function removeRoleId() {
  try {
    console.log('🔄 Removing roleId column from portalauthorizations table...');
    
    const queryInterface = db.sequelize.getQueryInterface();
    await queryInterface.removeColumn('portalauthorizations', 'roleId');

    console.log('✅ Column "roleId" removed successfully!');
    console.log('✅ All other data is preserved.');
    process.exit(0);

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

removeRoleId();
