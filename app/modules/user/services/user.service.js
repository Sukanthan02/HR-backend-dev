const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../../../models");
const config = require('../../../config/auth.config'); 
const Employee = db.employee;
const Role = db.role;
const Department=db.department;
const Workflow=db.workflow;
const Job=db.job;
const Admin=db.admin;
const JobApplication=db.jobApplication;
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const User = db.user;
const UserInfo = db.userInfo;

const JobInfo=db.jobinfo;
const TokenGenerator = require('uuid-token-generator');
const tokgen2 = new TokenGenerator(256, TokenGenerator.BASE62);



const register = async (req, res) => {
  const { fullname, email, password } = req.body;
    // const { firstName, lastName, phoneNumber, email, password, address, city, state, country, zipCode } = req.body;
  
    // Check if all required fields are provided
    if (!fullname || !email || !password) {
      return res.status(400).send({
        message: "All required fields are not provided."
      });
    }
  
    try {
      // Check if the email is already in use
      const existingUser = await User.findOne({ where: { email: email } });
      if (existingUser) {
        return res.status(400).send({
          message: "Email is already in use."
        });
      }
  
      // Create a new user
      const user = {
        userToken: tokgen2.generate(),
    fullname:fullname,
        // phoneNumber: phoneNumber,
        email: email,
        password: bcrypt.hashSync(password, 8),
      };
  
      // Save the user in the database
      const userData = await User.create(user);
  
      // Create user info
      const userInfo = {
        userId: userData.id,
        fullname:fullname,
        // phoneNumber: phoneNumber,
        email: email,
        // address: address,
        // city: city,
        // state: state,
        // country: country,
        // zipCode: zipCode,
      };
  
      const userInfoData = await UserInfo.create(userInfo);
  
      // Prepare the response data
      const result = {
        userToken: userData.userToken, // Changed from vendorToken
        name: userData.fullname,
        email: userData.email,
        phoneNumber: userData.phoneNumber,
        address: userInfoData.address,
        city: userInfoData.city,
        state: userInfoData.state,
        country: userInfoData.country,
        zipCode: userInfoData.zipCode
      };
  
      res.send(result);
    } catch (err) {
      res.status(500).send({
        message: err.message || "Some error occurred while creating the user."
      });
    }
};
  
const login = async (req, res) => {
  try {
    // Find the user by email
    const user = await User.findOne({
      where: {
        email: req.body.email
      }
    });

    // If user not found, return an error
    if (!user) {
      return res.status(404).send({ message: "Login unsuccessful: User not found." });
    }

    // Validate the password
    const passwordIsValid = bcrypt.compareSync(req.body.password, user.password);
    if (!passwordIsValid) {
      return res.status(401).send({
        message: "Login unsuccessful: Invalid password!",
        accessToken: null
      });
    }

    // Generate tokens
    const userAccessToken = jwt.sign({ id: user.userToken }, config.secret, {
      expiresIn: 86400 // 24 hours
    });

    const userRefreshToken = jwt.sign({ id: user.userToken }, config.secret, {
      expiresIn: 86400 // 24 hours
    });

    // Combine first name and last name to get the full name
    const fullName = user.fullname;

    // Send the successful login response
    res.status(200).send({
      message: "Login successful!",
      userToken: user.userToken,
      useraccesstoken: userAccessToken,
      userrefreshToken: userRefreshToken,
      fullName: fullName,
      email: user.email
    });
  } catch (err) {
    // Handle any errors that occur during the process
    res.status(500).send({ message: "Login unsuccessful: " + err.message });
  }
};
  
const forgotPassword = async (req, res) => {
    try {
      // Find the user by email
      const user = await User.findOne({
        where: { email: req.body.email }
      });
  
      // Check if the user exists
      if (!user) {
        return res.status(404).send({ message: "Email does not exist." });
      }
  
      // Generate a new reset token
      const resetToken = tokgen2.generate();
  
      // Update the user with the new reset token
      await user.update({ resetToken: resetToken });
  
      // Optionally, send the reset token via email
      // await emailservice.sendResetPasswordEmail(user.email, resetToken);
  
      // Respond with a success message
      res.status(200).send({ message: "Reset link sent to the registered email." });
  
    } catch (err) {
      // Handle any errors that occur during the process
      res.status(500).send({ message: err.message || "Some error occurred while processing the request." });
    }
};

const resetPassword = async (req, res) => {
    try {
      // Find the user by reset token
      const user = await User.findOne({
        where: {
          resetToken: req.body.resetToken
        }
      });
  
      // Check if the user with the provided reset token exists
      if (!user) {
        return res.status(404).send({ message: "The reset link is not valid." });
      }
  
      // Update the user with the new encrypted password
      await user.update({ 
        password: bcrypt.hashSync(req.body.password, 8),
        resetToken: null // Optionally clear the reset token after use
      });
  
      // Optionally, notify the user via email about the password change
      // await emailservice.PasswordResetSuccess(user.email, 'Password Changed Successfully');
  
      // Respond with a success message
      return res.status(200).send({ message: "Password changed successfully." });
  
    } catch (err) {
      // Handle any errors that occur during the process
      res.status(500).send({ message: err.message || "Some error occurred while processing the request." });
    }
};
  
