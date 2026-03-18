const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../../../models");
const config = require('../../../config/auth.config');
const Employee = db.employee;
const Role = db.role;
const Department = db.department;
const Workflow = db.workflow;
const JobInfo = db.jobinfo;
const JobStatus = db.jobstatus;

const JobStep = db.jobstep;

const Job = db.job;
const WorkflowStep = db.workflowstep;


const employeeLogin = async (req, res) => {
  try {
    const { email, password} = req.body;
    if (!email || !password ) {
      return res.status(400).send({ message: "Email, password and authcode are required." });
    }

    // Fetch employee with role and portal authorization
    const employee = await Employee.findOne({
      where: { email },
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["roleCode", "roleName"]
        },
        {
          model: db.portalauthorization,
          as: "portalauthorization",
          attributes: ["id", "AUTHCode"]
        }
      ]
    });

    if (!employee) {
      return res.status(404).send({ message: "Employee not found." });
    }

   

    const passwordIsValid = bcrypt.compareSync(password, employee.password);
    if (!passwordIsValid) {
      return res.status(401).send({ message: "Invalid password." });
    }

    // Generate JWT token
    const accessToken = jwt.sign(
      { id: employee.employeeToken, role: employee.role ? employee.role.roleName : null },
      config.secret,
      { expiresIn: "1d" }
    );

    return res.status(200).send({
      message: "Login successful",
      employeeToken: employee.employeeToken,
      accessToken,
      name: employee.name,
      email: employee.email,
      role: employee.role ? employee.role.roleName : null,
      organisationId: employee.organisationId
    });

  } catch (error) {
    return res
      .status(500)
      .send({ message: error.message || "Failed to login employee." });
  }
};



// const getOpenJobStepsForEmployee = async (req, res) => {
//   try {
//     const { employeeToken } = req.body;

//     // 1. Validate input
//     if (!employeeToken) {
//       return res.status(400).send({ message: "Employee token is required." });
//     }

//     // 2. Find employee with department + role
//     const employee = await Employee.findOne({
//       where: { employeeToken },
//       attributes: ["id", "roleId", "departmentId"]
//     });

//     if (!employee) {
//       return res.status(404).send({ message: "Employee not found." });
//     }

//     const { roleId, departmentId } = employee;

//     // 3. Get all matching workflow steps for role + department
//     const workflowSteps = await WorkflowStep.findAll({
//       where: { roleId, departmentId },
//       attributes: ["id"]
//     });

//     if (!workflowSteps.length) {
//       return res
//         .status(200)
//         .send({ message: "No workflow steps found for this employee.", jobSteps: [] });
//     }

//     const workflowStepIds = workflowSteps.map(ws => ws.id);

//     // 4. Get job steps where status is OPEN and workflowStepId matches
//     const jobSteps = await JobStep.findAll({
//       where: {
//         jobStepStatusID: 2, // OPEN
//         workflowStepId: workflowStepIds
//       },
//       include: [
//         {
//           model: WorkflowStep,
//           as: "workflowStep", // 🔑 must match alias
//           include: [
//             {
//               model: Workflow,
//               as: "workflow", // 🔑 must match alias
//               attributes: ["workflowName", "workflowToken"]
//             },
//             {
//               model: Department,
//               as: "department", // 🔑 must match alias
//               attributes: ["departmentCode", "departmentName"]
//             }
//           ]
//         },
//         {
//           model: Job,
//           as: "job", // 🔑 must match alias
//           attributes: ["title", "jobToken"]
//         }
//       ]
//     });

//     if (!jobSteps.length) {
//       return res
//         .status(200)
//         .send({ message: "No open job steps assigned.", jobSteps: [] });
//     }

//     // 5. Format response
//     return res.status(200).send({
//       message: "Open job steps retrieved successfully.",
//       jobSteps: jobSteps.map((step) => ({
//         jobStepId: step.id,
//         jobTitle: step.job?.title,
//         jobToken: step.job?.jobToken,
//         jobCode: step.job?.jobCode,
//         stepOrder: step.workflowStep?.stepOrder,
//         stepName: step.workflowStep?.stepName,
//         workflowName: step.workflowStep?.workflow?.workflowName,
//         workflowCode: step.workflowStep?.workflowStepCode,
//         department: step.workflowStep?.department?.departmentName || null,
//         status: step.jobStepStatusID
//       }))
//     });
//   } catch (error) {
//     console.error(error);
//     return res
//       .status(500)
//       .send({ message: error.message || "Failed to get job steps." });
//   }
// };



