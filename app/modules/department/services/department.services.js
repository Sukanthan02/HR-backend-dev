const db = require("../../../models");
const Admin = db.admin;
const Department = db.department;
const Role = db.role;

const createDepartment = async (req, res) => {
  try {
    const { adminToken, departmentName, departmentCode } = req.body;

    // Validate inputs
    if (!adminToken || !departmentName || !departmentCode) {
      return res.status(400).send({ message: "Missing required fields." });
    }

    // Find admin and get organisationId
    const admin = await Admin.findOne({ where: { adminToken } });

    if (!admin) {
      return res.status(404).send({ message: "Invalid admin token." });
    }

    const organisationId = admin.organisationId;

    // Check if department with same code exists in the organisation
    const existing = await Department.findOne({
      where: {
        departmentCode,
        organisationId
      }
    });

    if (existing) {
      return res.status(409).send({ message: "Department with this code already exists in the organisation." });
    }

    // Create the department
    const department = await Department.create({
      departmentName,
      departmentCode,
      organisationId
    });

    return res.status(201).send({
      message: "Department created successfully",
      department: {
        departmentName: department.departmentName,
        departmentCode: department.departmentCode,
        organisationId: department.organisationId
      }
    });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to create department" });
  }
};

const editDepartment = async (req, res) => {
  try {
    const { adminToken, departmentName, departmentCode } = req.body;

    if (!adminToken) {
      return res.status(400).send({ message: "Missing adminToken or departmentId." });
    }

    // Get admin
    const admin = await Admin.findOne({ where: { adminToken } });
    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    // Get department
    const department = await Department.findOne({
      where: {
        departmentCode: departmentCode,
        organisationId: admin.organisationId
      }
    });

    if (!department) {
      return res.status(404).send({ message: "Department not found for this organisation." });
    }

    // Update fields if provided
    if (departmentName) department.departmentName = departmentName;
    if (departmentCode) department.departmentCode = departmentCode;

    await department.save();

    return res.status(200).send({ message: "Department updated successfully." });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to update department." });
  }
};

