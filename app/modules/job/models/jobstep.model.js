module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const JobStep = sequelize.define("jobStep", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    jobId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    workflowStepId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    approvedByID: {
      type: Sequelize.INTEGER, // employeeId assigned for this step
      allowNull: true
    },
    jobStepStatusID: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    remarks: {
      type: Sequelize.TEXT,
      allowNull: true
    },
    approvedAt: {
      type: Sequelize.DATE,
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
      beforeCreate: (step, options) => {
        const nowIST = moment().tz('Asia/Kolkata').toDate();
        step.createdAt = nowIST;
        step.updatedAt = nowIST;
      },
      beforeUpdate: (step, options) => {
        step.updatedAt = moment().tz('Asia/Kolkata').toDate();
      }
    }
  });

  return JobStep;
};
