'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.addColumn('roles', 'portalauthorizationid', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'portalauthorizations',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.removeColumn('roles', 'portalauthorizationid');
  }
};
