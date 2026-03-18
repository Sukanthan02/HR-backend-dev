const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../../../models");
const config = require('../../../config/auth.config');
const Employee = db.employee;
const Role = db.role;
const Department = db.department;
const Workflow = db.workflow;
const Job = db.job;
const JobInfo = db.jobinfo;
const moment = require("moment-timezone");
const { Op } = require("sequelize");
const JobApplication = db.jobApplication;
const Source = db.source
const JobSource = db.jobSource;
const ParsedResume = db.parsedResume;
const fs = require("fs");
const path = require("path");

const hrLogin = async (req, res) => {
  try {
    const { email, password, authCode } = req.body;
    if (!email || !password || !authCode) {
      return res.status(400).send({ message: "Email, password and authcode are required." });
    }

    // Fetch employee with role and portal authorization
    const employee = await Employee.findOne({
      where: { email },
      attributes: ["id", "name", "email", "password", "employeeToken", "organisationId", "roleId", "portalauthorizationid"],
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

    // Verify AuthCode from employee's portal authorization
    if (!employee.portalauthorization || employee.portalauthorization.AUTHCode !== authCode) {
      return res.status(401).send({ message: "Invalid authcode for this employee." });
    }

    const passwordIsValid = bcrypt.compareSync(password, employee.password);
    if (!passwordIsValid) {
      return res.status(401).send({ message: "Invalid password." });
    }

    const accessToken = jwt.sign(
      { id: employee.employeeToken },
      config.secret,
      { expiresIn: "1d" }
    );

    return res.status(200).send({
      message: "Login successful",
      employeeToken: employee.employeeToken,
      accessToken,
      name: employee.name,
      email: employee.email,
      role: employee.role.roleName,
      organisationId: employee.organisationId
    });
  } catch (error) {
    return res
      .status(500)
      .send({ message: error.message || "Failed to login HR." });
  }
};



const getDepartmentsByHR = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    if (!employeeToken) {
      return res.status(400).send({ message: "empployeeToken is required." });
    }

    const employee = await Employee.findOne({ where: { employeeToken } });

    if (!employee) {
      return res.status(404).send({ message: "Employee not found." });
    }

    const departments = await Department.findAll({

      where: { organisationId: employee.organisationId },
      attributes: ['departmentName', 'departmentCode']

    });

    return res.status(200).send({
      message: "Departments fetched successfully",
      departments
    });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to fetch departments." });
  }
};

const getWorkflowsByHR = async (req, res) => {
  try {
    const { employeeToken } = req.body;
    if (!employeeToken) return res.status(400).send({ message: "employeeToken is required." });

    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) return res.status(404).send({ message: "employee not found." });

    const workflows = await Workflow.findAll({
      where: { organisationId: employee.organisationId },
      attributes: ["workflowToken", "workflowName", "description"]
    });

    return res.status(200).send({
      message: "Workflows fetched successfully.",
      workflows
    });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to fetch workflows." });
  }
};





const getApprovedJobsByHR = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    // 1. Validate token
    if (!employeeToken) {
      return res.status(400).send({ message: "Employee token is required." });
    }

    // 2. Validate HR
    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) {
      return res.status(404).send({ message: "HR not found." });
    }

    // 3. Fetch ONLY approved jobs (status 4 & 6) created by this HR
    const jobs = await Job.findAll({
      where: {
        createdBy: employee.id,
        jobStatusId: {
          [Op.in]: [4, 6] // ✅ Approved + Additional Approved State
        }
      },
      include: [
        { model: Department, as: "department", attributes: ["departmentName"] },
        { model: db.jobstatus, as: "jobStatus", attributes: ["statusName"] },
        { model: db.jobinfo, as: "jobInfo", attributes: ["noOfPositions"] }
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobs.length) {
      return res.status(200).send({
        message: "No approved jobs found for this HR."
      });
    }

    // 4. Format response
    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      jobTitle: job.title,
      departmentName: job.department?.departmentName || null,
      noOfPositions: job.jobInfo?.noOfPositions || null,
      createdAt: job.createdAt,
      jobStatusName: job.jobStatus?.statusName || null
    }));

    return res.status(200).send({
      message: "Approved jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({
      message: error.message || "Failed to fetch approved jobs."
    });
  }
};




