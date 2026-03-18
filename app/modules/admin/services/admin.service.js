const db = require("../../../models");
const Organisation = db.organisation;
const Admin = db.admin;
const bcrypt = require("bcryptjs");
const TokenGenerator = require("uuid-token-generator");
const tokgen = new TokenGenerator(256, TokenGenerator.BASE62);
const moment = require('moment-timezone');
const Role = db.role;
const Workflow = db.workflow;
const JobInfo = db.jobinfo;

const Employee = db.employee;
const EmployeeInfo = db.employeeinfo;
const Department = db.department;
const Job = db.job;
const Jobstatus = db.jobstatus;
const WorkflowStep = db.workflowstep;
const JobStep = db.jobstep;

const jwt = require('jsonwebtoken');
const config = require('../../../config/auth.config'); // contains jwt secret

// const emailservice = require('../utils/emailservice'); // your email sender
// or whatever you use to generate reset tokens


const registerOrganisationWithAdmin = async (req, res) => {
  const { organisationName, adminName, email, password } = req.body;

  if (!organisationName || !adminName || !email || !password) {
    return res.status(400).send({
      message: "All fields are required (organisationName, adminName, email, password)."
    });
  }

  try {
    // Check if admin email already exists
    const existingAdmin = await Admin.findOne({ where: { email: email } });
    if (existingAdmin) {
      return res.status(400).send({
        message: "Admin with this email already exists."
      });
    }

    // Generate token
    const organisationToken = tokgen.generate();
    const adminToken = tokgen.generate();

    // Set timezone
    const currentIST = moment().tz('Asia/Kolkata').toDate();

    // Start transaction
    const result = await db.sequelize.transaction(async (t) => {
      // Create organisation
      const organisation = await Organisation.create({
        organisationName,
        organisationToken,
        createdAt: currentIST,
        updatedAt: currentIST
      }, { transaction: t });

      // Create admin for the organisation
      const admin = await Admin.create({
        organisationId: organisation.id,
        name: adminName,
        email,
        password: bcrypt.hashSync(password, 8),
        adminToken: adminToken,
        role: "admin",
        portalauthorizationid: 1,
        createdAt: currentIST,
        updatedAt: currentIST
      }, { transaction: t });

      return {
        message: "Register successfully"
      };
    });

    res.status(201).send(result);
  } catch (err) {
    console.error(err);
    res.status(500).send({
      message: err.message || "Something went wrong while registering the organisation and admin."
    });
  }
};

const adminLogin = async (req, res) => {
  try {
    const { email, password, authCode } = req.body;

    if (!email || !password || !authCode) {
      return res.status(400).send({ message: "Email, password and authCode are required." });
    }

    const admin = await Admin.findOne({
      where: { email },
      include: [
        {
          model: db.portalauthorization,
          as: "portalauthorization",
          attributes: ["AUTHCode"]
        }
      ]
    });

    if (!admin) {
      return res.status(404).send({ message: "Login unsuccessful: Admin not found." });
    }

    // Verify AuthCode
    if (!admin.portalauthorization || admin.portalauthorization.AUTHCode !== authCode) {
      return res.status(401).send({ message: "Invalid authcode for this admin." });
    }

    const passwordIsValid = bcrypt.compareSync(password, admin.password);

    if (!passwordIsValid) {
      return res.status(401).send({ message: "Login unsuccessful: Invalid password!", accessToken: null });
    }

    const accessToken = jwt.sign({ id: admin.adminToken }, config.secret, { expiresIn: '1d' });
    const refreshToken = jwt.sign({ id: admin.adminToken }, config.secret, { expiresIn: '1d' });

    return res.status(200).send({
      message: "Login successful!",
      adminToken: admin.adminToken,
      accessToken,
      refreshToken,
      name: admin.name,
      email: admin.email,
      role: admin.role
    });

  } catch (err) {
    return res.status(500).send({ message: "Login unsuccessful: " + err.message });
  }
};


const adminForgotPassword = async (req, res) => {
  try {
    const admin = await Admin.findOne({ where: { email: req.body.email } });

    if (!admin) {
      return res.status(404).send({ message: "Email does not exist." });
    }

    const resetToken = tokgen2.generate();

    await admin.update({ resetToken });

    // await emailservice.sendResetPasswordEmail(admin.email, resetToken);

    return res.status(200).send({ message: "Reset link sent to the registered email." });

  } catch (err) {
    return res.status(500).send({ message: err.message || "Some error occurred while processing the request." });
  }
};