//  const getOpenJobStepsForEmployee = async (req, res) => {
//   try {
//     const { employeeToken } = req.body;

//     // 1️⃣ Validate input
//     if (!employeeToken) {
//       return res.status(400).send({
//         message: "Employee token is required."
//       });
//     }

//     // 2️⃣ Find employee (role + department)
//     const employee = await Employee.findOne({
//       where: { employeeToken },
//       attributes: ["id", "roleId", "departmentId"]
//     });

//     if (!employee) {
//       return res.status(404).send({
//         message: "Employee not found."
//       });
//     }

//     const { roleId, departmentId } = employee;

//     // 3️⃣ Find workflow steps matching role + department
//     const workflowSteps = await WorkflowStep.findAll({
//       where: { roleId, departmentId },
//       attributes: ["id"]
//     });

//     if (!workflowSteps.length) {
//       return res.status(200).send({
//         message: "No workflow steps found for this employee.",
//         jobSteps: []
//       });
//     }

//     const workflowStepIds = workflowSteps.map(step => step.id);

//     // 4️⃣ Find OPEN job steps
//     const jobSteps = await JobStep.findAll({
//       where: {
//         jobStepStatusID: 2, // OPEN
//         workflowStepId: workflowStepIds
//       },
//       include: [
//         {
//           model: WorkflowStep,
//           as: "workflowStep",
//           include: [
//             {
//               model: Workflow,
//               as: "workflow",
//               attributes: ["workflowName", "workflowToken"]
//             },
//             {
//               model: Department,
//               as: "department",
//               attributes: ["departmentCode", "departmentName"]
//             }
//           ]
//         },
//         {
//           model: Job,
//           as: "job",
//           attributes: ["id", "title", "jobToken", "jobCode"],
//           include: [
//             {
//               model: JobInfo,
//               as: "jobInfo",
//               attributes: ["dueDate", "noOfPositions"]
//             },
//             {
//               model: Employee,
//               as: "creator",
//               attributes: ["id", "name"]
//             }
//           ]
//         }
//       ],
//       order: [["createdAt", "DESC"]]
//     });

//     if (!jobSteps.length) {
//       return res.status(200).send({
//         message: "No open job steps assigned.",
//         jobSteps: []
//       });
//     }

//     // 5️⃣ Format response
//     const formattedResponse = jobSteps.map(step => ({
//       jobStepId: step.id,

//       // Job details
//       jobTitle: step.job?.title || null,
//       jobToken: step.job?.jobToken || null,
//       jobCode: step.job?.jobCode || null,

//       // Workflow details
//       stepOrder: step.workflowStep?.stepOrder || null,
//       stepName: step.workflowStep?.stepName || null,
//       workflowName: step.workflowStep?.workflow?.workflowName || null,
//       workflowCode: step.workflowStep?.workflowStepCode || null,

//       // Department
//       department: step.workflowStep?.department?.departmentName || null,

//       // ⭐ New required fields
//       dueDate: step.job?.jobInfo?.dueDate || null,
//       noOfPositions: step.job?.jobInfo?.noOfPositions || 0,
//       createdBy: step.job?.creator?.name || null,

//       status: step.jobStepStatusID
//     }));

//     return res.status(200).send({
//       message: "Open job steps retrieved successfully.",
//       jobSteps: formattedResponse
//     });

//   } catch (error) {
//     console.error("Error in getOpenJobStepsForEmployee:", error);
//     return res.status(500).send({
//       message: error.message || "Failed to get job steps."
//     });
//   }
// };

