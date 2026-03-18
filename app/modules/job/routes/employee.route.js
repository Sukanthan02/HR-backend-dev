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


         router.post("/getPublishedJobsByAdmin",job.getPublishedJobsByAdmin); 
           router.post("/getApplicantDetails",job.getApplicantDetails); 
             router.post("/getJobApplicationsByJobCode",job.getJobApplicationsByJobCode); 
        
      
      app.use('/api/job', router);    
};    
