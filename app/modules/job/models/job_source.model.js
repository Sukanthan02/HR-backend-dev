module.exports = (sequelize, Sequelize) => {
  const JobSource = sequelize.define(
    "job_source",
    {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },

      jobId: {
        type: Sequelize.INTEGER,
        allowNull: false
      },

      sourceId: {
        type: Sequelize.INTEGER,
        allowNull: false
      }
    },
    {
      tableName: "job_sources",
      timestamps: false
    }
  );

  return JobSource;
};
