module.exports = app => {
    const job = require("../controllers.js/job.controller");

  
    var router = require("express").Router();
        app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "x-access-token, Origin, Content-Type, Accept"
        );
        next();
      });
    
  
   
      router.post("/createJob",job.createJob);  
    
        router.post("/createJobStepsFromWorkflow",job.createJobStepsFromWorkflow);
        
                 router.post("/getJobStepsDetails",job.getJobStepsDetails); 
         router.post("/getAllJobsByHR",job.getAllJobsByHR); 
      
    router.post("/jobDetails",job.jobDetails); 

         router.post("/getPublishedJobsByAdmin",job.getPublishedJobsByAdmin); 
           router.post("/getJobsByDepartment",job.getJobsByDepartment); 
             router.post("/getDepartmentsByHr",job.getDepartmentsByHr); 
         router.post("/getJobApplicationsByJobCode",job.getJobApplicationsByJobCode); 
           router.post("/getParsedResumesByJobCode",job.getParsedResumesByJobCode); 


            router.post("/getResumeParserHistoryByJobCode",job.getResumeParserHistoryByJobCode); 
      router.post("/generateJobDescriptionAndSkills",job.generateJobDescriptionAndSkills); 

            

router.post("/updateJobApplicationStatus",job.updateJobApplicationStatus); 
router.post("/getJobApplicationByStatus",job.getJobApplicationByStatus); 
    router.post("/getParsedResumeByApplicantCode",job.getParsedResumeByApplicantCode);         
router.post("/sendInterviewMailService",job.sendInterviewMailService); 
router.get("/getAllSources",job.getAllSources); 
      app.use('/api/job', router);    
};    