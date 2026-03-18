module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const WorkflowStep = sequelize.define("workflowstep", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    workflowId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    workflowStepCode: {
      type: Sequelize.STRING,
      unique: true
    },
    stepOrder: {
      type: Sequelize.INTEGER,
      allowNull: false // 1, 2, 3 ...
    },

departmentId: {
      type: Sequelize.INTEGER,
      allowNull: true // optional if employee is cross-departmental
    },
    
    roleId: {
      type: Sequelize.INTEGER,
      allowNull: false // which role handles this step
    },
    stepName: {
      type: Sequelize.STRING,
      allowNull: true // optional title (e.g., 'Manager Approval')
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

  return WorkflowStep;
};
