module.exports = (sequelize, Sequelize) => {
  const User = sequelize.define("user", {
   
    fullname: {
      type: Sequelize.STRING
    },
   
    email: {
      type: Sequelize.STRING
    },
    mobileNumber: {
      type: Sequelize.STRING
    },
    password: {
      type: Sequelize.STRING
    },
 
    userToken: {
      type: Sequelize.STRING,
      
    },
    userStatusId: {
      type: Sequelize.STRING,
    },
    resetToken: {
      type: Sequelize.STRING
    },
    activeInd: {
      type: Sequelize.BOOLEAN,
      defaultValue: 1
    }
  }, {
    indexes: [
      {
        unique: true,
        fields: ['userToken'] 
      }
    ]
  },
  {
    tableName: 'user',
  
  });

  return User;
};