// ✅ UNIFIED API: Get jobs by status filter for HR
const getJobsByHRStatus = async (req, res) => {
  try {
    const { employeeToken, statusName } = req.body;

    // 1. Validate token
    if (!employeeToken) {
      return res.status(400).send({ message: "Employee token is required." });
    }

    // 2. Validate statusName filter
    if (!statusName) {
      return res.status(400).send({ message: "statusName is required." });
    }

    // 3. Validate HR
    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) {
      return res.status(404).send({ message: "HR not found." });
    }

    // 4. Fetch jobStatusIds based on statusName from database
    let jobStatusIds = [];
    const statusNameLower = statusName.toLowerCase().trim();

    if (statusNameLower === "all") {
      // Fetch all job statuses except id 4
      const allStatuses = await db.jobstatus.findAll({
        where: {
<<<<<<< HEAD
          id: { [db.Sequelize.Op.ne]: 2 }
=======
          id: { [db.Sequelize.Op.ne]: 4 }
>>>>>>> b5cfe2dd01df8b49f8cb1c53f7ed2358ae791be9
        },
        attributes: ["id"]
      });
      jobStatusIds = allStatuses.map(s => s.id);
    } else {
      // Fetch specific jobStatus by statusName
      const jobStatus = await db.jobstatus.findOne({
        where: { statusName: statusNameLower },
        attributes: ["id"]
      });
      if (!jobStatus) {
        return res.status(400).send({
          message: "Invalid statusName. Please provide a valid job status name."
        });
      }
      jobStatusIds = [jobStatus.id];
    }

    // 5. Fetch jobs created by this HR based on filter
    const jobs = await Job.findAll({
      where: {
        createdBy: employee.id,
        jobStatusId: jobStatusIds
      },
      include: [
        {
          model: Department,
          as: "department",
          attributes: ["departmentName"]
        },
        {
          model: db.jobstatus,
          as: "jobStatus",
          attributes: ["statusName"]
        },
        {
          model: db.jobinfo,
          as: "jobInfo",
<<<<<<< HEAD
          attributes: ["noOfPositions", "dueDate"]
=======
          attributes: ["noOfPositions"]
>>>>>>> b5cfe2dd01df8b49f8cb1c53f7ed2358ae791be9
        },
        {
          model: db.jobstep,
          as: "jobSteps",
          attributes: ["remarks", "createdAt"],
          separate: true,
          limit: 1,
          order: [["createdAt", "DESC"]],
          required: false
        },
        {
          model: db.source,
          as: "sources",
          attributes: ["sourceName"],
          required: false
<<<<<<< HEAD
        },
        {
          model: Employee,
          as: "creator",
          attributes: ["name"],
          required: false
=======
>>>>>>> b5cfe2dd01df8b49f8cb1c53f7ed2358ae791be9
        }
      ],
      order: [["createdAt", "DESC"]],
      subQuery: false
    });

    if (!jobs || jobs.length === 0) {
      return res.status(200).send({
        message: `No ${statusName} jobs found for this HR.`,
        jobs: [],
        filter: statusName
      });
    }

    // 6. Format response
    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      jobTitle: job.title,
      departmentName: job.department?.departmentName || null,
      noOfPositions: job.jobInfo?.noOfPositions || null,
<<<<<<< HEAD
      dueDate: job.jobInfo?.dueDate || null,
      createdByName: job.creator?.name || null,
=======
>>>>>>> b5cfe2dd01df8b49f8cb1c53f7ed2358ae791be9
      jobStatusName: job.jobStatus?.statusName || null,
      sources: job.sources?.map(src => src.sourceName) || [],
      remark: job.jobSteps?.[0]?.remarks || null,
      createdAt: job.createdAt
    }));

    return res.status(200).send({
      message: `${statusName} jobs fetched successfully.`,
      jobs: formattedJobs,
      filter: statusName,
      totalCount: jobs.length
    });

  } catch (error) {
    console.error("Error in getJobsByHRStatus:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch jobs."
    });
  }
};







