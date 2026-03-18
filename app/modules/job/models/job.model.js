module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const Job = sequelize.define("job", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    jobCode: {
      type: Sequelize.STRING,
      unique: true
    },
    jobToken: {
      type: Sequelize.STRING,
      unique: true
    },
    title: {
      type: Sequelize.STRING,
      allowNull: false
    },
    description: {
      type: Sequelize.TEXT,
      allowNull: true
    },
    departmentId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    organisationId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    workflowId: {
      type: Sequelize.INTEGER,
      allowNull: false
    },
    createdBy: {
      type: Sequelize.INTEGER, // Employee ID (usually HR)
      allowNull: false
    },
    jobStatusId: {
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
      beforeCreate: (job, options) => {
        const nowIST = moment().tz('Asia/Kolkata').toDate();
        job.createdAt = nowIST;
        job.updatedAt = nowIST;
      },
      beforeUpdate: (job, options) => {
        job.updatedAt = moment().tz('Asia/Kolkata').toDate();
      }
    }
  });

  return Job;
};
