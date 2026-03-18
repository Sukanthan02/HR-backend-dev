module.exports = app => {
    const workflow = require("../controllers/workflow.controller");
    const { adminVerifySignUp } = require("../../../../app/middleware");
  
    var router = require("express").Router();
        app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "x-access-token, Origin, Content-Type, Accept"
        );
        next();
      });
    
      router.post("/addStepToWorkflow",workflow.addStepToWorkflow); 

   router.post("/createWorkflow",workflow.createWorkflow); 
 
     router.post("/deleteWorkflowStep",workflow.deleteWorkflowStep); 
 
       router.post("/getWorkflowSteps",workflow.getWorkflowSteps); 
 
         router.post("/getWorkflows",workflow.getWorkflows); 
 
           router.post("/insertWorkflowStep",workflow.insertWorkflowStep); 
 
                router.post("/updateWorkflowStep",workflow.updateWorkflowStep); 

                       router.post("/editWorkflow",workflow.editWorkflow);
      
      app.use('/api/workflow', router);    
};    


