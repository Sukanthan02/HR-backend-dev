const db = require("../../../models");
const Job = db.job;
const JobInfo = db.jobinfo;
const Employee = db.employee;
  const emailService = require("../../../middleware/email.service");
const { Op } = require("sequelize");
const WorkflowStep = db.workflowstep;
const JobStep = db.jobstep;
const Department = db.department;
const JobStatus=db.jobstatus;
const Workflow = db.workflow;
const TokenGenerator = require("uuid-token-generator");
const tokgen = new TokenGenerator(256, TokenGenerator.BASE62);
const moment = require('moment-timezone');
const JobApplication=db.jobApplication;
const ParsedResume=db.parsedResume
const Sequelize = db.sequelize;
const JobApplicationStatus = db.jobApplicationStatus;
const Source=db.source;

const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI("AIzaSyDhZfQvddp3mH2sjV7A_PTqbd56-BxT41I");


const createJob = async (req, res) => {
  try {
    const {
      employeeToken,       // HR who is creating the job
      title,
      description,
      departmentCode,
      workflowToken,
      location,
      experienceLevel,
      noOfPositions,
      jobType,
      dueDate,
      priorityLevel,
      salaryRange,
      requirements,
      skills
    } = req.body;

    // 1. Validate required fields
    if (!employeeToken || !title || !departmentCode || !workflowToken) {
      return res.status(400).send({ message: "Required fields missing." });
    }

    // 2. Validate HR (employee)
    const employee = await Employee.findOne({ where: { employeeToken } });
    if (!employee) return res.status(404).send({ message: "HR not found." });

    const organisationId = employee.organisationId;

    // 3. Resolve department
    const department = await Department.findOne({ 
      where: { departmentCode, organisationId } 
    });
    if (!department) return res.status(404).send({ message: "Department not found." });

    // 4. Resolve workflow
    const workflow = await Workflow.findOne({ 
      where: { workflowToken, organisationId } 
    });
    if (!workflow) return res.status(404).send({ message: "Workflow not found." });

    // 5. Generate job token
    const jobToken = tokgen.generate();

    // 6. Generate unique jobCode: JOB-xxxxx
    let jobCode;
    let isUnique = false;

    while (!isUnique) {
      const randomNum = Math.floor(10000 + Math.random() * 90000);  // 5 digit number
      jobCode = `JOB-${randomNum}`;

      const exists = await Job.findOne({ where: { jobCode } });
      if (!exists) isUnique = true;
    }

    // 7. Create Job with default statusId = 1
    const job = await Job.create({
      jobToken,
      jobCode,
      title,
      description,
      departmentId: department.id,
      organisationId,
      workflowId: workflow.id,
      createdBy: employee.id,
      jobStatusId: 1 // default to 1
    });

    // 8. Create JobInfo
    const jobInfo = await JobInfo.create({
      jobId: job.id,
      location,
      experienceLevel,
      jobType,
      dueDate,
      noOfPositions,
      salaryRange,
      priorityLevel,
      requirements,
      skills
    });

    return res.status(201).send({
      message: "Job created successfully.",
      job: {
        jobToken: job.jobToken,
        jobCode: job.jobCode,
        title: job.title,
        departmentCode: department.departmentCode,
        workflowToken: workflow.workflowToken,
        jobInfo
      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: error.message || "Failed to create job." });
  }
};

const createJobStepsFromWorkflow = async (req, res) => {
  try {
    const { jobToken } = req.body;
 
    // 1. Validate required field
    if (!jobToken) {
      return res.status(400).send({ message: "Job token is required." });
    }
 
    // 2. Get the job
    const job = await Job.findOne({ where: { jobToken } });
    if (!job) return res.status(404).send({ message: "Job not found." });
 
    // 3. Get workflow steps for the job's workflow
    const workflowSteps = await WorkflowStep.findAll({
      where: { workflowId: job.workflowId },
      order: [["stepOrder", "ASC"]],
    });
 
    if (!workflowSteps.length) {
      return res.status(404).send({ message: "Workflow steps not found." });
    }
 
    // 4. Create job steps
    const jobSteps = [];
    for (let i = 0; i < workflowSteps.length; i++) {
      const step = workflowSteps[i];
      const statusId = i === 0 ? 2 : 1; // First step = Open (2), rest = Pending (1)
 
      const jobStep = await JobStep.create({
        jobId: job.id,
        workflowStepId: step.id,
        jobStepStatusID: statusId,
      });
 
      jobSteps.push(jobStep);
    }
 
    return res.status(201).send({
      message: "Job steps created successfully.",
      jobSteps: jobSteps.map(step => ({
        id: step.id,
        jobId: step.jobId,
        workflowStepId: step.workflowStepId,
        jobStepStatusID: step.jobStepStatusID
      }))
    });
 
  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: error.message || "Failed to create job steps." });
  }
};