const getDepartments = async (req, res) => {
  try {
    const { adminToken } = req.body;

    if (!adminToken) {
      return res.status(400).send({ message: "adminToken is required." });
    }

    const admin = await Admin.findOne({ where: { adminToken } });

    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    const departments = await Department.findAll({

      where: { organisationId: admin.organisationId },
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



// const createRole = async (req, res) => {
//   try {
//     const { adminToken, roleName, roleCode } = req.body;

//     if (!adminToken || !roleName || !roleCode) {
//       return res.status(400).send({ message: "Missing required fields." });
//     }

//     const admin = await Admin.findOne({ where: { adminToken } });

//     if (!admin) {
//       return res.status(404).send({ message: "Invalid admin token." });
//     }

//     const existing = await Role.findOne({
//       where: {
//         roleCode,
//         organisationId: admin.organisationId
//       }
//     });

//     if (existing) {
//       return res.status(409).send({ message: "Role with this code already exists in the organisation." });
//     }

//     const role = await Role.create({
//       roleName,
//       roleCode,
//       organisationId: admin.organisationId
//     });

//     return res.status(201).send({
//       message: "Role created successfully",

//     });

//   } catch (error) {
//     return res.status(500).send({ message: error.message || "Failed to create role." });
//   }
// };

const createRole = async (req, res) => {
  try {
    const { adminToken, roleName} = req.body;

    if (!adminToken || !roleName ) {
      return res.status(400).send({ message: "adminToken, roleName, and AUTHCode are required." });
    }

    const admin = await Admin.findOne({ where: { adminToken } });

    if (!admin) {
      return res.status(404).send({ message: "Invalid admin token." });
    }

    // Generate roleCode: first 3 letters of roleName (uppercase) + timestamp-based suffix
    const prefix = roleName.substring(0, 3).toUpperCase();
    const suffix = Date.now().toString().slice(-4); // Last 4 digits of timestamp
    const generatedRoleCode = `${prefix}-${suffix}`;

    // Check if generated code already exists (unlikely but possible)
    const existing = await Role.findOne({
      where: {
        roleCode: generatedRoleCode,
        organisationId: admin.organisationId
      }
    });

    if (existing) {
      return res.status(409).send({ message: "Role with this code already exists. Please try again." });
    }

    // Find the portalauthorization and get its ID


    const role = await Role.create({
      roleName,
      roleCode: generatedRoleCode,
      organisationId: admin.organisationId,
   
    });

    return res.status(201).send({
      message: "Role created successfully",
      role: {
        roleName: role.roleName,
        roleCode: role.roleCode,
        portalauthorizationid: role.portalauthorizationid,
        organisationId: role.organisationId
      }
    });

  } catch (error) {
    console.error(error); // Log the full error to console

    // Check if it is a Sequelize validation error
    if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
      const validationErrors = error.errors.map((e) => ({
        message: e.message,
        field: e.path,
        value: e.value
      }));
      return res.status(400).send({
        message: "Validation error",
        errors: validationErrors
      });
    }

    return res.status(500).send({ message: error.message || "Failed to create role." });
  }
};


const editRole = async (req, res) => {
  try {
    const { adminToken, roleName, roleCode} = req.body;

    if (!adminToken || !roleCode) {
      return res.status(400).send({ message: "Missing adminToken or roleCode." });
    }

    const admin = await Admin.findOne({ where: { adminToken } });

    if (!admin) {
      return res.status(404).send({ message: "Invalid admin token." });
    }

    const role = await Role.findOne({
      where: {
        roleCode: roleCode,
        organisationId: admin.organisationId
      }
    });

    if (!role) {
      return res.status(404).send({ message: "Role not found in this organisation." });
    }

    // Update fields if provided
    if (roleName) role.roleName = roleName;


  
    await role.save();

    return res.status(200).send({ message: "Role updated successfully." });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to update role." });
  }
};


const getRolesByAdmin = async (req, res) => {
  try {
    const { adminToken } = req.body;

    if (!adminToken) {
      return res.status(400).send({ message: "adminToken is required." });
    }

    const admin = await Admin.findOne({ where: { adminToken } });

    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    const roles = await Role.findAll({
      where: { organisationId: admin.organisationId },
      attributes: ['roleName', 'roleCode']
    });

    return res.status(200).send({
      message: "Roles fetched successfully",
      roles
    });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to fetch roles." });
  }
};

const getDepartmentsByAdmin = async (req, res) => {
  try {
    const { adminToken } = req.body;

    if (!adminToken) {
      return res.status(400).send({ message: "adminToken is required." });
    }

    const admin = await Admin.findOne({ where: { adminToken } });

    if (!admin) {
      return res.status(404).send({ message: "Admin not found." });
    }

    const departments = await Department.findAll({
      where: { organisationId: admin.organisationId },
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

const getPortalAuthorizations = async (req, res) => {
  try {
    const { Op } = require('sequelize');
    const portalAuthorizations = await db.portalauthorization.findAll({
      attributes: ['id', 'name', 'AUTHCode', 'activeInd'],
      where: { 
        activeInd: true,
        id: { [Op.ne]: 1 }
      },
      order: [['name', 'ASC']]
    });

    if (!portalAuthorizations || portalAuthorizations.length === 0) {
      return res.status(200).send({
        message: "No portal authorizations found.",
        portalAuthorizations: []
      });
    }

    return res.status(200).send({
      message: "Portal authorizations fetched successfully",
      portalAuthorizations
    });

  } catch (error) {
    return res.status(500).send({ message: error.message || "Failed to fetch portal authorizations." });
  }
};




module.exports = {
  createDepartment,
  editDepartment,
  getDepartments,
  createRole,
  editRole,
  getRolesByAdmin,
  getDepartmentsByAdmin,
  getPortalAuthorizations
};
