module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');
  const Organisation = sequelize.define("organisation", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    
    organisationToken: {
      type: Sequelize.STRING
    },
   organisationName: {
      type: Sequelize.STRING
    },
   
    activeInd: {
      type: Sequelize.BOOLEAN,
      defaultValue: 1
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
      beforeCreate: (Vendor, options) => {
        const currentIST = moment().tz('Asia/Kolkata').toDate();
        Vendor.createdAt = currentIST;
        Vendor.updatedAt = currentIST;
      },
      beforeUpdate: (Vendor, options) => {
        const currentIST = moment().tz('Asia/Kolkata').toDate();
        Vendor.updatedAt = currentIST;
      }
    }
  });
  return Organisation;
};
