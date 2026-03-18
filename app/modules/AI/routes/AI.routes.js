// module.exports = app => {
//     const AIcontroller = require("../controllers/AI.controller");

  
//     var router = require("express").Router();
//         app.use(function(req, res, next) {
//         res.header(
//           "Access-Control-Allow-Headers",
//           "x-access-token, Origin, Content-Type, Accept"
//         );
//         next();
//       });
    
  
   
//       router.post("/GenerateJobDescription",AIcontroller.GenerateJobDescription);  
    
      
//       app.use('/api/AI', router);    
// };    

module.exports = app => {
  const AIcontroller = require("../controllers/AI.controller");
  const multer = require("multer");
const upload = multer();


  const router = require("express").Router();


  app.use(function (req, res, next) {
    res.header(
      "Access-Control-Allow-Headers",
      "x-access-token, Origin, Content-Type, Accept"
    );
    next();
  });

  // --- Existing Route ---
  router.post("/GenerateJobDescription", AIcontroller.GenerateJobDescription);

  // --- NEW Route (Upload Resumes + JD) ---
router.post("/UploadResumes", upload.array("files"), AIcontroller.UploadResumesService);


  app.use('/api/AI', router);
};