const getOpenJobStepsForEmployee = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    // 1️⃣ Validate input
    if (!employeeToken) {
      return res.status(400).send({
        message: "Employee token is required."
      });
    }

    // 2️⃣ Find employee (role + department)
    const employee = await Employee.findOne({
      where: { employeeToken },
      attributes: ["id", "roleId", "departmentId"]
    });

    if (!employee) {
      return res.status(404).send({
        message: "Employee not found."
      });
    }

    const { roleId, departmentId } = employee;

    // 3️⃣ Find workflow steps matching role + department
    const workflowSteps = await WorkflowStep.findAll({
      where: { roleId, departmentId },
      attributes: ["id"]
    });

    if (!workflowSteps.length) {
      return res.status(200).send({
        message: "No workflow steps found for this employee.",
        jobSteps: []
      });
    }

    const workflowStepIds = workflowSteps.map(step => step.id);

    // 4️⃣ Find OPEN job steps
    const jobSteps = await JobStep.findAll({
      where: {
        jobStepStatusID: 2, // OPEN
        workflowStepId: workflowStepIds
      },
      include: [
        {
          model: WorkflowStep,
          as: "workflowStep",
          attributes: [
            "id",
            "stepOrder",
            "stepName",
            "workflowStepCode" // ✅ REQUIRED FIELD
          ],
          include: [
            {
              model: Workflow,
              as: "workflow",
              attributes: ["workflowName", "workflowToken"]
            },
            {
              model: Department,
              as: "department",
              attributes: ["departmentCode", "departmentName"]
            }
          ]
        },
        {
          model: Job,
          as: "job",
          attributes: ["id", "title", "jobToken", "jobCode"],
          include: [
            {
              model: JobInfo,
              as: "jobInfo",
              attributes: ["dueDate", "noOfPositions"]
            },
            {
              model: Employee,
              as: "creator",
              attributes: ["id", "name"]
            }
          ]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobSteps.length) {
      return res.status(200).send({
        message: "No open job steps assigned.",
        jobSteps: []
      });
    }

    // 5️⃣ Format response
    const formattedResponse = jobSteps.map(step => ({
      jobStepId: step.id,

      // Job details
      jobTitle: step.job?.title || null,
      jobToken: step.job?.jobToken || null,
      jobCode: step.job?.jobCode || null,

      // Workflow details
      stepOrder: step.workflowStep?.stepOrder || null,
      stepName: step.workflowStep?.stepName || null,
      workflowName: step.workflowStep?.workflow?.workflowName || null,
      workflowStepCode: step.workflowStep?.workflowStepCode || null, // ✅ FIXED

      // Department
      department: step.workflowStep?.department?.departmentName || null,

      // Additional required fields
      dueDate: step.job?.jobInfo?.dueDate || null,
      noOfPositions: step.job?.jobInfo?.noOfPositions || 0,
      createdBy: step.job?.creator?.name || null,

      status: step.jobStepStatusID
    }));

    return res.status(200).send({
      message: "Open job steps retrieved successfully.",
      jobSteps: formattedResponse
    });

  } catch (error) {
    console.error("Error in getOpenJobStepsForEmployee:", error);
    return res.status(500).send({
      message: error.message || "Failed to get job steps."
    });
  }
};




const approveOrRejectJobStep = async (req, res) => {
  try {
    const { jobToken, workflowStepCode, employeeToken, action, remarks } = req.body;

    // 1. Validate input
    if (!jobToken || !workflowStepCode || !employeeToken || !action) {
      return res.status(400).send({ message: "Required fields missing." });
    }

    // 2. Get employee
    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) return res.status(404).send({ message: "Employee not found." });

    // 3. Get job
    const job = await Job.findOne({ where: { jobToken, organisationId: employee.organisationId } });
    if (!job) return res.status(404).send({ message: "Job not found." });

    // 4. Get workflow step directly (using code only)
    const workflowStep = await WorkflowStep.findOne({ where: { workflowStepCode } });
    if (!workflowStep) return res.status(404).send({ message: "Workflow step not found." });

    // 5. Get job step mapped to workflow step
    const jobStep = await JobStep.findOne({
      where: { jobId: job.id, workflowStepId: workflowStep.id }
    });
    if (!jobStep) return res.status(404).send({ message: "Job step not found." });

    // 6. Ensure job step is OPEN
    if (jobStep.jobStepStatusID !== 2) {
      return res.status(400).send({ message: "This job step is not open for action." });
    }

    // 7. Process action
    if (action === "REJECTED") {
      await jobStep.update({
        jobStepStatusID: 4, // Rejected
        approvedByID: employee.id,
        approvedAt: new Date(),
        remarks: remarks || null // Save remarks if provided
      });

      // Mark the whole job as On Hold (2)
      await job.update({ jobStatusId: 3 });

      return res.status(200).send({ message: "Job step rejected successfully. Job marked as On Hold." });
    }

    if (action === "APPROVED") {
      await jobStep.update({
        jobStepStatusID: 3, // Approved
        approvedByID: employee.id,
        approvedAt: new Date(),
        remarks: null // clear remarks on approval
      });

      // 8. Get next step in same workflow
      const nextWorkflowStep = await WorkflowStep.findOne({
        where: {
          workflowId: workflowStep.workflowId,
          stepOrder: workflowStep.stepOrder + 1
        }
      });

      if (nextWorkflowStep) {
        // Open next job step
        const nextJobStep = await JobStep.findOne({
          where: { jobId: job.id, workflowStepId: nextWorkflowStep.id }
        });
        if (nextJobStep) {
          await nextJobStep.update({ jobStepStatusID: 2 }); // Open
        }
      } else {
        // No next step → final approval
        await job.update({ jobStatusId: 4 }); // Completed
      }

      return res.status(200).send({ message: "Job step approved successfully." });
    }

    return res.status(400).send({ message: "Invalid action. Must be approve or reject." });

  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: error.message || "Failed to process job step action." });
  }
};

