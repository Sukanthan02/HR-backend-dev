const db = require("../../../models");
const Organisation = db.organisation;
const Admin = db.admin;
const bcrypt = require("bcryptjs");
const TokenGenerator = require("uuid-token-generator");
const tokgen = new TokenGenerator(256, TokenGenerator.BASE62);
const moment = require('moment-timezone');
const { Op } = require("sequelize");

const Role= db.role;

const Department=db.department;
const Workflow=db.workflow;
const WorkflowStep=db.workflowstep;





const createWorkflow = async (req, res) => {
  try {
    const { adminToken, workflowName, description, departmentCode } = req.body;

    // Required fields check
    if (!adminToken || !workflowName) {
      return res.status(400).send({ message: "adminToken and workflowName are required." });
    }

    // Admin validation
    const admin = await Admin.findOne({ where: { adminToken } });
    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    let department = null;

    // If departmentCode is provided, validate it.
    if (departmentCode) {
      department = await Department.findOne({
        where: {
          departmentCode,
          organisationId: admin.organisationId
        }
      });

      if (!department) {
        return res.status(404).send({ message: "Department not found." });
      }
    }

    const workflowToken = tokgen.generate();

    const workflowData = {
      workflowToken,
      workflowName,
      description,
      organisationId: admin.organisationId
    };

    // Add departmentId only if department exists
    if (department) {
      workflowData.departmentId = department.id;
    }

    const workflow = await Workflow.create(workflowData);

    return res.status(201).send({
      message: "Workflow created successfully.",
      workflowToken: workflow.workflowToken
    });

  } catch (error) {
    return res.status(500).send({
      message: error.message || "Failed to create workflow."
    });
  }
};


const editWorkflow = async (req, res) => {
  try {
    const { adminToken, workflowToken, workflowName, description, departmentCode } = req.body;

    // 1. Validate required fields
    if (!adminToken || !workflowToken) {
      return res.status(400).send({ message: "Required fields missing." });
    }

    // 2. Get admin
    const admin = await Admin.findOne({ where: { adminToken } });
    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    // 3. Get workflow
    const workflow = await Workflow.findOne({
      where: { workflowToken, organisationId: admin.organisationId }
    });
    if (!workflow) {
      return res.status(404).send({ message: "Workflow not found." });
    }

    // 4. If departmentCode provided → validate department
    let departmentId = workflow.departmentId;
    if (departmentCode) {
      const department = await Department.findOne({
        where: { departmentCode, organisationId: admin.organisationId }
      });
      if (!department) {
        return res.status(404).send({ message: "Department not found." });
      }
      departmentId = department.id;
    }

    // 5. Update workflow
    await workflow.update({
      workflowName: workflowName || workflow.workflowName,
      description: description || workflow.description,
      departmentId
    });

    return res.status(200).send({
      message: "Workflow updated successfully.",
      workflowToken: workflow.workflowToken
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: error.message || "Failed to update workflow." });
  }
};



// const addStepToWorkflow = async (req, res) => {
// try {
//   const { workflowToken, roleCode, stepName } = req.body;
 
//   if (!workflowToken || !roleCode) {
//     return res.status(400).send({ message: "Required fields missing." });
//   }
 
//   const workflow = await Workflow.findOne({ where: { workflowToken } });
//   if (!workflow) {
//     return res.status(404).send({ message: "Workflow not found." });
//   }
 
//   const role = await Role.findOne({
//     where: {
//       roleCode,
//       organisationId: workflow.organisationId
//     }
//   });
//   if (!role) {
//     return res.status(404).send({ message: "Role not found." });
//   }
 
//   // Get departmentId directly from workflow table
//   const departmentId = workflow.departmentId || null;
 
//   // Get the current maximum stepOrder
//   const lastStep = await WorkflowStep.findOne({
//     where: { workflowId: workflow.id },
//     order: [['stepOrder', 'DESC']]
//   });
 
//   const stepOrder = lastStep ? lastStep.stepOrder + 1 : 1;
//   const workflowStepCode = tokgen.generate();
 
//   await WorkflowStep.create({
//     workflowId: workflow.id,
//     workflowStepCode,
//     stepOrder,
//     departmentId,
//     roleId: role.id,
//     stepName
//   });
 
//   return res.status(201).send({
//     message: "Step added to workflow successfully.",
//     stepOrder,
//     workflowStepCode
//   });
// } catch (error) {
//   return res.status(500).send({ message: error.message || "Failed to add step to workflow." });
// }
 
