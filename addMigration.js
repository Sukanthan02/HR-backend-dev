const db = require('./app/models');

async function addPortalAuthorizationColumn() {
  try {
    console.log('🔄 Starting migration...');
    
    // Check if column already exists
    const queryInterface = db.sequelize.getQueryInterface();
    const columns = await queryInterface.describeTable('roles');
    
    if (columns.portalauthorizationid) {
      console.log('✅ Column "portalauthorizationid" already exists!');
      process.exit(0);
    }

    // Add column safely
    await queryInterface.addColumn('roles', 'portalauthorizationid', {
      type: db.Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'portalauthorizations',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });

    console.log('✅ Column "portalauthorizationid" added successfully to roles table!');
    console.log('✅ All existing data is preserved.');
    process.exit(0);

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

addPortalAuthorizationColumn();
