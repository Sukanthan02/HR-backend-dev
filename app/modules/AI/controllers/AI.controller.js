const AIservice = require("../services/AI.service");
nodemailer = require('nodemailer')


exports.GenerateJobDescription = (req, res) => {
  AIservice.GenerateJobDescription(req,res);
};


exports.UploadResumesService = (req, res) => {
  AIservice.UploadResumesService(req,res);
};