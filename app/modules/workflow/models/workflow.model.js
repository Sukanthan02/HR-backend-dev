module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const Workflow = sequelize.define("workflow", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    workflowToken: {
      type: Sequelize.STRING,
      unique: true
    },
    workflowName: {
      type: Sequelize.STRING,
      allowNull: false
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true
    },
    organisationId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    departmentId: {
      type: Sequelize.INTEGER,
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
      beforeCreate: (template, options) => {
        const nowIST = moment().tz('Asia/Kolkata').toDate();
        template.createdAt = nowIST;
        template.updatedAt = nowIST;
      },
      beforeUpdate: (template, options) => {
        template.updatedAt = moment().tz('Asia/Kolkata').toDate();
      }
    }
  });

  return Workflow;
};
