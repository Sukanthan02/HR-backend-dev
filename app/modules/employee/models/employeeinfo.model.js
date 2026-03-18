module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const EmployeeInfo = sequelize.define("employeeinfo", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    employeeId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    phone: {
      type: Sequelize.STRING,
      allowNull: true
    },
    address: {
      type: Sequelize.TEXT,
      allowNull: true
    },
    dateOfBirth: {
      type: Sequelize.DATEONLY,
      allowNull: true
    },
    gender: {
      type: Sequelize.ENUM('male', 'female', 'other'),
      allowNull: true
    },
    linkedinProfile: {
      type: Sequelize.STRING,
      allowNull: true
    },
    emergencyContact: {
      type: Sequelize.STRING,
      allowNull: true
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
      beforeCreate: (info, options) => {
        const nowIST = moment().tz('Asia/Kolkata').toDate();
        info.createdAt = nowIST;
        info.updatedAt = nowIST;
      },
      beforeUpdate: (info, options) => {
        info.updatedAt = moment().tz('Asia/Kolkata').toDate();
      }
    }
  });

  return EmployeeInfo;
};