const getRejectedJobsByHR = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    if (!employeeToken) {
      return res.status(400).send({ message: "Employee token is required." });
    }

    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) {
      return res.status(404).send({ message: "HR not found." });
    }

    const jobs = await Job.findAll({
      where: {
        createdBy: employee.id,
        jobStatusId: 3 // Rejected
      },
      include: [
        { model: Department, as: "department", attributes: ["departmentName"] },
        { model: db.jobstatus, as: "jobStatus", attributes: ["statusName"] },
        { model: db.jobinfo, as: "jobInfo", attributes: ["noOfPositions"] },
        {
          model: db.jobstep,
          as: "jobSteps", // ✅ FIXED ALIAS
          attributes: ["remarks", "createdAt"],
          limit: 1,
          order: [["createdAt", "DESC"]]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobs.length) {
      return res.status(200).send({ message: "No rejected jobs found for this HR." });
    }

    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      jobTitle: job.title,
      departmentName: job.department?.departmentName || null,
      noOfPositions: job.jobInfo?.noOfPositions || null,
      createdAt: job.createdAt,
      jobStatusName: job.jobStatus?.statusName || null,
      remark: job.jobSteps?.[0]?.remarks || null // ✅ CORRECT
    }));

    return res.status(200).send({
      message: "Rejected jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({
      message: error.message || "Failed to fetch rejected jobs."
    });
  }
};


const getPublishedJobsByHR = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    // 1. Validate token
    if (!employeeToken) {
      return res.status(400).send({ message: "Employee token is required." });
    }

    // 2. Validate HR
    const employee = await Employee.findOne({
      where: { employeeToken }
    });

    if (!employee) {
      return res.status(404).send({ message: "HR not found." });
    }

    // 3. Get published jobs created by this HR
    const jobs = await Job.findAll({
      where: {
        createdBy: employee.id,
        jobStatusId: 5 // ✅ Published
      },
      include: [
        {
          model: Department,
          as: "department",
          attributes: ["departmentName"]
        },
        {
          model: Workflow,
          as: "workflow",
          attributes: ["workflowName"]
        },
        {
          model: db.jobstatus,
          as: "jobStatus",
          attributes: ["statusName"]
        },
        { model: db.jobinfo, as: "jobInfo", attributes: ["noOfPositions"] },
        {
          model: db.source,
          as: "sources",
          attributes: ["sourceName"] // 👈 SOURCE NAMES
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobs.length) {
      return res.status(404).send({
        message: "No published jobs found for this HR."
      });
    }

    // 4. Format response
    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      title: job.title,
      noOfPositions: job.jobInfo?.noOfPositions || null,
      departmentName: job.department?.departmentName || null,
      workflowName: job.workflow?.workflowName || null,
      statusName: job.jobStatus?.statusName || null,
      sources: job.sources?.map(src => src.sourceName) || [] // ✅ MULTIPLE SOURCES
    }));

    return res.status(200).send({
      message: "Published jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({
      message: error.message || "Failed to fetch published jobs."
    });
  }
};



// const getPublishedJobsByHR = async (req, res) => {
//   try {
//     const { employeeToken } = req.body;

//     // 1. Validate token
//     if (!employeeToken) {
//       return res.status(400).send({ message: "Employee token is required." });
//     }

//     // 2. Validate HR
//     const employee = await Employee.findOne({ where: { employeeToken } });
//     if (!employee) return res.status(404).send({ message: "HR not found." });

//     // 3. Get only approved jobs created by this HR (status = 2)
//     const jobs = await Job.findAll({
//       where: { createdBy: employee.id, jobStatusId: 5 }, // ✅ approved only
//       include: [
//         { model: Department, as: "department", attributes: ["departmentName"] },
//         { model: Workflow, as: "workflow", attributes: ["workflowName"] },
//         { model: db.jobstatus, as: "jobStatus", attributes: ["statusName"] }
//       ],
//       order: [["createdAt", "DESC"]]
//     });

//     if (!jobs.length) {
//       return res.status(404).send({ message: "No approved jobs found for this HR." });
//     }

//     // 4. Format response
//     const formattedJobs = jobs.map(job => ({
//       jobToken: job.jobToken,
//       title: job.title,
//       departmentName: job.department?.departmentName || null,
//       workflowName: job.workflow?.workflowName || null,
//       statusName: job.jobStatus?.statusName || null
//     }));

