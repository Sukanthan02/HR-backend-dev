module.exports = (sequelize, Sequelize) => {
  const JobApplicationStatus = sequelize.define(
    "jobApplicationStatus",
    {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },

      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },

      statusCode: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,     // e.g., "DRAFT", "SUBMITTED", "REVIEW", "REJECTED"
      },

      activeInd: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "job_application_status",
      timestamps: true,
    }
  );

  return JobApplicationStatus;
};
