const workflow = require("../services/workflow.services");
nodemailer = require('nodemailer');


exports.addStepToWorkflow = (req, res) => {
  workflow.addStepToWorkflow(req,res);
};



exports.createWorkflow = (req, res) => {
  workflow.createWorkflow(req,res);
};




exports.deleteWorkflowStep = (req, res) => {
  workflow.deleteWorkflowStep(req,res);
};


exports.getWorkflowSteps = (req, res) => {
  workflow.getWorkflowSteps(req,res);
};

exports.getWorkflows = (req, res) => {
  workflow.getWorkflows(req,res);
};

exports.insertWorkflowStep = (req, res) => {
  workflow.insertWorkflowStep(req,res);
}

exports.updateWorkflowStep = (req, res) => {
  workflow.updateWorkflowStep(req,res);
}


exports.editWorkflow = (req, res) => {
  workflow.editWorkflow(req,res);
}