// };



const addStepToWorkflow = async (req, res) => {
  try {
    const { workflowToken, roleCode, stepName, departmentCode } = req.body;

    if (!workflowToken || !roleCode) {
      return res.status(400).send({ message: "Required fields missing." });
    }

    // Validate workflow
    const workflow = await Workflow.findOne({ where: { workflowToken } });
    if (!workflow) {
      return res.status(404).send({ message: "Workflow not found." });
    }

    // Validate Role
    const role = await Role.findOne({
      where: {
        roleCode,
        organisationId: workflow.organisationId
      }
    });
    if (!role) {
      return res.status(404).send({ message: "Role not found." });
    }

    // -------------------------------
    //  NEW: Department Handling Logic
    // -------------------------------
    let departmentId = workflow.departmentId || null;

    if (departmentCode) {
      const department = await Department.findOne({
        where: {
          departmentCode,
          organisationId: workflow.organisationId
        }
      });

      if (!department) {
        return res.status(404).send({ message: "Department not found." });
      }

      departmentId = department.id; // override workflow department
    }

    // Get current max stepOrder
    const lastStep = await WorkflowStep.findOne({
      where: { workflowId: workflow.id },
      order: [['stepOrder', 'DESC']]
    });

    const stepOrder = lastStep ? lastStep.stepOrder + 1 : 1;
    const workflowStepCode = tokgen.generate();

    // Create Step
    await WorkflowStep.create({
      workflowId: workflow.id,
      workflowStepCode,
      stepOrder,
      departmentId,
      roleId: role.id,
      stepName
    });

    return res.status(201).send({
      message: "Step added to workflow successfully.",
      stepOrder,
      workflowStepCode
    });

  } catch (error) {
    return res.status(500).send({
      message: error.message || "Failed to add step to workflow."
    });
  }
};


const updateWorkflowStep = async (req, res) => {
  try {
    const { workflowToken, workflowStepCode, stepName, roleCode, departmentCode } = req.body;

    if (!workflowToken || !workflowStepCode) {
      return res.status(400).send({ message: "workflowToken and workflowStepCode are required." });
    }

    // Find workflow
    const workflow = await Workflow.findOne({ where: { workflowToken } });
    if (!workflow) return res.status(404).send({ message: "Workflow not found." });

    // Find workflow step within that workflow
    const step = await WorkflowStep.findOne({
      where: { workflowStepCode, workflowId: workflow.id }
    });
    if (!step) return res.status(404).send({ message: "Step not found in this workflow." });

    // Update role if provided
    if (roleCode) {
      const role = await Role.findOne({
        where: { roleCode, organisationId: workflow.organisationId }
      });
      if (!role) return res.status(404).send({ message: "Role not found." });
      step.roleId = role.id;
    }

    // Update department if provided
    if (departmentCode) {
      const department = await Department.findOne({
        where: { departmentCode, organisationId: workflow.organisationId }
      });
      if (!department) return res.status(404).send({ message: "Department not found." });
      step.departmentId = department.id;
    }

    if (stepName) step.stepName = stepName;

    await step.save();

    return res.status(200).send({ message: "Step updated successfully." });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to update step." });
  }
};

// Delete workflow step
const deleteWorkflowStep = async (req, res) => {
  try {
    const { workflowToken, workflowStepCode } = req.body;

    if (!workflowToken || !workflowStepCode) {
      return res.status(400).send({ message: "workflowToken and workflowStepCode are required." });
    }

    // Find workflow
    const workflow = await Workflow.findOne({ where: { workflowToken } });
    if (!workflow) return res.status(404).send({ message: "Workflow not found." });

    // Find workflow step within that workflow
    const step = await WorkflowStep.findOne({
      where: { workflowStepCode, workflowId: workflow.id }
    });
    if (!step) return res.status(404).send({ message: "Step not found in this workflow." });

    const workflowId = step.workflowId;
    const stepOrder = step.stepOrder;

    await step.destroy();

    // Shift all later steps up by 1
    await WorkflowStep.increment(
      { stepOrder: -1 },
      {
        where: {
          workflowId,
          stepOrder: { [Op.gt]: stepOrder }
        }
      }
    );

    return res.status(200).send({ message: "Step deleted and order adjusted." });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to delete step." });
  }
};

