const departmentService = require("../services/department.services");
nodemailer = require('nodemailer');


exports.createDepartment = (req, res) => {
  departmentService.createDepartment(req,res);
};



exports.createRole = (req, res) => {
  departmentService.createRole(req,res);
};




exports.editDepartment = (req, res) => {
  departmentService.editDepartment(req,res);
};


exports.editRole = (req, res) => {
  departmentService.editRole(req,res);
};

exports.getDepartments = (req, res) => {
  departmentService.getDepartments(req,res);
};

exports.getRolesByAdmin = (req, res) => {
  departmentService.getRolesByAdmin(req,res);
}

exports.getDepartmentsByAdmin = (req, res) => {
  departmentService.getDepartmentsByAdmin(req,res);
}

exports.getPortalAuthorizations = (req, res) => {
  departmentService.getPortalAuthorizations(req,res);
}



