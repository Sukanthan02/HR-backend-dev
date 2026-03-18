module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const JobInfo = sequelize.define("jobInfo", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    jobId: {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'jobs',
        key: 'id'
      }
    },
    location: {
      type: Sequelize.STRING,
      allowNull: true
    },
    experienceLevel: {
      type: Sequelize.STRING,
      allowNull: true
    },
    noOfPositions: {
      type: Sequelize.INTEGER,
      allowNull: true
    },
    jobType: {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: 'Full Time'
    },
    salaryRange: {
      type: Sequelize.STRING,
      allowNull: true
    },
    priorityLevel: {
      type: Sequelize.STRING,
      allowNull: true
    },
     // ⭐ NEW COLUMN
    publishedDate: {
      type: Sequelize.DATE,
      allowNull: true // optional (set it only when job is published)
    },
    dueDate: {
      type: Sequelize.DATE,
      allowNull: true // optional (set it only when job is published)
    },

    requirements: {
      type: Sequelize.TEXT,
      allowNull: true
    },
    skills: {
      type: Sequelize.TEXT, // Store as JSON string or comma-separated
      allowNull: true,
      get() {
        const rawValue = this.getDataValue('skills');
        return rawValue ? JSON.parse(rawValue) : [];
      },
      set(value) {
        this.setDataValue('skills', JSON.stringify(value));
      }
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
      beforeCreate: (jobInfo, options) => {
        const nowIST = moment().tz('Asia/Kolkata').toDate();
        jobInfo.createdAt = nowIST;
        jobInfo.updatedAt = nowIST;
      },
      beforeUpdate: (jobInfo, options) => {
        jobInfo.updatedAt = moment().tz('Asia/Kolkata').toDate();
      }
    }
  });

  return JobInfo;
};