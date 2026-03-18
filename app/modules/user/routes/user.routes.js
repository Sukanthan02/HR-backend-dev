module.exports = app => {
    const user = require("../controllers/user.controller");
    const { adminVerifySignUp } = require("../../../../app/middleware");
  
    var router = require("express").Router();
        app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "x-access-token, Origin, Content-Type, Accept"
        );
        next();
      });
    
      router.get("/getPublishedJobs",user.getPublishedJobs); 

        router.post("/register", user.register);
    router.post("/login", user.login);
    router.post("/forgotPassword", user.forgotPassword);
    router.post("/resetPassword", user.resetPassword);
    router.post("/getUserDetails", user.getUserDetails);
    router.post("/updateUserDetails",user.updateUserDetails)
  
    
  router.post("/applyJob",user.applyJob)

        router.post("/getUserApplications",user.getUserApplications)

        router.post("/uploadResume",user.uploadResume)



      app.use('/api/user', router);    
};    