//     return res.status(200).send({
//       message: "Approved jobs fetched successfully.",
//       jobs: formattedJobs
//     });

//   } catch (error) {
//     console.error(error);
//     return res.status(500).send({ message: error.message || "Failed to fetch approved jobs." });
//   }
// };



// const publishJob = async (req, res) => {
//   try {
//     const { jobToken, employeeToken } = req.body;

//     // 1. Validate input
//     if (!jobToken || !employeeToken) {
//       return res.status(400).send({ message: "Job token and Employee token are required." });
//     }

//     // 2. Validate HR
//     const employee = await Employee.findOne({ where: { employeeToken } });
//     if (!employee)
//       return res.status(404).send({ message: "HR not found." });

//     // 3. Find Job
//     const job = await Job.findOne({ where: { jobToken, createdBy: employee.id } });
//     if (!job)
//       return res.status(404).send({ message: "Job not found or not created by this HR." });

//     // 4. Update Job Status → Published (5)
//     job.jobStatusId = 5;
//     await job.save();

//     // 5. ⭐ Find related JobInfo and update publishedDate
//     const jobInfo = await JobInfo.findOne({ where: { jobId: job.id } });

//     if (jobInfo) {
//       jobInfo.publishedDate = moment().tz("Asia/Kolkata").toDate();
//       await jobInfo.save();
//     }

//     return res.status(200).send({
//       message: "Job published successfully.",
//       job: {
//         jobToken: job.jobToken,
//         title: job.title,
//         jobStatusId: job.jobStatusId,
//         publishedDate: jobInfo ? jobInfo.publishedDate : null
//       }
//     });

//   } catch (error) {
//     console.error(error);
//     return res.status(500).send({ message: error.message || "Failed to publish job." });
//   }
// };

// controller/jobApplication.controller.js

const publishJob = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { jobToken, employeeToken, sourceCodes } = req.body;

    // 1. Validate input
    if (!jobToken || !employeeToken) {
      await transaction.rollback();
      return res.status(400).send({
        message: "Job token and Employee token are required."
      });
    }

    if (!Array.isArray(sourceCodes) || sourceCodes.length === 0) {
      await transaction.rollback();
      return res.status(400).send({
        message: "At least one sourceCode is required."
      });
    }

    // 2. Validate HR
    const employee = await Employee.findOne({
      where: { employeeToken }
    });

    if (!employee) {
      await transaction.rollback();
      return res.status(404).send({ message: "HR not found." });
    }

    // 3. Find Job
    const job = await Job.findOne({
      where: {
        jobToken,
        createdBy: employee.id
      }
    });

    if (!job) {
      await transaction.rollback();
      return res.status(404).send({
        message: "Job not found or not created by this HR."
      });
    }

    // 4. Update Job Status → Published (5)
    job.jobStatusId = 5;
    await job.save({ transaction });

    // 5. Update publishedDate in JobInfo
    const jobInfo = await JobInfo.findOne({
      where: { jobId: job.id }
    });

    if (jobInfo) {
      jobInfo.publishedDate = moment()
        .tz("Asia/Kolkata")
        .toDate();
      await jobInfo.save({ transaction });
    }

    // 6. Fetch sources by sourceCode
    const sources = await Source.findAll({
      where: {
        sourceCode: sourceCodes
      }
    });

    if (sources.length !== sourceCodes.length) {
      await transaction.rollback();
      return res.status(400).send({
        message: "One or more sourceCodes are invalid."
      });
    }

    // 7. Clear old mappings (safe re-publish)
    await JobSource.destroy({
      where: { jobId: job.id },
      transaction
    });

    // 8. Insert into job_sources
    const jobSourcePayload = sources.map(source => ({
      jobId: job.id,
      sourceId: source.id
    }));

    await JobSource.bulkCreate(jobSourcePayload, { transaction });

    // 9. Commit transaction
    await transaction.commit();

    return res.status(200).send({
      message: "Job published successfully.",
      job: {
        jobToken: job.jobToken,
        title: job.title,
        jobStatusId: job.jobStatusId,
        publishedDate: jobInfo ? jobInfo.publishedDate : null,
        sources: sources.map(s => ({
          sourceCode: s.sourceCode,
          sourceName: s.sourceName
        }))
      }
    });

  } catch (error) {
    await transaction.rollback();
    console.error(error);
    return res.status(500).send({
      message: error.message || "Failed to publish job."
    });
  }
};