// const getAllJobsByHR = async (req, res) => {
//   try {
//     const { employeeToken } = req.body;

//     if (!employeeToken) {
//       return res.status(400).send({ message: "Employee token is required." });
//     }

//     const employee = await Employee.findOne({ where: { employeeToken } });
//     if (!employee) return res.status(404).send({ message: "HR not found." });

//     const jobs = await Job.findAll({
//       where: { createdBy: employee.id },
//       include: [
//         { model: Department, as: "department", attributes: ["departmentName"] },
//         { model: Workflow, as: "workflow", attributes: ["workflowName"] },
//         { model: db.jobstatus, as: "jobStatus", attributes: ["statusName"] }
//       ],
//       order: [["createdAt", "DESC"]]
//     });

//     if (!jobs.length) {
//       return res.status(200).send({ message: "No jobs found for this HR." });
//     }

//     const formattedJobs = jobs.map(job => ({
//       jobToken: job.jobToken,
//       jobCode:job.jobCode,
//       title: job.title,
//       departmentName: job.department?.departmentName || null,
//       workflowName: job.workflow?.workflowName || null,
//       statusName: job.jobStatus?.statusName || null
//     }));

//     return res.status(200).send({
//       message: "Jobs fetched successfully.",
//       jobs: formattedJobs
//     });

//   } catch (error) {
//     console.error(error);
//     return res.status(500).send({ message: error.message || "Failed to fetch jobs." });
//   }
// };

const getAllJobsByHR = async (req, res) => {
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
      where: { createdBy: employee.id },
      include: [
        { model: Department, as: "department", attributes: ["departmentName"] },
        { model: Workflow, as: "workflow", attributes: ["workflowName"] },
        { model: db.jobstatus, as: "jobStatus", attributes: ["statusName"] },
        { model: db.jobinfo, as: "jobInfo", attributes: ["dueDate", "noOfPositions"] },
        { model: Employee, as: "creator", attributes: ["name"] } // ✅ added
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobs.length) {
      return res.status(200).send({ message: "No jobs found for this HR." });
    }

    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      title: job.title,
      departmentName: job.department?.departmentName || null,
      workflowName: job.workflow?.workflowName || null,
      statusName: job.jobStatus?.statusName || null,
      dueDate: job.jobInfo?.dueDate || null,
      noOfPositions: job.jobInfo?.noOfPositions || null,
      createdByName: job.creator?.name || null // ✅ result
    }));

    return res.status(200).send({
      message: "Jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({
      message: error.message || "Failed to fetch jobs."
    });
  }
};