const passwordreset = async (req, res) => {
    try {
      // Find the user by reset token
      const user = await User.findOne({
        where: {
          resetToken: req.body.resetToken
        }
      });
  
      // Check if the user with the provided reset token exists
      if (!user) {
        return res.status(404).send({ message: "User is not valid." });
      }
  
      // Update the user with the new encrypted password
      await user.update({
        password: bcrypt.hashSync(req.body.password, 8),
        resetToken: null // Clear the reset token after the password is reset
      });
  
      // Optionally, notify the user via email about the successful password reset
      // await emailservice.PasswordResetSuccess(user.email, 'Password reset successful');
  
      // Respond with a success message
      return res.status(200).send({ message: "Password reset successful." });
  
    } catch (err) {
      // Handle any errors that occur during the process
      res.status(500).send({ message: err.message || "Some error occurred while processing the request." });
    }
};
  
const getUserDetails = async (req, res) => {
    try {
      // Extract the userToken from the request
      const { userToken } = req.body;
  
      // Find the user by userToken
      const user = await User.findOne({
        where: {
          userToken: userToken
        }
      });
  
      // Check if the user with the provided token exists
      if (!user) {
        return res.status(404).send({ message: "User not found." });
      }
  
      // Find the user's additional details in the UserInfo table
      const userInfo = await UserInfo.findOne({
        where: { userId: user.id }
      });
  
      if (!userInfo) {
        return res.status(404).send({ message: "User info not found." });
      }
  
      // Respond with the user's details and additional information
      return res.status(200).send({
        message: "User details retrieved successfully.",
        user: {
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
          email: user.email,
          address: userInfo.address,
          city: userInfo.city,
          state: userInfo.state,
          country: userInfo.country,
          zipCode: userInfo.zipCode
        }
      });
  
    } catch (err) {
      // Handle any errors that occur during the process
      res.status(500).send({ message: err.message || "Some error occurred while retrieving user details." });
    }
};  

const updateUserDetails = async (req, res) => {
    try {
      // Extract the userToken from the request
      const { userToken } = req.body;
  
      // Find the user by userToken
      const user = await User.findOne({
        where: {
          userToken: userToken
        }
      });
  
      // Check if the user with the provided token exists
      if (!user) {
        return res.status(404).send({ message: "User not found." });
      }
  
      // Update the user information
      const updatedUser = await user.update({
        firstName: req.body.firstName || user.firstName,
        lastName: req.body.lastName || user.lastName,
        phoneNumber: req.body.phoneNumber || user.phoneNumber,
        email: req.body.email || user.email,
      });
  
      // Find and update the user's additional details in the UserInfo table
      const userInfo = await UserInfo.findOne({
        where: { userId: user.id }
      });
  
      if (userInfo) {
        await userInfo.update({
          email: req.body.email || userInfo.email,
          address: req.body.address || userInfo.address,
          city: req.body.city || userInfo.city,
          state: req.body.state || userInfo.state,
          country: req.body.country || userInfo.country,
          zipCode: req.body.zipCode || userInfo.zipCode
        });
      } else {
        return res.status(404).send({ message: "User info not found." });
      }
  
      // Respond with the updated user information
      return res.status(200).send({
        message: "User details updated successfully.",
        user: {
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          phoneNumber: updatedUser.phoneNumber,
          email: updatedUser.email,
          address: userInfo.address,
          city: userInfo.city,
          state: userInfo.state,
          country: userInfo.country,
          zipCode: userInfo.zipCode
        }
      });
  
    } catch (err) {
      // Handle any errors that occur during the process
      res.status(500).send({ message: err.message || "Some error occurred while updating user details." });
    }
};



const getPublishedJobs = async (req, res) => {
  try {
    // 3. Get published jobs for organisation (status = 5)
    const jobs = await Job.findAll({
      where: { jobStatusId: 5 }, // ✅ published only
      include: [
        { model: Department, as: "department", attributes: ["departmentName"] },
        { model: Workflow, as: "workflow", attributes: ["workflowName"] },
        { model: db.jobstatus, as: "jobStatus", attributes: ["statusName"] },
        { model: Employee, as: "creator", attributes: ["name"] } // HR who created the job
      ],
      order: [["createdAt", "DESC"]]
    });

    if (!jobs.length) {
      return res.status(404).send({ message: "No published jobs found for this organisation." });
    }

    // 4. Format response
    const formattedJobs = jobs.map(job => ({
      jobToken: job.jobToken,
      title: job.title,
      departmentName: job.department?.departmentName || null,
      workflowName: job.workflow?.workflowName || null,
      statusName: job.jobStatus?.statusName || null,
      createdBy: job.creator?.name || null
    }));

    return res.status(200).send({
      message: "Published jobs fetched successfully.",
      jobs: formattedJobs
    });

  } catch (error) {
    console.error(error);
    return res.status(500).send({ message: error.message || "Failed to fetch published jobs." });
  }
};


