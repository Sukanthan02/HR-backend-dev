module.exports = (sequelize, Sequelize) => {
  const Userinfo = sequelize.define("userInfo", {
    userId:{
    type:Sequelize.INTEGER,
    foreignKey:true,
    },
    photo: {
      type: Sequelize.STRING
    },
   
    address: {
      type: Sequelize.STRING
    },
    alternatePhoneNumber:{
      type:Sequelize.STRING,
    
      },
      city: {
        type: Sequelize.STRING
      },
      state: {
        type: Sequelize.STRING
      },
      pincode: {
        type: Sequelize.STRING
      },
      country: {
        type: Sequelize.STRING
      },
    activeInd: {
      type: Sequelize.BOOLEAN,
      defaultValue: 1
    }
 
  },
  {
    tableName: 'userInfo',
  
  });
  return Userinfo;
};