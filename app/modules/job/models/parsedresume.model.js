module.exports = (sequelize, Sequelize) => {
  const ParsedResume = sequelize.define("parsedResume", {
    jobApplicationId: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    jobId: {                 // <-- Added column
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    job_description: {
      type: Sequelize.TEXT,
    },
    name: {
      type: Sequelize.STRING,
    },
    email: {
      type: Sequelize.STRING,
    },
    phone: {
      type: Sequelize.STRING,
    },
    experience_years: {
      type: Sequelize.INTEGER,
    },
    skills: {
      type: Sequelize.JSON,
    },
    education: {
      type: Sequelize.JSON,
    },
    summary: {
      type: Sequelize.TEXT,
    },
    score: {
      type: Sequelize.DECIMAL(5, 2)
    },
    strengths: {
      type: Sequelize.JSON,
    },
    improvement_areas: {
      type: Sequelize.JSON,
    },
    rank_position: {
      type: Sequelize.INTEGER,
    },
    file_name: {
      type: Sequelize.STRING,
    },
    parsed_date: {
      type: Sequelize.DATE,
    },
  });

  return ParsedResume;
};
