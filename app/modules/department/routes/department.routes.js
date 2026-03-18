module.exports = app => {
    const department = require("../controllers/department.controllers");
    const { adminVerifySignUp } = require("../../../../app/middleware");
  
    var router = require("express").Router();
        app.use(function(req, res, next) {
        res.header(
          "Access-Control-Allow-Headers",
          "x-access-token, Origin, Content-Type, Accept"
        );
        next();
      });
    
      router.post("/createDepartment",department.createDepartment); 
   router.post("/createRole",department.createRole); 
 
     router.post("/editDepartment",department.editDepartment); 
 
       router.post("/editRole",department.editRole); 
 
         router.post("/getDepartments",department.getDepartments); 
 
           router.post("/getRolesByAdmin",department.getRolesByAdmin); 
 

            
           router.post("/getDepartmentsByAdmin",department.getDepartmentsByAdmin); 
 
      router.get("/getPortalAuthorizations",department.getPortalAuthorizations);
 
      
      app.use('/api/department', router);    


      
};    