const onHoldJob = async (req, res) => {
  try {
    const { jobToken, employeeToken } = req.body;

    // 1. Validate input
    if (!jobToken || !employeeToken) {
      return res.status(400).send({ message: "Job token and Employee token are required." });
    }

    // 2. Validate HR
    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee)
      return res.status(404).send({ message: "HR not found." });

    // 3. Find Job
    const job = await Job.findOne({ where: { jobToken, createdBy: employee.id } });
    if (!job)
      return res.status(404).send({ message: "Job not found or not created by this HR." });

    // 4. Update Job Status → Published (5)
    job.jobStatusId = 6;
    await job.save();

    // 5. ⭐ Find related JobInfo and update publishedDate


    return res.status(200).send({
      message: "Job published successfully.",
      job: {
        jobToken: job.jobToken,
        title: job.title,


      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: error.message || "Failed to publish job." });
  }
};




const getAppliedJobsByOrganisation = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    if (!employeeToken) {
      return res.status(400).send({ message: "employeeToken is required." });
    }

    // 1. Find employee → get organisationId
    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) {
      return res.status(404).send({ message: "Employee not found." });
    }

    const organisationId = employee.organisationId;

    // 2. Get all jobs for this organisation
    const jobs = await Job.findAll({
      where: { organisationId },
      attributes: ["id", "jobToken", "title", "organisationId"]
    });

    if (!jobs.length) {
      return res.status(404).send({ message: "No jobs found for this organisation." });
    }

    const jobIds = jobs.map(j => j.id);

    // 3. Get all applications for these jobs
    const applications = await JobApplication.findAll({
      where: { jobId: jobIds },
      order: [["createdAt", "DESC"]]
    });

    if (!applications.length) {
      return res.status(404).send({ message: "No applications found for this organisation." });
    }

    // 4. Map job details with applications
    const jobMap = {};
    jobs.forEach(job => {
      jobMap[job.id] = {
        jobToken: job.jobToken,
        title: job.title,
        organisationId: job.organisationId
      };
    });

    const formattedApps = applications.map(app => {
      const jobDetails = jobMap[app.jobId] || {};
      return {
        applicationId: app.id,
        firstName: app.firstName,
        lastName: app.lastName,
        email: app.email,
        phone: app.phone,
        highestDegree: app.highestDegree,
        experience: app.experience,
        currentCompany: app.currentCompany,
        resume: app.resume,
        status: app.status,
        appliedAt: app.createdAt,
        jobTitle: jobDetails.title || null,
        jobToken: jobDetails.jobToken || null,
        organisationId: jobDetails.organisationId || null
      };
    });

    return res.status(200).send({
      message: "Applications fetched successfully.",
      applications: formattedApps
    });

  } catch (error) {
    console.error("Error fetching organisation applications:", error);
    return res.status(500).send({ message: error.message || "Failed to fetch applications." });
  }
};




