
const { dbConfig } = require("../config/db.config.js");
const Sequelize = require("sequelize");
const moment = require('moment-timezone');

// Initialize Sequelize
const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  dialect: dbConfig.dialect,
  operatorsAliases: false,
  timezone: '+05:30', // This sets the timezone to IST
  pool: {
    max: dbConfig.pool.max,
    min: dbConfig.pool.min,
    acquire: dbConfig.pool.acquire,
    idle: dbConfig.pool.idle
  }
});

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Importing models with error handling
try {


  db.role = require("../modules/department/models/role.model.js")(sequelize, Sequelize);
  db.portalauthorization = require("../modules/department/models/portalauthorization.model.js")(sequelize, Sequelize);
  db.admin = require("../modules/admin/models/admin.model.js")(sequelize, Sequelize);
  db.organisation = require("../modules/organisation/models/organisation.model.js")(sequelize, Sequelize);
  db.department = require("../modules/department/models/department.model.js")(sequelize, Sequelize);
  db.employee = require("../modules/employee/models/employee.model.js")(sequelize, Sequelize);
  db.employeeinfo = require("../modules/employee/models/employeeinfo.model.js")(sequelize, Sequelize);
  db.job = require("../modules/job/models/job.model.js")(sequelize, Sequelize);
  db.jobstatus = require("../modules/job/models/jobstatus.model.js")(sequelize, Sequelize);
  db.jobstep = require("../modules/job/models/jobstep.model.js")(sequelize, Sequelize);
  db.jobinfo = require("../modules/job/models/jobinfo.model.js")(sequelize, Sequelize);
  db.jobstepstatus = require("../modules/job/models/jobstepstatus.js")(sequelize, Sequelize);
  db.workflow = require("../modules/workflow/models/workflow.model.js")(sequelize, Sequelize);
  db.jobSource = require("../modules/job/models/job_source.model.js")(sequelize, Sequelize);

  db.workflowstep = require("../modules/workflow/models/workflowstep.model.js")(sequelize, Sequelize);
  db.user = require("../modules/user/models/user.model.js")(sequelize, Sequelize);
  db.userInfo = require("../modules/user/models/userinfo.model.js")(sequelize, Sequelize);
  db.jobApplication = require("../modules/job/models/jobapplication.model.js")(sequelize, Sequelize);
  db.parsedResume = require("../modules/job/models/parsedresume.model.js")(sequelize, Sequelize);

  db.jobApplicationStatus = require("../modules/job/models/job_application_status.js")(sequelize, Sequelize);
  db.source = require("../modules/job/models/sources.model.js")(sequelize, Sequelize);

} catch (error) {
  console.error("Error importing models:", error);
}

// Define relationships

// After importing all the new models (add them to your try-catch block like the others)

// Organisation Relationships
db.organisation.hasMany(db.admin, { foreignKey: 'organisationId', as: 'admins' });
db.admin.belongsTo(db.organisation, { foreignKey: 'organisationId', as: 'organisation' });

db.portalauthorization.hasMany(db.admin, { foreignKey: 'portalauthorizationid', as: 'admins' });
db.admin.belongsTo(db.portalauthorization, { foreignKey: 'portalauthorizationid', as: 'portalauthorization' });

db.organisation.hasMany(db.department, { foreignKey: 'organisationId', as: 'departments' });
db.department.belongsTo(db.organisation, { foreignKey: 'organisationId', as: 'organisation' });

db.organisation.hasMany(db.role, { foreignKey: 'organisationId', as: 'roles' });
db.role.belongsTo(db.organisation, { foreignKey: 'organisationId', as: 'organisation' });

db.organisation.hasMany(db.employee, { foreignKey: 'organisationId', as: 'employees' });
db.employee.belongsTo(db.organisation, { foreignKey: 'organisationId', as: 'organisation' });

db.organisation.hasMany(db.workflow, { foreignKey: 'organisationId', as: 'workflows' });
db.workflow.belongsTo(db.organisation, { foreignKey: 'organisationId', as: 'organisation' });

db.organisation.hasMany(db.job, { foreignKey: 'organisationId', as: 'jobs' });
db.job.belongsTo(db.organisation, { foreignKey: 'organisationId', as: 'organisation' });

// Department Relationships
db.department.hasMany(db.employee, { foreignKey: 'departmentId', as: 'employees' });
db.employee.belongsTo(db.department, { foreignKey: 'departmentId', as: 'department' });

db.department.hasMany(db.workflow, { foreignKey: 'departmentId', as: 'workflows' });
db.workflow.belongsTo(db.department, { foreignKey: 'departmentId', as: 'department' });

db.department.hasMany(db.job, { foreignKey: 'departmentId', as: 'jobs' });
db.job.belongsTo(db.department, { foreignKey: 'departmentId', as: 'department' });

db.department.hasMany(db.workflowstep, { foreignKey: 'departmentId', as: 'workflowSteps' });
db.workflowstep.belongsTo(db.department, { foreignKey: 'departmentId', as: 'department' });

// Role Relationships
db.role.hasMany(db.employee, { foreignKey: 'roleId', as: 'employees' });
db.employee.belongsTo(db.role, { foreignKey: 'roleId', as: 'role' });