const adminResetPassword = async (req, res) => {
  try {
    const admin = await Admin.findOne({ where: { resetToken: req.body.resetToken } });

    if (!admin) {
      return res.status(404).send({ message: "The reset link is not valid" });
    }

    await admin.update({ password: bcrypt.hashSync(req.body.password, 8) });

    // await emailservice.PasswordResetSuccess(admin.email, 'Password Changed Successfully');

    return res.status(200).send({ message: "Password changed successfully" });

  } catch (err) {
    return res.status(500).send({ message: err.message });
  }
};

const getAdminDetails = async (req, res) => {
  try {
    const admin = await Admin.findOne({
      where: { adminToken: req.body.adminToken },
      attributes: ['adminToken', 'name', 'email', 'role'] // add more if needed
    });

    if (!admin) {
      return res.status(404).send({ message: "Admin not found" });
    }

    return res.status(200).send({ message: "Admin details fetched successfully", admin });
  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to fetch admin details" });
  }
};




const createEmployeeByAdmin = async (req, res) => {
  try {
    const {
      adminToken,
      name,
      email,
      password,
      departmentCode, // passed instead of departmentId
      roleCode,        // passed instead of roleId
      authCode         // passed for portal authorization
    } = req.body;

    if (!adminToken || !name || !email || !password || !authCode) {
      return res.status(400).send({ message: "Required fields missing." });
    }

    // 1. Validate admin
    const admin = await Admin.findOne({ where: { adminToken } });
    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    const organisationId = admin.organisationId;

    // 2. Check if employee email already exists
    const existingEmployee = await Employee.findOne({ where: { email } });
    if (existingEmployee) {
      return res.status(409).send({ message: "Employee with this email already exists." });
    }

    // 3. Resolve departmentId
    let departmentId = null;
    if (departmentCode) {
      const department = await Department.findOne({
        where: {
          departmentCode,
          organisationId
        }
      });
      if (!department) {
        return res.status(404).send({ message: "Department not found for the given code." });
      }
      departmentId = department.id;
    }

    // 4. Resolve roleId from roleCode
    let roleId = null;
    if (roleCode) {
      const role = await Role.findOne({
        where: {
          roleCode,
          organisationId
        }
      });
      if (!role) {
        return res.status(404).send({ message: "Role not found for the given code." });
      }
      roleId = role.id;
    }

    // 5. Resolve portalauthorizationid from authCode
    let portalauthorizationid = null;
    if (authCode) {
      const portalauth = await db.portalauthorization.findOne({
        where: { AUTHCode: authCode }
      });
      if (!portalauth) {
        return res.status(404).send({ message: "Portal authorization not found for the given authCode." });
      }
      portalauthorizationid = portalauth.id;
    }

    // 6. Hash password and generate token
    const hashedPassword = bcrypt.hashSync(password, 8);
    const employeeToken = tokgen.generate();

    // 7. Create employee
    const employee = await Employee.create({
      name,
      email,
      password: hashedPassword,
      organisationId,
      departmentId,
      roleId,
      portalauthorizationid,
      employeeToken
    });

    // 8. Create associated EmployeeInfo entry
    await EmployeeInfo.create({ employeeId: employee.id });

    return res.status(201).send({
      message: "Employee created successfully",
      employee: {
        employeeToken: employee.employeeToken,
        name: employee.name,
        email: employee.email
      }
    });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to create employee." });
  }
};


const getAllEmployeesByAdmin = async (req, res) => {
  try {
    const { adminToken } = req.body;

    // Check if admin exists
    const admin = await Admin.findOne({ where: { adminToken } });
    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    // Fetch employees for the same organisation
    const employees = await Employee.findAll({
      where: { organisationId: admin.organisationId },
      attributes: ["name", "email", "employeeToken", "portalauthorizationid"],
      include: [
        {
          model: Role,
          as: "role", // must match alias in association
          attributes: ["roleName", "roleCode"],
        },
        {
          model: Department,
          as: "department", // must match alias in association
          attributes: ["departmentName", "departmentCode"],
        },
        {
          model: db.portalauthorization,
          as: "portalauthorization",
          attributes: ["id", "name"]
        }
      ],
    });

    // Map employees with toggle flag
    const formattedEmployees = employees.map(emp => ({
      name: emp.name,
      email: emp.email,
      employeeToken: emp.employeeToken,
      role: emp.role,
      department: emp.department,
      toggle: emp.portalauthorizationid === 2
    }));

    return res.status(200).send({ employees: formattedEmployees });
  } catch (error) {
    console.error("Error fetching employees:", error);
    return res
      .status(500)
      .send({ message: error.message || "Failed to fetch employees." });
  }
};