const insertWorkflowStep = async (req, res) => {
  try {
    const { workflowToken, roleCode, stepName, departmentCode, insertAt } = req.body;

    if (!workflowToken || !roleCode || !insertAt) {
      return res.status(400).send({ message: "workflowToken, roleCode, insertAt required." });
    }

    const workflow = await Workflow.findOne({ where: { workflowToken } });
    if (!workflow) return res.status(404).send({ message: "Workflow not found." });

    const role = await Role.findOne({
      where: { roleCode, organisationId: workflow.organisationId }
    });
    if (!role) return res.status(404).send({ message: "Role not found." });

    let departmentId = null;
    if (departmentCode) {
      const department = await Department.findOne({
        where: { departmentCode, organisationId: workflow.organisationId }
      });
      if (!department) return res.status(404).send({ message: "Department not found." });
      departmentId = department.id;
    }

    // Shift all existing steps >= insertAt down by 1
    await WorkflowStep.increment(
      { stepOrder: 1 },
      {
        where: {
          workflowId: workflow.id,
          stepOrder: { [Op.gte]: insertAt }
        }
      }
    );

    const workflowStepCode = tokgen.generate();

    await WorkflowStep.create({
      workflowId: workflow.id,
      workflowStepCode,
      stepOrder: insertAt,
      departmentId,
      roleId: role.id,
      stepName
    });

    return res.status(201).send({
      message: "Step inserted successfully.",
      workflowStepCode,
      stepOrder: insertAt
    });
  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to insert step." });
  }
};

// const getWorkflows = async (req, res) => {
//   try {
//     const { adminToken } = req.body;
//     if (!adminToken) return res.status(400).send({ message: "adminToken is required." });

//     const admin = await Admin.findOne({ where: { adminToken } });
//     if (!admin) return res.status(404).send({ message: "Admin not found." });

//     const workflows = await Workflow.findAll({
//       where: { organisationId: admin.organisationId },
//       attributes: ["workflowToken", "workflowName", "description"]
//     });

//     return res.status(200).send({
//       message: "Workflows fetched successfully.",
//       workflows
//     });

//   } catch (error) {
//     return res.status(500).send({ message: error.message || "Failed to fetch workflows." });
//   }
// };


const getWorkflows = async (req, res) => {
  try {
    const { adminToken } = req.body;
    if (!adminToken) return res.status(400).send({ message: "adminToken is required." });

    const admin = await Admin.findOne({ where: { adminToken } });
    if (!admin) return res.status(404).send({ message: "Admin not found." });

    const workflows = await Workflow.findAll({
      where: { organisationId: admin.organisationId },
      attributes: ["workflowToken", "workflowName", "description", "departmentId"],
      include: [
        {
          model: Department,
          as: "department",
          attributes: ["departmentName","departmentCode"],
          required: false,  // <-- important (department is optional)
        }
      ]
    });

    // Format response to attach departmentName
    const formatted = workflows.map(w => ({
      workflowToken: w.workflowToken,
      workflowName: w.workflowName,
      description: w.description,
      departmentName: w.department ? w.department.departmentName : null,
      departmentCode: w.department ? w.department.departmentCode : null
    }));

    return res.status(200).send({
      message: "Workflows fetched successfully.",
      workflows: formatted
    });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to fetch workflows." });
  }
};



const getWorkflowSteps = async (req, res) => {
  try {
    const { workflowToken } = req.body;

    if (!workflowToken) {
      return res.status(400).send({ message: "workflowToken is required." });
    }

    const workflow = await Workflow.findOne({ where: { workflowToken } });
    if (!workflow) {
      return res.status(404).send({ message: "Workflow not found." });
    }

    const steps = await WorkflowStep.findAll({
      where: { workflowId: workflow.id },
      order: [["stepOrder", "ASC"]],
      attributes: ["workflowStepCode", "stepOrder", "stepName", "departmentId", "roleId"],
      include: [
        { model: Role, as: "role", attributes: ["roleName", "roleCode"] },
        { model: Department, as: "department", attributes: ["departmentName", "departmentCode"] }
      ]
    });

    return res.status(200).send({
      message: "Workflow steps fetched successfully.",
      workflow: {
        workflowToken: workflow.workflowToken,
        workflowName: workflow.workflowName,
        steps
      }
    });
  } catch (error) {
    console.error("Error fetching workflow steps:", error);
    return res.status(500).send({ message: error.message || "Failed to fetch workflow steps." });
  }
};


module.exports = {
  createWorkflow,
  addStepToWorkflow,
  updateWorkflowStep,
  insertWorkflowStep,
  deleteWorkflowStep,
  getWorkflowSteps,
  getWorkflows,
  editWorkflow
  
};




