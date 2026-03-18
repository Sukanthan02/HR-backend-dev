module.exports = app => {
    const employee = require("../controllers/employee.controller");
    const { adminVerifySignUp } = require("../../../../app/middleware");
  
    var router = require("express").Router();
        app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "x-access-token, Origin, Content-Type, Accept"
        );
        next();
      });
    
      router.post("/hrLogin",employee.hrLogin); 


       router.post("/getDepartmentsByHR",employee.getDepartmentsByHR); 
  
       
       router.post("/getWorkflowsByHR",employee.getWorkflowsByHR); 


 router.post("/employeeLogin",employee.employeeLogin);

        router.post("/approveOrRejectJobStep",employee.approveOrRejectJobStep);
        router.post("/getOpenJobStepsForEmployee",employee.getOpenJobStepsForEmployee);


 router.post("/getApprovedJobsByHR",employee.getApprovedJobsByHR);
 router.post("/getRejectedJobsByHR",employee.getRejectedJobsByHR);
  router.post("/getPublishedJobsByHR",employee.getPublishedJobsByHR);
  router.post("/getJobsByHRStatus",employee.getJobsByHRStatus);
   router.post("/publishJob",employee.publishJob);
      
   router.post("/onHoldJob",employee.onHoldJob);
   router.post("/getHRDashboardStats",employee.getHRDashboardStats);

  router.post("/getResumeParserHistoryByHR",employee.getResumeParserHistoryByHR);
   

   
   router.post("/getAppliedJobsByOrganisation",employee.getAppliedJobsByOrganisation);
      
    router.post("/getResumeCountsByJobSources",employee.getResumeCountsByJobSources);

 router.post("/getJDjobs",employee.getJDjobs);
 router.post("/getOverallResumeImportStatusByHR",employee.getOverallResumeImportStatusByHR);

  router.post("/getResumeFilesByJobSource",employee.getResumeFilesByJobSource);


router.post("/rankApplicants",employee.rankApplicants);
router.post("/getApprovedJobsByEmployee",employee.getApprovedJobsByEmployee);


  router.post("/getRejectedJobsByEmployee",employee.getRejectedJobsByEmployee);


    router.post("/getPublishedJobsByEmployee",employee.getPublishedJobsByEmployee);
  

      app.use('/api/employee', router);    
};    




