module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const Employee = sequelize.define("employee", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    employeeToken: {
      type: Sequelize.STRING,
      unique: true
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false
    },
    email: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true
    },
    organisationId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    departmentId: {
      type: Sequelize.INTEGER,
      allowNull: true // optional if employee is cross-departmental
    },

    roleId: {
      type: Sequelize.INTEGER,
      allowNull: true // optional if employee is cross-departmental
    },
    portalauthorizationid: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    password: {
      type: Sequelize.STRING,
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
      beforeCreate: (employee, options) => {
        const nowIST = moment().tz('Asia/Kolkata').toDate();
        employee.createdAt = nowIST;
        employee.updatedAt = nowIST;
      },
      beforeUpdate: (employee, options) => {
        employee.updatedAt = moment().tz('Asia/Kolkata').toDate();
      }
    }
  });

  return Employee;
};