const editEmployeeByAdmin = async (req, res) => {
  try {
    const {
      adminToken,
      employeeToken,
      name,
      email,
      departmentCode,
      roleCode,
      authCode
    } = req.body;

    if (!adminToken || !employeeToken) {
      return res.status(400).send({ message: "adminToken and employeeToken are required." });
    }

    // 1. Validate admin
    const admin = await Admin.findOne({ where: { adminToken } });
    if (!admin) return res.status(404).send({ message: "Admin not found." });

    // 2. Find employee
    const employee = await Employee.findOne({
      where: {
        employeeToken,
        organisationId: admin.organisationId
      }
    });
    if (!employee) return res.status(404).send({ message: "Employee not found." });

    // 3. Resolve departmentId from departmentCode (if provided)
    let departmentId = employee.departmentId;
    if (departmentCode) {
      const dept = await Department.findOne({
        where: { departmentCode, organisationId: admin.organisationId }
      });
      if (!dept) return res.status(404).send({ message: "Department not found." });
      departmentId = dept.id;
    }

    // 4. Resolve roleId from roleCode (if provided)
    let roleId = employee.roleId;
    if (roleCode) {
      const role = await Role.findOne({
        where: { roleCode, organisationId: admin.organisationId }
      });
      if (!role) return res.status(404).send({ message: "Role not found." });
      roleId = role.id;
    }

    // 5. Resolve portalauthorizationid from authCode (if provided)
    let portalauthorizationid = employee.portalauthorizationid;
    if (authCode) {
      const portalauth = await db.portalauthorization.findOne({
        where: { AUTHCode: authCode }
      });
      if (!portalauth) {
        return res.status(404).send({ message: "Portal authorization not found for the given authCode." });
      }
      portalauthorizationid = portalauth.id;
    }

    // 6. Update employee
    await employee.update({
      name: name || employee.name,
      email: email || employee.email,
      departmentId,
      roleId,
      portalauthorizationid
    });

    return res.status(200).send({ message: "Employee updated successfully." });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to edit employee." });
  }
};

const deleteEmployeeByAdmin = async (req, res) => {
  try {
    const { adminToken, employeeToken } = req.body;

    if (!adminToken || !employeeToken) {
      return res.status(400).send({ message: "adminToken and employeeToken are required." });
    }

    const admin = await Admin.findOne({ where: { adminToken } });
    if (!admin) return res.status(404).send({ message: "Admin not found." });

    const employee = await Employee.findOne({
      where: {
        employeeToken,
        organisationId: admin.organisationId
      }
    });

    if (!employee) return res.status(404).send({ message: "Employee not found." });

    // Delete employee and associated info
    await EmployeeInfo.destroy({ where: { employeeId: employee.id } });
    await Employee.destroy({ where: { id: employee.id } });

    return res.status(200).send({ message: "Employee deleted successfully." });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to delete employee." });
  }
};