const getApprovedJobsByEmployee = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    if (!employeeToken) {
      return res.status(400).send({ message: "Employee token is required" });
    }

    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) {
      return res.status(404).send({ message: "Employee not found" });
    }

    const jobs = await Job.findAll({
      where: {
        organisationId: employee.organisationId,
        jobStatusId: 4 // APPROVED JOB
      },
      include: [
        {
          model: JobStep,
          as: "jobSteps",
          where: {
            jobStepStatusID: 3,       // APPROVED STEP
            approvedByID: employee.id
          },
          required: true
        },
        {
          model: JobStatus,
          as: "jobStatus",
          attributes: ["statusName"]
        },
        {
          model: Department,
          as: "department", // 👈 must match association alias
          attributes: ["departmentName"] // 👈 this is what you want
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    return res.status(200).send({
      message: "Approved jobs retrieved successfully",
      jobs
    });

  } catch (error) {
    console.error("getApprovedJobsByEmployee error:", error);
    return res.status(500).send({ message: "Failed to fetch approved jobs" });
  }
};


const getRejectedJobsByEmployee = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    if (!employeeToken) {
      return res.status(400).send({ message: "Employee token is required" });
    }

    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) {
      return res.status(404).send({ message: "Employee not found" });
    }

    const jobs = await Job.findAll({
      where: {
        organisationId: employee.organisationId,
        jobStatusId: 3 // Rejected JOB
      },
      include: [
        {
          model: JobStep,
          as: "jobSteps",
          where: {
            jobStepStatusID: 4,       // APPROVED STEP
            approvedByID: employee.id
          },
          required: true
        },
        {
          model: JobStatus,
          as: "jobStatus",
          attributes: ["statusName"]
        },
        {
          model: Department,
          as: "department", // 👈 must match association alias
          attributes: ["departmentName"] // 👈 this is what you want
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    return res.status(200).send({
      message: "Rejected jobs retrieved successfully",
      jobs
    });

  } catch (error) {
    console.error("getRejectedJobsByEmployee error:", error);
    return res.status(500).send({ message: "Failed to fetch Rejected jobs" });
  }
};



const getPublishedJobsByEmployee = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    if (!employeeToken) {
      return res.status(400).send({ message: "Employee token is required" });
    }

    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) {
      return res.status(404).send({ message: "Employee not found" });
    }

    const jobs = await Job.findAll({
      where: {
        organisationId: employee.organisationId,
        jobStatusId: 5 // Published JOB
      },
      include: [
        {
          model: JobStep,
          as: "jobSteps",
          where: {
            jobStepStatusID: 3,   // APPROVED STEP
            approvedByID: employee.id,
          },
          required: true
        },
        {
          model: JobStatus,
          as: "jobStatus",
          attributes: ["statusName"]
        },
        {
          model: Department,
          as: "department", // 👈 must match association alias
          attributes: ["departmentName"] // 👈 this is what you want
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    return res.status(200).send({
      message: "Published jobs retrieved successfully",
      jobs
    });

  } catch (error) {
    console.error("getApprovedJobsByEmployee error:", error);
    return res.status(500).send({ message: "Failed to fetch Published jobs" });
  }
};

module.exports = {
  employeeLogin,
  approveOrRejectJobStep,
  getOpenJobStepsForEmployee,
  getApprovedJobsByEmployee,
  getRejectedJobsByEmployee,
  getPublishedJobsByEmployee
};

