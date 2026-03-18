module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const Role = sequelize.define("role", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    roleName: {
      type: Sequelize.STRING,
      allowNull: false
    },
    roleCode: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true
    },
    organisationId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    activeInd: {
      type: Sequelize.BOOLEAN,
      defaultValue: true
    },
    createdAt: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.NOW
    },
    updatedAt: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.NOW
    }
  }, {
    hooks: {
      beforeCreate: (role, options) => {
        const nowIST = moment().tz('Asia/Kolkata').toDate();
        role.createdAt = nowIST;
        role.updatedAt = nowIST;
      },
      beforeUpdate: (role, options) => {
        role.updatedAt = moment().tz('Asia/Kolkata').toDate();
      }
    }
  });

  return Role;
};
