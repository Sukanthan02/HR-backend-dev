module.exports = app => {
    const admin = require("../controllers/admin.controller");
    const { adminVerifySignUp } = require("../../../../app/middleware");
  
    var router = require("express").Router();
        app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "x-access-token, Origin, Content-Type, Accept"
        );
        next();
      });
    
      router.post("/registerOrganisationWithAdmin",[adminVerifySignUp.duplicateUsernameOrEmail],admin.registerOrganisationWithAdmin); 
 router.post("/adminForgotPassword",admin.adminForgotPassword); 
router.post("/adminLogin",admin.adminLogin); 
router.post("/adminResetPassword",admin.adminResetPassword); 
router.post("/createEmployeeByAdmin",admin.createEmployeeByAdmin); 
router.post("/deleteEmployeeByAdmin",admin.deleteEmployeeByAdmin); 
router.post("/editEmployeeByAdmin",admin.editEmployeeByAdmin); 
router.post("/getAllEmployeesByAdmin",admin.getAllEmployeesByAdmin); 
router.post("/getAdminDetails",admin.getAdminDetails); 
router.post("/getJobsByAdminStatus",admin.getJobsByAdminStatus);
router.post("/getPendingJobsByAdmin",admin.getPendingJobsByAdmin); 
router.post("/getApprovedJobsByAdmin",admin.getApprovedJobsByAdmin); 
router.post("/getRejectedJobsByAdmin",admin.getRejectedJobsByAdmin);
router.post("/getPublishedJobsByAdmin",admin.getPublishedJobsByAdmin);
router.post("/getJobStepsDetails",admin.getJobStepsDetails);
router.post("/getJobStatusLookup",admin.getJobStatusLookup);
      
      app.use('/api/admin', router);    
};    



