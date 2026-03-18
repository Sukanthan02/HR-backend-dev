module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const JobStepStatus = sequelize.define("jobstepstatus", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    statusName: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true
    },
    description: {
      type: Sequelize.STRING,
      allowNull: true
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
      beforeCreate: (status, options) => {
        const nowIST = moment().tz('Asia/Kolkata').toDate();
        status.createdAt = nowIST;
        status.updatedAt = nowIST;
      },
      beforeUpdate: (status, options) => {
        status.updatedAt = moment().tz('Asia/Kolkata').toDate();
      }
    }
  });

  return JobStepStatus;
};
