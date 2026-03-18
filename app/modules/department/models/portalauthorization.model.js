module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

  const PortalAuthorization = sequelize.define("portalauthorization", {
    id: {
      type: Sequelize.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: Sequelize.STRING,
      allowNull: false
    },
    AUTHCode: {
      type: Sequelize.STRING,
      allowNull: false,
      unique: true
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
      beforeCreate: (portalauth, options) => {
        const nowIST = moment().tz('Asia/Kolkata').toDate();
        portalauth.createdAt = nowIST;
        portalauth.updatedAt = nowIST;
      },
      beforeUpdate: (portalauth, options) => {
        portalauth.updatedAt = moment().tz('Asia/Kolkata').toDate();
      }
    }
  });

  return PortalAuthorization;
};
