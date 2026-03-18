const adminService = require("../services/admin.service");
nodemailer = require('nodemailer');


exports.registerOrganisationWithAdmin = (req, res) => {
  adminService.registerOrganisationWithAdmin(req,res);
};

exports.adminForgotPassword = (req, res) => {
  adminService.adminForgotPassword(req,res);

  
};

exports.adminResetPassword = (req, res) => {
  adminService.adminResetPassword(req,res);
};

exports.adminLogin = (req, res) => {
  adminService.adminLogin(req,res);
};

exports.deleteEmployeeByAdmin = (req, res) => {
  adminService.deleteEmployeeByAdmin(req,res);
};

exports.getAllEmployeesByAdmin = (req, res) => {
  adminService.getAllEmployeesByAdmin(req,res);
};


exports.getAdminDetails = (req, res) => {
  adminService.getAdminDetails(req,res);
};

exports.editEmployeeByAdmin = (req, res) => {
  adminService.editEmployeeByAdmin(req,res);
};

exports.createEmployeeByAdmin = (req, res) => {
  adminService.createEmployeeByAdmin(req,res);
};

exports.getJobsByAdminStatus = (req, res) => {
  adminService.getJobsByAdminStatus(req,res);
};

exports.getPendingJobsByAdmin = (req, res) => {
  adminService.getPendingJobsByAdmin(req,res);
};



exports.getApprovedJobsByAdmin = (req, res) => {
  adminService.getApprovedJobsByAdmin(req,res);
};


exports.getJobStepsDetails = (req, res) => {
  adminService.getJobStepsDetails(req,res);
};
exports.getJobStatusLookup = (req, res) => {
  adminService.getJobStatusLookup(req,res);
};

exports.getPublishedJobsByAdmin = (req, res) => {
  adminService.getPublishedJobsByAdmin(req,res);
};


exports.getRejectedJobsByAdmin = (req, res) => {
  adminService.getRejectedJobsByAdmin(req,res);
};