db.role.hasMany(db.workflowstep, { foreignKey: 'roleId', as: 'workflowSteps' });
db.workflowstep.belongsTo(db.role, { foreignKey: 'roleId', as: 'role' });

// Employee Relationships
db.portalauthorization.hasMany(db.employee, { foreignKey: 'portalauthorizationid', as: 'employees' });
db.employee.belongsTo(db.portalauthorization, { foreignKey: 'portalauthorizationid', as: 'portalauthorization' });

db.employee.hasOne(db.employeeinfo, { foreignKey: 'employeeId', as: 'employeeInfo' });
db.employeeinfo.belongsTo(db.employee, { foreignKey: 'employeeId', as: 'employee' });

db.employee.hasMany(db.job, { foreignKey: 'createdBy', as: 'createdJobs' });
db.job.belongsTo(db.employee, { foreignKey: 'createdBy', as: 'creator' });

db.employee.hasMany(db.jobstep, { foreignKey: 'approvedByID', as: 'jobSteps' });
db.jobstep.belongsTo(db.employee, { foreignKey: 'approvedByID', as: 'approver' });

// Workflow Relationships
db.workflow.hasMany(db.workflowstep, { foreignKey: 'workflowId', as: 'workflowSteps' });
db.workflowstep.belongsTo(db.workflow, { foreignKey: 'workflowId', as: 'workflow' });

db.workflow.hasMany(db.job, { foreignKey: 'workflowId', as: 'jobs' });
db.job.belongsTo(db.workflow, { foreignKey: 'workflowId', as: 'workflow' });

// Job Relationships
db.job.belongsTo(db.jobstatus, { foreignKey: 'jobStatusId', as: 'jobStatus' });
db.jobstatus.hasMany(db.job, { foreignKey: 'jobStatusId', as: 'jobs' });

db.job.hasMany(db.jobstep, { foreignKey: 'jobId', as: 'jobSteps' });
db.jobstep.belongsTo(db.job, { foreignKey: 'jobId', as: 'job' });

// JobStep Relationships
db.jobstep.belongsTo(db.workflowstep, { foreignKey: 'workflowStepId', as: 'workflowStep' });
db.workflowstep.hasMany(db.jobstep, { foreignKey: 'workflowStepId', as: 'jobSteps' });

db.jobstep.belongsTo(db.jobstepstatus, { foreignKey: 'jobStepStatusID', as: 'jobStepStatus' });
db.jobstepstatus.hasMany(db.jobstep, { foreignKey: 'jobStepStatusID', as: 'jobSteps' });

db.job.hasOne(db.jobinfo, { foreignKey: 'jobId', as: 'jobInfo', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
db.jobinfo.belongsTo(db.job, { foreignKey: 'jobId', as: 'job' });

db.user.hasMany(db.userInfo, { foreignKey: 'userId', as: 'userInfo' });
db.userInfo.belongsTo(db.user, { foreignKey: 'userId', as: 'user' });

db.user.hasMany(db.jobApplication, {
  foreignKey: "userId",
  as: "jobApplications",
  onDelete: "CASCADE"
});
db.jobApplication.belongsTo(db.user, { foreignKey: "userId", as: "user" });

db.job.hasMany(db.jobApplication, {
  foreignKey: "jobId",
  as: "applications",
  onDelete: "CASCADE"
});
db.jobApplication.belongsTo(db.job, { foreignKey: "jobId", as: "job" });


// JobApplication → ParsedResume
db.jobApplication.hasOne(db.parsedResume, {
  foreignKey: "jobApplicationId",
  as: "parsedResume",
  onDelete: "CASCADE",
});

db.parsedResume.belongsTo(db.jobApplication, {
  foreignKey: "jobApplicationId",
  as: "jobApplication",
});

// Job → ParsedResume
db.job.hasMany(db.parsedResume, {
  foreignKey: "jobId",
  as: "parsedResumes",
  onDelete: "CASCADE",
});

db.parsedResume.belongsTo(db.job, {
  foreignKey: "jobId",
  as: "job",
});


// JobApplicationStatus Relationships
db.jobApplicationStatus.hasMany(db.jobApplication, {
  foreignKey: "statusId",
  as: "applications",
});

db.jobApplication.belongsTo(db.jobApplicationStatus, {
  foreignKey: "statusId",
  as: "statusInfo",
});

// Job ↔ JobSource ↔ Source relationships

db.job.hasMany(db.jobSource, {
  foreignKey: "jobId",
  as: "jobSources",
  onDelete: "CASCADE"
});

db.jobSource.belongsTo(db.job, {
  foreignKey: "jobId",
  as: "job"
});

db.source.hasMany(db.jobSource, {
  foreignKey: "sourceId",
  as: "jobSources",
  onDelete: "CASCADE"
});

db.jobSource.belongsTo(db.source, {
  foreignKey: "sourceId",
  as: "source"
});

db.job.belongsToMany(db.source, {
  through: db.jobSource,
  foreignKey: "jobId",
  otherKey: "sourceId",
  as: "sources"
});

db.source.belongsToMany(db.job, {
  through: db.jobSource,
  foreignKey: "sourceId",
  otherKey: "jobId",
  as: "jobs"
});


// Exporting the db object
module.exports = db;