const getJobStepsDetails = async (req, res) => {
  try {
    const { jobToken } = req.body;

    if (!jobToken) {
      return res.status(400).send({ message: "Job token is required." });
    }

    // 1. Find job with related info
    const job = await Job.findOne({
      where: { jobToken },
      include: [
        { model: Department, as: "department", attributes: ["departmentName"] },
        { model: Workflow, as: "workflow", attributes: ["workflowName"] },
        { model: db.jobstatus, as: "jobStatus", attributes: ["statusName"] },
        { model: JobInfo, as: "jobInfo" }, // ✅ requires Job.hasOne(JobInfo, { as: "jobInfo" })
        { model: Employee, as: "creator", attributes: ["id", "name"] } // ✅ createdBy alias
      ]
    });

    if (!job) return res.status(404).send({ message: "Job not found." });

    // 2. Fetch Job Steps with associations
    const jobSteps = await JobStep.findAll({
      where: { jobId: job.id },
      include: [
        {
          model: WorkflowStep,
          as: "workflowStep",
          attributes: ["stepName", "stepOrder"]
        },
        {
          model: Employee,
          as: "approver",   // ✅ matches your alias
          attributes: ["id", "name"]
        },
        {
          model: db.jobstepstatus,
          as: "jobStepStatus",
          attributes: ["statusName"]
        }
      ],
      order: [["createdAt", "ASC"]]
    });

    // 3. Format job steps
    const formattedSteps = jobSteps.map(step => ({
      stepId: step.id,
      stepName: step.workflowStep?.stepName || null,
      stepOrder: step.workflowStep?.stepOrder || null,
      statusName: step.jobStepStatus?.statusName || "Pending",
      approvedBy: step.approver?.name || null,   // ✅ approver alias
      approvedAt: step.approvedAt || null
    }));

    // 4. Response
    return res.status(200).send({
      message: "Job details fetched successfully.",
      job: {
        jobToken: job.jobToken,
        title: job.title,
         jobCode: job.jobCode,
        description: job.description,
        department: job.department?.departmentName || null,
        workflow: job.workflow?.workflowName || null,
        status: job.jobStatus?.statusName || null,
        createdBy: job.creator?.name || null,
        jobInfo: job.jobInfo || null,
        steps: formattedSteps
      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: error.message || "Failed to fetch job details." });
  }
};



const jobDetails = async (req, res) => {
  try {
    const { jobToken } = req.body;

    if (!jobToken) {
      return res.status(400).json({ message: "jobToken is required" });
    }

    const job = await Job.findOne({
      where: { jobToken },
      attributes: ["jobToken", "title", "description"], // fields to return
      include: [
        {
          model: JobInfo,
          as: "jobInfo",
          attributes: ["location", "experienceLevel", "jobType", "salaryRange", "requirements", "skills"] // select fields only
        }
      ]
    });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    return res.status(200).json({ success: true, data: job });
  } catch (error) {
    console.error("Error fetching job details:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message
    });
  }
};




const getPublishedJobsByAdmin = async (req, res) => {
  try {
    const { adminToken } = req.body;

    if (!adminToken) {
      return res.status(400).json({ message: "adminToken is required" });
    }

    // Validate Admin
    const admin = await Employee.findOne({
      where: { employeeToken: adminToken, roleCode: "ADMIN" }
    });

    if (!admin) {
      return res.status(403).json({ message: "Unauthorized: Only admin can access this." });
    }

    // Fetch published jobs
    const jobs = await Job.findAll({
      where: { jobStatusId: 5 },
      include: [
        {
          model: JobInfo,
          attributes: ["publishedDate"],
          as: "jobInfo"
        },
        {
          model: Department,
          attributes: ["departmentCode"],
          as: "department"
        },
        {
          model: JobStatus,
          attributes: ["statusName"],
          as: "jobStatus"
        }
      ]
    });

    // Final response format
    const response = jobs.map(job => ({
      title: job.title,
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      description: job.description,
      departmentCode: job.department?.departmentCode || null,
      publishedDate: job.jobInfo?.publishedDate || null,
      statusName: job.jobStatus?.statusName || null
    }));

    return res.status(200).json({
      message: "Published jobs fetched successfully.",
      jobs: response
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: error.message || "Failed to fetch published jobs." });
  }
};

const getDepartmentsByHr = async (req, res) => {
  try {
    const { employeeToken } = req.body;

    if (!employeeToken) {
      return res.status(400).send({ message: "employeeToken is required." });
    }

    // 1. Find employee using the token
    const employee = await Employee.findOne({ where: { employeeToken } });

    if (!employee) {
      return res.status(404).send({ message: "Employee not found." });
    }

    // 2. Fetch department using employee.departmentId
   const department = await Department.findAll({

      where: { organisationId: employee.organisationId },
      attributes: ['departmentName', 'departmentCode']

    });

    return res.status(200).send({
      message: "Department fetched successfully",
      department
    });

  } catch (error) {
    return res.status(500).send({
      message: error.message || "Failed to fetch department."
    });
  }
};