// ✅ UNIFIED API: Get jobs by status filter
const getJobsByAdminStatus = async (req, res) => {
  try {
    const { adminToken, statusName } = req.body;

    // 1. Validate token
    if (!adminToken) {
      return res.status(400).send({ message: "Admin token is required." });
    }

    // 2. Validate statusName filter
    if (!statusName) {
      return res.status(400).send({ message: "statusName is required." });
    }

    // 3. Validate Admin
    const admin = await db.admin.findOne({
      where: { adminToken }
    });

    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    const organisationId = admin.organisationId;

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

    // 5. Fetch jobs based on filter
    const jobs = await db.job.findAll({
      where: {
        organisationId,
        jobStatusId: jobStatusIds
      },
      include: [
        {
          model: db.department,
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
          attributes: ["noOfPositions", "dueDate"]
        },
        {
          model: db.employee,
          as: "creator",
          attributes: ["name"]
        },
        {
          model: db.jobstep,
          as: "jobSteps",
          attributes: ["remarks", "createdAt"],
          separate: true,
          limit: 1,
          order: [["createdAt", "DESC"]],
          required: false
        }
      ],
      order: [["createdAt", "DESC"]],
      subQuery: false
    });

    if (!jobs || jobs.length === 0) {
      return res.status(200).send({
        message: `No ${statusName} jobs found.`,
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
      dueDate: job.jobInfo?.dueDate || null,
      jobStatusName: job.jobStatus?.statusName || null,
      createdByName: job.creator?.name || null,
      rejectedRemark: job.jobSteps?.[0]?.remarks || null,
      rejectedAt: job.jobSteps?.[0]?.createdAt || null,
      createdAt: job.createdAt
    }));

    return res.status(200).send({
      message: `${statusName} jobs fetched successfully.`,
      jobs: formattedJobs,
      filter: statusName,
      totalCount: jobs.length
    });

  } catch (error) {
    console.error("Error in getJobsByAdminStatus:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch jobs."
    });
  }
};




const getPendingJobsByAdmin = async (req, res) => {
  try {
    const { adminToken } = req.body;

    // 1. Validate token
    if (!adminToken) {
      return res.status(400).send({ message: "Admin token is required." });
    }

    // 2. Validate Admin
    const admin = await db.admin.findOne({
      where: { adminToken }
    });

    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    const organisationId = admin.organisationId;


    console.log("Organisation ID:", organisationId);

    // 3. Fetch pending jobs (jobStatusId = 4)
    const jobs = await db.job.findAll({
      where: {
        organisationId,
        jobStatusId: 1
      },
      include: [
        {
          model: db.department,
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
          attributes: ["noOfPositions", "dueDate"]
        },
        {
          model: db.employee,
          as: "creator", // ✅ createdBy → employee
          attributes: ["name"]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobs || jobs.length === 0) {
      return res.status(200).send({
        message: "No pending jobs found.",
        jobs: []
      });
    }

    // 4. Format response
    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      jobTitle: job.title,

      departmentName: job.department?.departmentName || null,

      noOfPositions: job.jobInfo?.noOfPositions || null,
      dueDate: job.jobInfo?.dueDate || null,

      jobStatusName: job.jobStatus?.statusName || null,

      // ✅ Created By

      createdByName: job.creator?.name || null,


      createdAt: job.createdAt
    }));

    return res.status(200).send({
      message: "Pending jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error("Error in getPendingJobsByAdmin:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch pending jobs."
    });
  }
};





const getApprovedJobsByAdmin = async (req, res) => {
  try {
    const { adminToken } = req.body;

    // 1. Validate token
    if (!adminToken) {
      return res.status(400).send({ message: "Admin token is required." });
    }

    // 2. Validate Admin
    const admin = await db.admin.findOne({
      where: { adminToken }
    });

    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    const organisationId = admin.organisationId;

    // 3. Fetch approved jobs (jobStatusId = 4)
    const jobs = await db.job.findAll({
      where: {
        organisationId,
        jobStatusId: 2
      },
      include: [
        {
          model: db.department,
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
          attributes: ["noOfPositions", "dueDate"]
        },
        {
          model: db.employee,
          as: "creator", // ✅ createdBy → employee
          attributes: ["name"]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobs || jobs.length === 0) {
      return res.status(200).send({
        message: "No approved jobs found.",
        jobs: []
      });
    }

    // 4. Format response
    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      jobTitle: job.title,

      departmentName: job.department?.departmentName || null,

      noOfPositions: job.jobInfo?.noOfPositions || null,
      dueDate: job.jobInfo?.dueDate || null,

      jobStatusName: job.jobStatus?.statusName || null,

      // ✅ Created By

      createdByName: job.creator?.name || null,


      createdAt: job.createdAt
    }));

    return res.status(200).send({
      message: "approved jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error("Error in getApprovedJobsByAdmin:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch approved jobs."
    });
  }
};


