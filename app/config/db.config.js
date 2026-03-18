module.exports = {
  dbConfig: {
    HOST: "localhost",
    USER: "root",
    DB: "hr_demo", // Use the local database
    PASSWORD: "Yakkay@123", // Use the local password
    // PASSWORD: "Yakkay@123", // Use the local password
    dialect: "mysql",
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  },
}