const getHRDashboardStats = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    // 1. Validate token
    if (!employeeToken) {
      return res.status(400).send({ message: "Employee token is required." });
    }

    // 2. Validate HR
    const employee = await Employee.findOne({
      where: { employeeToken }
    });

    if (!employee) {
      return res.status(404).send({ message: "HR not found." });
    }

    // 3. Fetch counts
    const [
      totalJobs,
      approvedJobs,
      rejectedJobs,
      publishedJobs,
      onHoldJobs
    ] = await Promise.all([
      Job.count({ where: { createdBy: employee.id } }),

      Job.count({
        where: {
          createdBy: employee.id,
          jobStatusId: 2 // Approved
        }
      }),

      Job.count({
        where: {
          createdBy: employee.id,
          jobStatusId: 3 // Rejected
        }
      }),

      Job.count({
        where: {
          createdBy: employee.id,
          jobStatusId: 5 // Published
        }
      }),

      Job.count({
        where: {
          createdBy: employee.id,
          jobStatusId: 6 // On Hold
        }
      })
    ]);

    // 4. Response
    return res.status(200).send({
      message: "HR dashboard statistics fetched successfully.",
      dashboard: {
        totalJobs,
        approvedJobs,
        rejectedJobs,
        publishedJobs,
        onHoldJobs
      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({
      message: error.message || "Failed to fetch HR dashboard stats."
    });
  }
};




const getResumeCountsByJobSources = async (req, res) => {
  try {
    const { employeeToken, jobToken } = req.body;

    if (!employeeToken || !jobToken) {
      return res.status(400).send({
        message: "employeeToken and jobToken are required."
      });
    }

    // Validate HR
    const employee = await Employee.findOne({
      where: { employeeToken }
    });

    if (!employee) {
      return res.status(404).send({ message: "HR not found." });
    }

    // Find Job & Job Code
    const job = await Job.findOne({
      where: {
        jobToken,
        createdBy: employee.id
      },
      attributes: ["id", "jobCode", "title"]
    });

    if (!job) {
      return res.status(404).send({
        message: "Job not found or not created by this HR."
      });
    }

    const jobCode = job.jobCode;

    // Base path = C:\HR\sources\<jobCode>
    const baseFolderPath = path.join("C:\\HR RESUME\\sources", jobCode);

    if (!fs.existsSync(baseFolderPath)) {
      return res.status(404).send({
        message: "Job source folder not found.",
        jobCode
      });
    }

    // Required resume status folders
    const subFolders = ["Analysed", "Uploaded", "Pending", "Failed"];

    // Read all source folders
    const sourceFolders = fs
      .readdirSync(baseFolderPath, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);

    const sourcesResult = [];

    for (const sourceName of sourceFolders) {
      const sourcePath = path.join(baseFolderPath, sourceName);

      const sourceSummary = {
        sourceName,
        subFolders: {}
      };

      for (const sub of subFolders) {
        const subPath = path.join(sourcePath, sub);

        let pdfCount = 0;

        if (fs.existsSync(subPath)) {
          const files = fs.readdirSync(subPath);

          pdfCount = files.filter(f =>
            f.toLowerCase().endsWith(".pdf")
          ).length;
        }

        sourceSummary.subFolders[sub] = pdfCount;
      }

      sourcesResult.push(sourceSummary);
    }

    return res.status(200).send({
      message: "Resume counts fetched successfully.",
      job: {
        jobToken,
        jobCode,
        title: job.title
      },
      sources: sourcesResult
    });

  } catch (error) {
    console.error("Error reading resume folders:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch resume counts."
    });
  }
};


const getJDjobs = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    // 1. Validate token
    if (!employeeToken) {
      return res.status(400).send({ message: "Employee token is required." });
    }

    // 2. Validate HR
    const employee = await Employee.findOne({
      where: { employeeToken }
    });

    if (!employee) {
      return res.status(404).send({ message: "HR not found." });
    }

    // 3. Get published jobs created by this HR
    const jobs = await Job.findAll({
      where: {
        createdBy: employee.id,
        jobStatusId: 5 // ✅ Published
      },

      order: [["createdAt", "DESC"]]
    });

    if (!jobs.length) {
      return res.status(404).send({
        message: "No published jobs found for this HR."
      });
    }

    // 4. Format response
    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      title: job.title,
      description: job.description

    }));

    return res.status(200).send({
      message: "Published jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({
      message: error.message || "Failed to fetch published jobs."
    });
  }
};

