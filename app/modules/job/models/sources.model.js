module.exports = (sequelize, Sequelize) => {
  const moment = require("moment-timezone");

  const Source = sequelize.define(
    "source",
    {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },

      sourceCode: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },

      sourceName: {
        type: Sequelize.STRING,
        allowNull: false
      },

      activeInd: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
      },

      createdAt: {
        type: Sequelize.DATE
      },

      updatedAt: {
        type: Sequelize.DATE
      }
    },
    {
      tableName: "sources",
      hooks: {
        beforeCreate: (source) => {
          const now = moment().tz("Asia/Kolkata").toDate();
          source.createdAt = now;
          source.updatedAt = now;
        },
        beforeUpdate: (source) => {
          source.updatedAt = moment().tz("Asia/Kolkata").toDate();
        }
      }
    }
  );

  return Source;
};
