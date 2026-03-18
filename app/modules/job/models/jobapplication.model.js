
 
module.exports = (sequelize, Sequelize) => {
  const JobApplication = sequelize.define(
    "jobApplication",
    {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },

      applicantCode: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },

      firstName: { type: Sequelize.STRING, allowNull: true },
      lastName: { type: Sequelize.STRING, allowNull: true },
      email: { type: Sequelize.STRING, allowNull: true, validate: { isEmail: true }},
      phone: { type: Sequelize.STRING, allowNull: true },
      address: { type: Sequelize.STRING, allowNull: true },
      city: { type: Sequelize.STRING, allowNull: true },
      state: { type: Sequelize.STRING, allowNull: true },
      pincode: { type: Sequelize.STRING, allowNull: true },

      highestDegree: { type: Sequelize.STRING, allowNull: true },
      branch: { type: Sequelize.STRING, allowNull: true },
      university: { type: Sequelize.STRING, allowNull: true },
      graduationYear: { type: Sequelize.STRING, allowNull: true },
      percentage: { type: Sequelize.STRING, allowNull: true },

      experience: { type: Sequelize.STRING, allowNull: true },
      currentCompany: { type: Sequelize.STRING, allowNull: true },
      currentSalary: { type: Sequelize.STRING, allowNull: true },
      expectedSalary: { type: Sequelize.STRING, allowNull: true },
      noticePeriod: { type: Sequelize.STRING, allowNull: true },

      resume: { type: Sequelize.STRING, allowNull: true },

      jobId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "jobs", key: "id" },
      },

      userId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "users", key: "id" },
      },

      /** 🔥 NEW FIELD */
      statusId: {
        type: Sequelize.INTEGER,
        allowNull: true,
       
      },

      status: {
        type: Sequelize.ENUM("draft", "submitted"),
        defaultValue: "draft",
      },

      lastStep: { type: Sequelize.INTEGER, allowNull: true },

      activeInd: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: "job_application",
      timestamps: true,
    }
  );

  return JobApplication;
};