const getJobsByDepartment = async (req, res) => {
  try {
    const { departmentCode } = req.body;

    if (!departmentCode) {
      return res.status(400).send({ message: "departmentCode is required." });
    }

    // 1. Find department using departmentCode
    const department = await Department.findOne({
      where: { departmentCode }
    });

    if (!department) {
      return res.status(404).send({ message: "Department not found." });
    }

    // 2. Get jobs where departmentId matches
    const jobs = await Job.findAll({
      where: { departmentId: department.id },
      attributes: ["jobCode", "title","description"],
    });

    return res.status(200).send({
      message: "Jobs fetched successfully",
      jobs
    });

  } catch (error) {
    return res.status(500).send({
      message: error.message || "Failed to fetch jobs."
    });
  }
};


const getJobApplicationsByJobCode = async (req, res) => {
  try {
    const { jobCode } = req.body;

    if (!jobCode) {
      return res.status(400).send({ message: "jobCode is required." });
    }

    // 1️⃣ Find job by jobCode
    const job = await Job.findOne({ where: { jobCode } });

    if (!job) {
      return res.status(404).send({ message: "Job not found." });
    }

    // 2️⃣ Fetch applications with parsed resume score
    const applications = await JobApplication.findAll({
      where: {
        jobId: job.id,
        activeInd: true
      },
      attributes: [
        "id", // REQUIRED for mapping parsed resume
        "applicantCode",
        "firstName",
        "lastName",
        "email",
        "phone",
        "createdAt"
      ],
      include: [
        {
          model: ParsedResume,
          as: "parsedResume",
          attributes: ["score"],
          required: false // allow applicants without parsed resume
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    // 3️⃣ Format response
    const formatted = applications.map(app => ({
      name: `${app.firstName || ""} ${app.lastName || ""}`.trim(),
      applicantCode: app.applicantCode,
      applicantId: app.id,
      email: app.email,
      mobile: app.phone,
      appliedDate: app.createdAt,
      score: app.parsedResume ? app.parsedResume.score : null
    }));

    return res.status(200).send({
      success: true,
      jobCode,
      jobToken:job.jobToken,
      count: formatted.length,
      applications: formatted
    });

  } catch (error) {
    console.error("Error fetching job applications:", error);
    return res.status(500).send({
      message: "Server error fetching job applications.",
      error: error.message
    });
  }
};


const getApplicantDetails = async (req, res) => {
  try {
    const { applicantCode } = req.body;

    if (!applicantCode) {
      return res.status(400).send({ message: "applicantCode is required." });
    }

    // 1️⃣ Find applicant using applicantCode
    const applicant = await JobApplication.findOne({
      where: { applicantCode, activeInd: true }
    });

    if (!applicant) {
      return res.status(404).send({ message: "Applicant not found." });
    }

    return res.status(200).send({
      success: true,
      applicant
    });

  } catch (error) {
    console.error("Error fetching applicant details:", error);
    return res.status(500).send({
      success: false,
      message: "Server error fetching applicant details.",
      error: error.message
    });
  }
};


// const getParsedResumesByJobCode = async (req, res) => {
//   try {
//     const { jobCode } = req.body;

//     if (!jobCode) {
//       return res.status(400).json({ message: "jobCode is required" });
//     }

//     // 1. Get jobId from Job table
//     const job = await Job.findOne({
//       where: { jobcode: jobCode }
//     });

//     if (!job) {
//       return res.status(404).json({ message: "Invalid jobCode. Job not found." });
//     }

//     const jobId = job.id;

//     // 2. Get Parsed Resume list using jobId (latest to earliest)
//     const resumes = await ParsedResume.findAll({
//       where: { jobId },
//       order: [['parsed_date', 'DESC']] // latest first
//     });

//     // 3. Return result in required format
//     return res.status(200).json(resumes);

//   } catch (error) {
//     console.error("Error in fetching parsed resumes:", error);
//     return res.status(500).json({ message: "Internal Server Error" });
//   }
// };



const getParsedResumesByJobCode = async (req, res) => {
  try {
    const { jobCode } = req.body;

    if (!jobCode) {
      return res.status(400).json({ message: "jobCode is required" });
    }

    // 1. Get jobId from Job table
    const job = await Job.findOne({
      where: { jobcode: jobCode }
    });

    if (!job) {
      return res.status(404).json({ message: "Invalid jobCode. Job not found." });
    }

    const jobId = job.id;

    // 2. Get parsed resumes + jobApplicantCode via join
    const resumes = await ParsedResume.findAll({
      where: { jobId },
      include: [
        {
          model: JobApplication,
          attributes: ["applicantCode"],
          as: "jobApplication",
        }
      ],
      order: [["parsed_date", "DESC"]]
    });

    // 3. Attach jobApplicantCode in final response (flattening)
    const finalResponse = resumes.map(r => ({
      ...r.toJSON(),
      jobApplicantCode: r.jobApplication?.applicantCode || null,
      jobApplication: undefined  // optional: remove nested object
    }));

    return res.status(200).json(finalResponse);

  } catch (error) {
    console.error("Error in fetching parsed resumes:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const getResumeParserHistoryByJobCode = async (req, res) => {
  try {
    const { jobCode } = req.body;

    if (!jobCode) {
      return res.status(400).json({ message: "jobCode is required" });
    }

    // 1️⃣ Find the job first
    const job = await Job.findOne({ where: { jobCode } });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // 2️⃣ Get all parsed resumes for this job
    const parsedResumes = await ParsedResume.findAll({
      where: { jobId: job.id },
      order: [['parsed_date', 'ASC']]
    });

    if (!parsedResumes.length) {
      return res.status(200).json({
        jobName: job.title,
        jobCode: job.jobCode,
        history: []
      });
    }

    // 3️⃣ Create a map with parsed_date as key (including time)
    const historyMap = {};

    parsedResumes.forEach(resume => {
      const parsedDate = resume.parsed_date.toISOString(); // exact date+time as key
      if (!historyMap[parsedDate]) {
        historyMap[parsedDate] = {
          parsed_date: parsedDate,
          count: 0,
          topCandidate: { name: '', score: 0 },
          totalScore: 0,
          avgScore: 0
        };
      }

      historyMap[parsedDate].count += 1;
      historyMap[parsedDate].totalScore += resume.score || 0;

      if ((resume.score || 0) > historyMap[parsedDate].topCandidate.score) {
        historyMap[parsedDate].topCandidate = { name: resume.name, score: resume.score };
      }
    });

    // 4️⃣ Convert map to array and calculate average
    const history = Object.values(historyMap).map(item => ({
      parsed_date: item.parsed_date,
      count: item.count,
      topCandidate: item.topCandidate.name,
      avgScore: item.count ? (item.totalScore / item.count) : 0
    }));

    // 5️⃣ Respond
    res.status(200).json({
      jobName: job.title,
      jobCode: job.jobCode,
      history
    });

  } catch (error) {
    console.error("Error fetching job parsing history:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};



const updateJobApplicationStatus = async (req, res) => {
  try {
    const { applicantCode, statusCode } = req.body;

    // Validate input
    if (!applicantCode || !statusCode) {
      return res.status(400).json({
        message: "Both applicantCode and statusCode are required."
      });
    }

    // 1️⃣ Find the applicant
    const applicant = await JobApplication.findOne({
      where: { applicantCode, activeInd: true }
    });

    if (!applicant) {
      return res.status(404).json({
        message: "Applicant not found."
      });
    }

    // 2️⃣ Find statusId from statusCode
    const status = await JobApplicationStatus.findOne({
      where: { statusCode, activeInd: true }
    });

    if (!status) {
      return res.status(404).json({
        message: "Invalid statusCode. Status not found."
      });
    }

    // 3️⃣ Update Job Application Status
    await applicant.update({ statusId: status.id });

    return res.status(200).json({
      message: "Job application status updated successfully.",
      data: {
        applicantCode: applicant.applicantCode,
        previousStatus: applicant.status,
        updatedStatus: status.statusCode,
        statusName: status.name
      }
    });

  } catch (error) {
    console.error("Error updating job application status:", error);
    return res.status(500).json({
      message: "Server error while updating job application status.",
      error: error.message
    });
  }
};



const getJobApplicationByStatus  = async (req, res) => {
  try {
    const { jobCode, statusCode } = req.body;

    if (!jobCode) {
      return res.status(400).json({ message: "jobCode is required" });
    }

    if (!statusCode) {
      return res.status(400).json({ message: "statusCode is required" });
    }

    // 1️⃣ Get jobId from Job table
    const job = await Job.findOne({ where: { jobcode: jobCode } });
    if (!job) {
      return res.status(404).json({ message: "Invalid jobCode. Job not found." });
    }
    const jobId = job.id;

    // 2️⃣ Get statusId from JobApplicationStatus table
    const status = await JobApplicationStatus.findOne({ where: { statusCode } });
    if (!status) {
      return res.status(404).json({ message: "Invalid statusCode. Status not found." });
    }
    const statusId = status.id;

    // 3️⃣ Get job applications matching jobId and statusId
    const jobApplications = await JobApplication.findAll({
      where: { jobId, statusId },
      attributes: ["id", "applicantCode"]
    });

    const applicationMap = {};
    jobApplications.forEach(app => {
      applicationMap[app.id] = app.applicantCode;
    });

    // 4️⃣ Get parsed resumes for these jobApplications
    const parsedResumes = await ParsedResume.findAll({
      where: { jobId },
      order: [["parsed_date", "DESC"]]
    });

    // 5️⃣ Filter parsed resumes by jobApplicationId and attach applicantCode
    const finalResponse = parsedResumes
      .filter(r => applicationMap[r.jobApplicationId])
      .map(r => ({
        ...r.toJSON(),
        jobApplicantCode: applicationMap[r.jobApplicationId]
      }));

    return res.status(200).json(finalResponse);

  } catch (error) {
    console.error("Error in fetching parsed resumes:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};



// // 
// const getJobApplicationByStatus = async (req, res) => {
//   try {
//     const { jobCode, statusCode } = req.body;

//     if (!jobCode) {
//       return res.status(400).json({ message: "jobCode is required" });
//     }

//     // 1️⃣ Find Job
//     const job = await Job.findOne({ where: { jobCode } });
//     if (!job) {
//       return res.status(404).json({ message: "Job not found" });
//     }

//     // 2️⃣ If statusCode exists → find statusId
//     let statusId = null;

//     if (statusCode) {
//       const status = await JobApplicationStatus.findOne({
//         where: { statusCode }
//       });

//       if (!status) {
//         return res.status(404).json({ message: "Invalid statusCode" });
//       }

//       statusId = status.id;
//     }

//     // 3️⃣ Find all parsed resumes WITH OPTIONAL status filter
//     const whereCondition = { jobId: job.id };

//     if (statusId) {
//       whereCondition.statusId = statusId;   // 👈 filter resumes by status
//     }

//     const parsedResumes = await ParsedResume.findAll({
//       where: whereCondition,
//       order: [['parsed_date', 'ASC']]
//     });

//     if (!parsedResumes.length) {
//       return res.status(200).json({
//         jobName: job.title,
//         jobCode: job.jobCode,
//         history: []
//       });
//     }

//     // 4️⃣ Build history map grouped by parsed_date+time
//     const historyMap = {};

//     parsedResumes.forEach(resume => {
//       const parsedDate = resume.parsed_date.toISOString();

//       if (!historyMap[parsedDate]) {
//         historyMap[parsedDate] = {
//           parsed_date: parsedDate,
//           count: 0,
//           topCandidate: { name: '', score: 0 },
//           totalScore: 0
//         };
//       }

//       historyMap[parsedDate].count++;
//       historyMap[parsedDate].totalScore += resume.score || 0;

//       if ((resume.score || 0) > historyMap[parsedDate].topCandidate.score) {
//         historyMap[parsedDate].topCandidate = {
//           name: resume.name,
//           score: resume.score
//         };
//       }
//     });

//     // 5️⃣ Convert map → array
//     const history = Object.values(historyMap).map(item => ({
//       parsed_date: item.parsed_date,
//       count: item.count,
//       topCandidate: item.topCandidate.name,
//       avgScore: item.count ? item.totalScore / item.count : 0
//     }));

//     // 6️⃣ Send response
//     return res.status(200).json({
//       jobName: job.title,
//       jobCode: job.jobCode,
//       statusCode: statusCode ?? null,
//       history
//     });

//   } catch (error) {
//     console.error("Error fetching job parsing history:", error);
//     res.status(500).json({ message: "Internal server error", error: error.message });
//   }
// };


const sendInterviewMailService = async (req, res) => {
  try {
    const { to, userName, interviewDate } = req.body;

    // Validation
    if (!to || !userName || !interviewDate) {
      return res.status(400).json({
        message: "to, userName, and interviewDate are required"
      });
    }

    // Call email function
    await emailService.sendInterviewSelectionEmail(to, userName, interviewDate);

    return res.status(200).json({
      message: "Interview selection email sent successfully"
    });

  } catch (error) {
    console.error("Error sending interview email:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

const getAllSources = async (req, res) => {
  try {
    const sources = await Source.findAll({
      where: { activeInd: true },
      attributes: ["id", "sourceCode", "sourceName"],
      order: [["sourceName", "ASC"]]
    });

    if (!sources.length) {
      return res.status(404).send({
        message: "No sources found."
      });
    }

    return res.status(200).send({
      message: "Sources fetched successfully.",
      sources
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({
      message: error.message || "Failed to fetch sources."
    });
  }
};

const getParsedResumeByApplicantCode = async (req, res) => {
  try {
    const { applicantCode } = req.body;

    if (!applicantCode) {
      return res.status(400).json({
        message: "applicantCode is required"
      });
    }

    // 1️⃣ Find applicant + parsed resume
    const application = await JobApplication.findOne({
      where: {
        applicantCode,
        activeInd: true
      },
      include: [
        {
          model: ParsedResume,
          as: "parsedResume"
        }
      ]
    });

    if (!application) {
      return res.status(404).json({
        message: "Applicant not found"
      });
    }

    if (!application.parsedResume) {
      return res.status(200).json({
        message: "Resume not parsed yet for this applicant",
        applicant: application
      });
    }

    // 2️⃣ Final formatted response
    return res.status(200).json({
      success: true,
      applicant: {
        applicantCode: application.applicantCode,
        name: `${application.firstName || ""} ${application.lastName || ""}`.trim(),
        email: application.email,
        phone: application.phone,
        experience: application.experience,
        currentCompany: application.currentCompany,
        currentSalary: application.currentSalary,
        expectedSalary: application.expectedSalary,
        noticePeriod: application.noticePeriod,
        statusId: application.statusId,
        jobId: application.jobId
      },
      parsedResume: application.parsedResume
    });

  } catch (error) {
    console.error("Error fetching parsed resume:", error);
    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
};

const generateJobDescriptionAndSkills = async (req, res) => {
  try {
    const { role, experience } = req.body;

    if (!role || !experience) {
      return res.status(400).json({
        message: "role and experience are required"
      });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

    const prompt = `
You are an HR expert.

Generate a professional job description and required skills.

Role: ${role}
Experience Level: ${experience}

Return ONLY valid JSON. Do NOT use markdown or code blocks.

Format:
{
  "jobDescription": "string",
  "skills": ["skill1", "skill2"]
}
`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();

    // ✅ CLEAN MARKDOWN
    const cleanedText = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let aiResponse;
    try {
      aiResponse = JSON.parse(cleanedText);
    } catch (parseError) {
      return res.status(500).json({
        message: "Failed to parse AI response",
        rawResponse: rawText
      });
    }

    return res.status(200).json({
      success: true,
      role,
      experience,
      jobDescription: aiResponse.jobDescription,
      skills: aiResponse.skills
    });

  } catch (error) {
    console.error("Gemini AI Error:", error);
    return res.status(500).json({
      message: "Error generating job description",
      error: error.message
    });
  }
};





module.exports = { 
    createJob ,
    createJobStepsFromWorkflow,
    getAllJobsByHR,
    getJobStepsDetails,
    jobDetails,
    getPublishedJobsByAdmin,
    getDepartmentsByHr,
    getJobsByDepartment,
    getJobApplicationsByJobCode,
    getApplicantDetails,
    getParsedResumesByJobCode,
    getResumeParserHistoryByJobCode,
    getJobApplicationByStatus,
    updateJobApplicationStatus,
    sendInterviewMailService,
    getParsedResumeByApplicantCode,
    getAllSources,
    generateJobDescriptionAndSkills
  };