const getRejectedJobsByAdmin = async (req, res) => {
  try {
    const { adminToken } = req.body;

    if (!adminToken) {
      return res.status(400).send({ message: "Admin token is required." });
    }

    const admin = await db.admin.findOne({
      where: { adminToken }
    });

    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    const organisationId = admin.organisationId;

    const jobs = await db.job.findAll({
      where: {
        organisationId,
        jobStatusId: 3 // Rejected
      },
      include: [
        {
          model: db.department,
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
          attributes: ["noOfPositions"]
        },
        {
          model: db.employee,
          as: "creator",
          attributes: ["name"]
        },
        {
          model: db.jobstep,
          as: "jobSteps",
          attributes: ["remarks", "createdAt"],
          separate: true,                // ✅ FIX
          limit: 1,
          order: [["createdAt", "DESC"]]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobs.length) {
      return res.status(200).send({
        message: "No rejected jobs found.",
        jobs: []
      });
    }

    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      jobTitle: job.title,

      departmentName: job.department?.departmentName || null,
      noOfPositions: job.jobInfo?.noOfPositions || null,
      jobStatusName: job.jobStatus?.statusName || null,

      createdByName: job.creator?.name || null,

      // ✅ REMARKS NOW WORK
      rejectedRemark: job.jobSteps?.[0]?.remarks || null,
      rejectedAt: job.jobSteps?.[0]?.createdAt || null,

      createdAt: job.createdAt
    }));

    return res.status(200).send({
      message: "Rejected jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error("Error in getRejectedJobsByAdmin:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch rejected jobs."
    });
  }
};



const getPublishedJobsByAdmin = async (req, res) => {
  try {
    const { adminToken } = req.body;

    // 1. Validate token
    if (!adminToken) {
      return res.status(400).send({ message: "Admin token is required." });
    }

    // 2. Validate Admin
    const admin = await db.admin.findOne({
      where: { adminToken }
    });

    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    const organisationId = admin.organisationId;

    // 3. Fetch published jobs (jobStatusId = 4)
    const jobs = await db.job.findAll({
      where: {
        organisationId,
        jobStatusId: 5
      },
      include: [
        {
          model: db.department,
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
          attributes: ["noOfPositions", "dueDate"]
        },
        {
          model: db.employee,
          as: "creator", // ✅ createdBy → employee
          attributes: ["name"]
        }
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobs || jobs.length === 0) {
      return res.status(200).send({
        message: "No published jobs found.",
        jobs: []
      });
    }

    // 4. Format response
    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      jobCode: job.jobCode,
      jobTitle: job.title,

      departmentName: job.department?.departmentName || null,

      noOfPositions: job.jobInfo?.noOfPositions || null,
      dueDate: job.jobInfo?.dueDate || null,

      jobStatusName: job.jobStatus?.statusName || null,

      // ✅ Created By

      createdByName: job.creator?.name || null,


      createdAt: job.createdAt
    }));

    return res.status(200).send({
      message: "published jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error("Error in getPublishedJobsByAdmin:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch published jobs."
    });
  }
};



const getJobStatusLookup = async (req, res) => {
  try {
    const jobStatuses = await db.jobstatus.findAll({
<<<<<<< HEAD
     
=======
      where: {
        id: { [db.Sequelize.Op.ne]: 4 }
      },
>>>>>>> b5cfe2dd01df8b49f8cb1c53f7ed2358ae791be9
      attributes: ["id", "statusName", "description"],
      order: [["id", "ASC"]]
    });

    if (!jobStatuses || jobStatuses.length === 0) {
      return res.status(200).send({
        message: "No job statuses found.",
        statuses: []
      });
    }

    const formattedStatuses = jobStatuses.map(status => ({
      statusId: status.id,
      statusName: status.statusName,
      description: status.description || null
    }));

    return res.status(200).send({
      message: "Job statuses fetched successfully.",
      statuses: formattedStatuses,
      totalCount: jobStatuses.length
    });

  } catch (error) {
    console.error("Error in getJobStatusLookup:", error);
    return res.status(500).send({
      message: error.message || "Failed to fetch job statuses."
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

module.exports = {
  registerOrganisationWithAdmin,
  adminLogin,
  adminForgotPassword,
  adminResetPassword,

  getAdminDetails,
  createEmployeeByAdmin,
  getAllEmployeesByAdmin,
  editEmployeeByAdmin,
  deleteEmployeeByAdmin,
  getJobsByAdminStatus,
  getPendingJobsByAdmin,
  getJobStatusLookup,

  getJobStepsDetails,
  getApprovedJobsByAdmin,
  getRejectedJobsByAdmin,
  getPublishedJobsByAdmin

};