const applyJob = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      highestDegree,
      branch,
      university,
      graduationYear,
      percentage,
      experience,
      currentCompany,
      currentSalary,
      expectedSalary,
      noticePeriod,
      jobToken,
      userToken,
      isDraft,   // true = save as draft, false = final submit
      lastStep,  // optional: track step where user left off
      resume,    // resume file name
    } = req.body;

    if (!userToken || !jobToken) {
      return res.status(400).json({ error: "userToken and jobToken are required" });
    }

    // Find user
    const user = await User.findOne({ where: { userToken, activeInd: true } });
    if (!user) return res.status(404).json({ error: "User not found" });

    // Find job
    const job = await Job.findOne({ where: { jobToken, activeInd: true } });
    if (!job) return res.status(404).json({ error: "Job not found" });

    // Check if application already exists
    let application = await JobApplication.findOne({
      where: { userId: user.id, jobId: job.id },
    });
const applicantCode = "APP-" + Date.now();


    const applicationData = {
      applicantCode,
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      highestDegree,
      branch,
      university,
      graduationYear,
      percentage,
      experience,
      currentCompany,
      currentSalary,
      statusId:3,
      expectedSalary,
      noticePeriod,
      resume: resume || (application ? application.resume : null),
      status: isDraft ? "draft" : "submitted",
      lastStep: lastStep || (application ? application.lastStep : null),
    };

    if (application) {
      // Update existing draft/final submission
      await application.update(applicationData, { transaction });
    } else {
      // Create new application
      application = await JobApplication.create(
        { userId: user.id, jobId: job.id, activeInd: true, ...applicationData },
        { transaction }
      );
    }

    await transaction.commit();

    // Send response with clear success message
    const successMessage = isDraft
      ? "Application saved as draft successfully."
      : "Job application submitted successfully! Thank you for applying.";

    return res.status(200).json({
      message: successMessage,
      applicationId: application.id,
      jobId: job.id,
      jobToken: job.jobToken,
      userId: user.id,
      status: application.status,
      lastStep: application.lastStep,
    });

  } catch (error) {
    if (transaction.finished !== "commit") {
      await transaction.rollback();
    }
    console.error("Error applying for job:", error);
    return res.status(500).json({ error: "Internal server error", details: error.message });
  }
};

// === Resume Upload Config ===
const uploadPath = process.env.UPLOAD_PATH ;

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const fileExt = file.originalname.split(".").pop().toLowerCase();

    const baseName = file.originalname
      .replace(/\.[^/.]+$/, "") // remove extension
      .replace(/[^a-zA-Z0-9_-]/g, "") // keep only letters, numbers, - and _
      .replace(/\s+/g, "_"); // replace spaces with underscore

    const uniqueName = `${Date.now()}_${baseName}.${fileExt}`;
    cb(null, uniqueName);
  },
});

// Allowed resume file types
const allowedExtensions = [".pdf", ".doc", ".docx"];

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF, DOC, DOCX files are allowed for resumes"), false);
  }
};

// Multer instance (limit 10 MB for resumes)
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
});

// === Resume Upload API ===
const uploadResume = (req, res) => {
  upload.single("resume")(req, res, async (err) => {
    if (err) {
      return res
        .status(400)
        .json({ success: false, message: err.message || "Error uploading resume" });
    }
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No resume uploaded" });
    }

    try {
      res.status(200).json({
        success: true,
        message: "Resume uploaded successfully",
        file: {
          field: "resume",
          filename: req.file.filename,
          path: req.file.path,
          size: req.file.size,
          mimetype: req.file.mimetype,
        },
      });
    } catch (e) {
      res.status(500).json({ success: false, message: e.message });
    }
  });
};


const getUserApplications = async (req, res) => {
  try {
    const { userToken, status } = req.body; // ✅ take status from body

    if (!userToken) {
      return res.status(400).json({ error: "userToken is required" });
    }

    if (!status || !["draft", "submitted"].includes(status)) {
      return res.status(400).json({ error: "Valid status is required (draft or submitted)" });
    }

    // Find user
    const user = await User.findOne({ where: { userToken, activeInd: true } });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Fetch applications by status with full job details
    const applications = await JobApplication.findAll({
      where: { userId: user.id, status, activeInd: true },
      include: [
        {
          model: Job,
          as: "job",
          attributes: ["jobToken", "title", "description"], // same as jobDetails
          include: [
            {
              model: JobInfo,
              as: "jobInfo",
              attributes: ["location", "experienceLevel", "jobType", "salaryRange", "requirements", "skills"]
            }
          ]
        }
      ],
      order: [["updatedAt", "DESC"]],
    });

    if (!applications || applications.length === 0) {
      return res.status(404).json({ message: `No ${status} applications found for this user` });
    }

    return res.status(200).json({
      message: `${status.charAt(0).toUpperCase() + status.slice(1)} applications retrieved successfully`,
      applications,
    });
  } catch (error) {
    console.error("Error fetching user applications:", error);
    return res.status(500).json({ error: "Internal server error", details: error.message });
  }
};





module.exports = { 

    getPublishedJobs,
    applyJob,
    uploadResume,login,
  register,
  updateUserDetails,forgotPassword,resetPassword,passwordreset,getUserDetails,getUserApplications


 };
