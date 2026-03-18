
const user = require("../services/user.service");
nodemailer = require('nodemailer');


exports.getPublishedJobs = (req, res) => {
  user.getPublishedJobs(req,res);
};



exports.register = (req, res) => {
    user.register(req, res);
};

exports.login = (req, res) => {
    user.login(req, res);
};

exports.forgotPassword = (req, res) => {
    user.forgotPassword(req, res);
};

exports.resetPassword = (req, res) => {
    user.resetPassword(req, res);
};

exports.getUserDetails = (req, res) => {
    user.getUserDetails(req, res);
};

exports.updateUserDetails = (req, res) => {
    user.updateUserDetails(req, res);
};


exports.uploadResume = (req, res) => {
    user.uploadResume(req, res);
};


exports.getUserApplications = (req, res) => {
    user.getUserApplications(req, res);
};


exports.applyJob = (req, res) => {
    user.applyJob(req, res);
};