const getResumeParserHistoryByHR = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    // 1️⃣ Validate input
    if (!employeeToken) {
      return res.status(400).json({
        message: "employeeToken is required"
      });
    }

    // 2️⃣ Validate HR
    const employee = await Employee.findOne({
      where: { employeeToken }
    });

    if (!employee) {
      return res.status(404).json({
        message: "HR not found"
      });
    }

    // 3️⃣ Find all jobs created by this HR
    const jobs = await Job.findAll({
      where: {
        createdBy: employee.id
      },
      attributes: ["id", "title", "jobCode", "jobToken"]
    });

    if (!jobs.length) {
      return res.status(200).json([]);
    }

    const jobMap = {};
    jobs.forEach(job => {
      jobMap[job.id] = {
        jobName: job.title,
        jobCode: job.jobCode,
        jobToken: job.jobToken
      };
    });

    const jobIds = jobs.map(job => job.id);

    // 4️⃣ Fetch parsed resumes for ALL HR jobs
    const parsedResumes = await ParsedResume.findAll({
      where: {
        jobId: jobIds
      },
      order: [["createdAt", "ASC"]]
    });

    if (!parsedResumes.length) {
      return res.status(200).json([]);
    }

    // 5️⃣ Group by jobId + parsed_date
    const historyMap = {};

    parsedResumes.forEach(resume => {
      const createdAt = resume.createdAt.toISOString();
      const key = `${resume.jobId}_${createdAt}`;

      if (!historyMap[key]) {
        historyMap[key] = {
          jobName: jobMap[resume.jobId].jobName,
          jobCode: jobMap[resume.jobId].jobCode,
          jobToken: jobMap[resume.jobId].jobToken,
          createdAt: createdAt,
          count: 0
        };
      }

      historyMap[key].count += 1;
    });

    // 6️⃣ Final flattened response
    const response = Object.values(historyMap);

    return res.status(200).json(response);

  } catch (error) {
    console.error("Error fetching resume parser history:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};




const getOverallResumeImportStatusByHR = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    if (!employeeToken) {
      return res.status(400).send({
        message: "employeeToken is required."
      });
    }

    // ✅ Validate HR
    const employee = await Employee.findOne({
      where: { employeeToken }
    });

    if (!employee) {
      return res.status(404).send({ message: "HR not found." });
    }

    // ✅ Get all jobs created by this HR
    const jobs = await Job.findAll({
      where: { createdBy: employee.id },
      attributes: ["jobCode"]
    });

    if (!jobs.length) {
      return res.status(200).send({
        message: "No jobs found for this HR.",
        summary: {
          Uploaded: 0,
          Analysed: 0,
          Pending: 0,
          Failed: 0,
          total: 0,
          successPercentage: 0
        }
      });
    }

    // 🔢 Overall counters
    let Uploaded = 0;
    let Analysed = 0;
    let Pending = 0;
    let Failed = 0;

    // 📂 Loop through each jobCode
    for (const job of jobs) {
      const baseFolderPath = path.join(
        "C:\\HR RESUME\\sources",
        job.jobCode
      );

      if (!fs.existsSync(baseFolderPath)) continue;

      // Source folders (LinkedIn, Naukri, etc.)
      const sourceFolders = fs
        .readdirSync(baseFolderPath, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name);

      for (const source of sourceFolders) {
        const sourcePath = path.join(baseFolderPath, source);

        const uploadedPath = path.join(sourcePath, "Uploaded");
        const analysedPath = path.join(sourcePath, "Analysed");
        const pendingPath = path.join(sourcePath, "Pending");
        const failedPath = path.join(sourcePath, "Failed");

        if (fs.existsSync(uploadedPath)) {
          Uploaded += fs
            .readdirSync(uploadedPath)
            .filter(f => f.toLowerCase().endsWith(".pdf")).length;
        }

        if (fs.existsSync(analysedPath)) {
          Analysed += fs
            .readdirSync(analysedPath)
            .filter(f => f.toLowerCase().endsWith(".pdf")).length;
        }

        if (fs.existsSync(pendingPath)) {
          Pending += fs
            .readdirSync(pendingPath)
            .filter(f => f.toLowerCase().endsWith(".pdf")).length;
        }

        if (fs.existsSync(failedPath)) {
          Failed += fs
            .readdirSync(failedPath)
            .filter(f => f.toLowerCase().endsWith(".pdf")).length;
        }
      }
    }

    const total = Uploaded + Pending + Failed + Analysed;
    const successPercentage =
      total > 0 ? Math.round((Uploaded / total) * 100) : 0;

    // ✅ Final response
    return res.status(200).send({
      message: "Overall resume import status fetched successfully.",
      summary: {
        Uploaded,
        Analysed,
        Pending,
        Failed,
        total,
        successPercentage
      }
    });

  } catch (error) {
    console.error("Error fetching overall resume status:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch overall resume status."
    });
  }
}





