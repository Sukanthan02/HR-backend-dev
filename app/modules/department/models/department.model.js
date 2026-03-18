
1
module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const Department = sequelize.define("department", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    departmentCode: {
      type: Sequelize.STRING,
      allowNull: false
    },
    departmentName: {
      type: Sequelize.STRING,
      allowNull: false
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
      beforeCreate: (department, options) => {
        const currentIST = moment().tz('Asia/Kolkata').toDate();
        department.createdAt = currentIST;
        department.updatedAt = currentIST;
      },
      beforeUpdate: (department, options) => {
        const currentIST = moment().tz('Asia/Kolkata').toDate();
        department.updatedAt = currentIST;
      }
    }
  });

  return Department;
};
