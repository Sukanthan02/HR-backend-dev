const job = require("../services/job.service");
nodemailer = require('nodemailer')


exports.createJob = (req, res) => {
  job.createJob(req,res);
};

exports.createJobStepsFromWorkflow = (req, res) => {
  job.createJobStepsFromWorkflow(req,res);
};


exports.getAllJobsByHR = (req, res) => {
  job.getAllJobsByHR(req,res);
};


exports.getJobStepsDetails = (req, res) => {
  job.getJobStepsDetails(req,res);
};

exports.getAllSources = (req, res) => {
  job.getAllSources(req,res);
};

exports.generateJobDescriptionAndSkills = (req, res) => {
  job.generateJobDescriptionAndSkills(req,res);
};







exports.jobDetails = (req, res) => {
  job.jobDetails(req,res);
};



exports.getPublishedJobsByAdmin = (req, res) => {
  job.getPublishedJobsByAdmin(req,res);
};

exports.getDepartmentsByHr = (req, res) => {
  job.getDepartmentsByHr(req,res);
};
exports.getJobsByDepartment = (req, res) => {
  job.getJobsByDepartment(req,res);
};


exports.getApplicantDetails = (req, res) => {
  job.getApplicantDetails(req,res);
};
exports.getParsedResumeByApplicantCode = (req, res) => {
  job.getParsedResumeByApplicantCode(req,res);
};


exports.getJobApplicationsByJobCode = (req, res) => {
  job.getJobApplicationsByJobCode(req,res);
};
exports.getParsedResumesByJobCode = (req, res) => {
  job.getParsedResumesByJobCode(req,res);
};
exports.getResumeParserHistoryByJobCode = (req, res) => {
  job.getResumeParserHistoryByJobCode(req,res);
};


exports.updateJobApplicationStatus = (req, res) => {
  job.updateJobApplicationStatus(req,res);
};


exports.getJobApplicationByStatus = (req, res) => {
  job.getJobApplicationByStatus(req,res);
};




exports.sendInterviewMailService = (req, res) => {
  job.sendInterviewMailService(req,res);
};
