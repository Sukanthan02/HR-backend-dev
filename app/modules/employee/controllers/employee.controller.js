const hr = require("../services/hr.service");
const employee = require("../services/employee.service");
nodemailer = require('nodemailer');


exports.hrLogin = (req, res) => {
  hr.hrLogin(req,res);
};




exports.getDepartmentsByHR = (req, res) => {
  hr.getDepartmentsByHR(req,res);
};


exports.getWorkflowsByHR = (req, res) => {
  hr.getWorkflowsByHR(req,res);
};

exports.employeeLogin = (req, res) => {
  employee.employeeLogin(req,res);
};


exports.approveOrRejectJobStep = (req, res) => {
  employee.approveOrRejectJobStep(req,res);
};

exports.getOpenJobStepsForEmployee = (req, res) => {
  employee.getOpenJobStepsForEmployee(req,res);
};



exports.getOpenJobStepsForEmployee = (req, res) => {
  employee.getOpenJobStepsForEmployee(req,res);
};



exports.getAppliedJobsByOrganisation = (req, res) => {
  hr.getAppliedJobsByOrganisation(req,res);
};

exports.getPublishedJobsByHR = (req, res) => {
  hr.getPublishedJobsByHR(req,res);
};
exports.getRejectedJobsByHR = (req, res) => {
  hr.getRejectedJobsByHR(req,res);
};

exports.getJobsByHRStatus = (req, res) => {
  hr.getJobsByHRStatus(req,res);
};

exports.getJDjobs = (req, res) => {
  hr.getJDjobs(req,res);
};



exports.publishJob = (req, res) => {
  hr.publishJob(req,res);
};



exports.onHoldJob = (req, res) => {
  hr.onHoldJob(req,res);
};


exports.getApprovedJobsByHR = (req, res) => {
  hr.getApprovedJobsByHR(req,res);
};



exports.getHRDashboardStats = (req, res) => {
  hr.getHRDashboardStats(req,res);
};



exports.getResumeCountsByJobSources = (req, res) => {
  hr.getResumeCountsByJobSources(req,res);
};


exports.getResumeParserHistoryByHR = (req, res) => {
  hr.getResumeParserHistoryByHR(req,res);
};



exports.getOverallResumeImportStatusByHR = (req, res) => {
  hr.getOverallResumeImportStatusByHR(req,res);
};


exports.getResumeFilesByJobSource = (req, res) => {
  hr.getResumeFilesByJobSource(req,res);
};


exports.rankApplicants = (req, res) => {
  hr.rankApplicants(req,res);
};



exports.getApprovedJobsByEmployee = (req, res) => {
  employee.getApprovedJobsByEmployee(req,res);
};



exports.getRejectedJobsByEmployee = (req, res) => {
  employee.getRejectedJobsByEmployee(req,res);
};



exports.getPublishedJobsByEmployee = (req, res) => {
  employee.getPublishedJobsByEmployee(req,res);
};

