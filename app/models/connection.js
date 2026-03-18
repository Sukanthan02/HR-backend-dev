module.exports = (sequelize, Sequelize) => {
  const moment = require('moment-timezone');

    const connection = sequelize.define("Connection", {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true, 
    },
    //  vendorId: {
    //   type: Sequelize.INTEGER,
    //   allowNull: true,
    // }, 
    // storeId: {
    //   type: Sequelize.INTEGER,
    //   allowNull: true,
    // },    
    productId: {
       type: Sequelize.INTEGER,
       allowNull: true, // Allow null values
    },
    categoryId: {
      type: Sequelize.INTEGER,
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
        beforeCreate: (categorie, options) => {
            const currentIST = moment().tz('Asia/Kolkata').toDate();
            categorie.createdAt = currentIST;
            categorie.updatedAt = currentIST;
        },
        beforeUpdate: (categorie, options) => {
            const currentIST = moment().tz('Asia/Kolkata').toDate();
            categorie.updatedAt = currentIST;
        }
        }
    });
    return connection;
  };