const getResumeFilesByJobSource = async (req, res) => {
  try {
    const { employeeToken, jobToken, sourceName } = req.body;

    if (!employeeToken || !jobToken || !sourceName) {
      return res.status(400).send({
        message: "employeeToken, jobToken and sourceName are required."
      });
    }

    // 1️⃣ Validate HR
    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) {
      return res.status(404).send({ message: "HR not found." });
    }

    // 2️⃣ Validate Job
    const job = await Job.findOne({
      where: {
        jobToken,
        createdBy: employee.id
      },
      attributes: ["jobCode", "title"]
    });

    if (!job) {
      return res.status(404).send({
        message: "Job not found or not created by this HR."
      });
    }

    const jobCode = job.jobCode;

    // 3️⃣ Base source folder
    const sourceBasePath = path.join(
      "C:\\HR RESUME\\sources",
      jobCode,
      sourceName
    );

    if (!fs.existsSync(sourceBasePath)) {
      return res.status(404).send({
        message: "Source folder not found.",
        jobCode,
        sourceName
      });
    }

    // 4️⃣ Resume status folders
    const subFolders = ["Analysed", "Uploaded", "Pending", "Failed"];
    const result = {};

    for (const sub of subFolders) {
      const subPath = path.join(sourceBasePath, sub);

      if (!fs.existsSync(subPath)) {
        result[sub] = [];
        continue;
      }

      const files = fs
        .readdirSync(subPath)
        .filter(file => file.toLowerCase().endsWith(".pdf"))
        .map(file => ({
          fileName: file,
          fileType: path.extname(file).replace(".", "").toUpperCase()
        }));

      result[sub] = files;
    }

    return res.status(200).send({
      message: "Resume files fetched successfully.",
      job: {
        jobToken,
        jobCode,
        title: job.title
      },
      sourceName,
      resumes: result
    });

  } catch (error) {
    console.error("Error fetching resume files:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch resume files."
    });
  }
};


const rankApplicants = async (req, res) => {
  try {
    const { employeeToken, jobToken } = req.body;

    // 1️⃣ Validate input
    if (!employeeToken || !jobToken) {
      return res.status(400).send({
        message: "employeeToken and jobToken are required."
      });
    }

    // 2️⃣ Validate HR
    const employee = await Employee.findOne({
      where: { employeeToken }
    });

    if (!employee) {
      return res.status(404).send({
        message: "HR not found."
      });
    }

    // 3️⃣ Find job created by this HR
    const job = await Job.findOne({
      where: {
        jobToken,
        createdBy: employee.id
      },
      attributes: ["id", "jobCode", "title"]
    });

    if (!job) {
      return res.status(404).send({
        message: "Job not found or not created by this HR."
      });
    }

    // 4️⃣ Fetch parsed resumes for this job, ordered by score DESC
    const parsedResumes = await ParsedResume.findAll({
      where: {
        jobId: job.id
      },
      attributes: ["name", "summary", "score"],
      order: [["score", "DESC"]]
    });

    if (!parsedResumes.length) {
      return res.status(200).send({
        success: true,
        message: "No parsed resumes found for this job.",
        jobCode: job.jobCode,
        applicants: []
      });
    }

    // 5️⃣ Assign rank based on score
    const rankedApplicants = parsedResumes.map((resume, index) => ({
      rank: index + 1,
      candidateName: resume.name,
      summary: resume.summary,
      score: resume.score
    }));

    // 6️⃣ Final response
    return res.status(200).send({
      success: true,
      jobCode: job.jobCode,
      jobTitle: job.title,
      totalApplicants: rankedApplicants.length,
      applicants: rankedApplicants
    });

  } catch (error) {
    console.error("Error ranking applicants:", error);
    return res.status(500).send({
      message: "Server error while ranking applicants.",
      error: error.message
    });
  }
};

module.exports = {
  hrLogin,
  getDepartmentsByHR,
  getWorkflowsByHR,
  getJobsByHRStatus,
  getApprovedJobsByHR,
  getRejectedJobsByHR,
  getPublishedJobsByHR,
  publishJob,
  getAppliedJobsByOrganisation,
  onHoldJob,
  getHRDashboardStats,
  getResumeCountsByJobSources,
  getJDjobs
  ,
  getResumeParserHistoryByHR,
  getOverallResumeImportStatusByHR
  , getResumeFilesByJobSource,
  rankApplicants
};
