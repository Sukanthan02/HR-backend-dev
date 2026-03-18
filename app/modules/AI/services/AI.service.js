const axios = require('axios');
const fs = require('fs');
const path =require ('path');
const FormData = require("form-data");
const db = require("../../../models");
const jobApplication= db.jobApplication;
const parsedResume=db.parsedResume;
const Job=db.job;




const GenerateJobDescription = async (req, res) => {
  try {
    const { role, experience } = req.body;

    // Validate input
    if (!role || !experience) {
      return res.status(400).send({ message: "job_role and experience are required." });
    }

    // Make API call to external service
    const response = await axios.post(
      'http://127.0.0.1:8000/generate-jd',
      {
        role,
        experience
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    // Return response from external API
    res.status(200).send({
      message: "Description generated successfully.",
      data: response.data
    });

  } catch (error) {
    // Handle external API errors
    if (error.response) {
      return res.status(error.response.status).send({
        message: "Failed to generate description.",
        error: error.response.data
      });
    }

    res.status(500).send({
      message: "Internal server error.",
      error: error.message
    });
  }
};






// const UploadResumesService = async (req, res) => {
//   try {
//     const files = req.files;
//     const { job_description, job_code } = req.body; // <-- added job_code

//     if (!files || files.length === 0) {
//       return res.status(400).send({ message: "At least one resume file is required." });
//     }

//     if (!job_description) {
//       return res.status(400).send({ message: "job_description is required." });
//     }

//     if (!job_code) {
//       return res.status(400).send({ message: "job_code is required." });
//     }

//     // 🔍 Find jobId from job_code
//     const job = await Job.findOne({ where: { jobCode: job_code } });
//     if (!job) {
//       return res.status(404).send({ message: `Job not found for job_code: ${job_code}` });
//     }
//     const jobId = job.id;

//     const formData = new FormData();
//     formData.append("job_description", job_description);

//     files.forEach(file => {
//       formData.append("files", file.buffer, {
//         filename: file.originalname,
//         contentType: file.mimetype,
//       });
//     });

//     const response = await axios.post(
//       "http://0.0.0.0:8000/api/upload-resumes",
//       formData,
//       { headers: { ...formData.getHeaders() }, maxBodyLength: Infinity, maxContentLength: Infinity }
//     );

//     const results = response.data.results;
//     const savedResumes = [];

//     for (let resObj of results) {
//       const parsed = resObj.data;
//       const scoring = resObj.scoring;

//       const applicantCode = resObj.file_name ? resObj.file_name.replace(/\.pdf$/i, "") : "";

//       // 🔍 Get Job Application using applicantCode
//       const jobApp = await jobApplication.findOne({ where: { applicantCode } });

//       if (!jobApp) {
//         console.warn(`Job Application not found for applicantCode: ${applicantCode}`);
//         continue;
//       }

//       // ✅ Save parsed resume including jobId
//       const saveData = await parsedResume.create({
//         jobApplicationId: jobApp.id,
//         jobId, // <-- save jobId here
//         job_description,
//         name: parsed.name || null,
//         email: parsed.email || null,
//         phone: parsed.phone || null,
//         experience_years: parsed.experience_years || null,
//         skills: parsed.skills || [],
//         education: parsed.education || [],
//         summary: parsed.summary || null,
//         score: scoring.score || 0,
//         strengths: scoring.strengths || [],
//         improvement_areas: scoring.improvement_areas || [],
//         rank_position: scoring.rank || null,
//         file_name: resObj.file_name,
//         parsed_date: resObj.parsed_date,
//       });

//       savedResumes.push(saveData);
//     }

//     return res.status(200).send({
//       message: "Resumes processed & saved successfully.",
//       savedCount: savedResumes.length,
//       savedResumes,
//     });

//   } catch (error) {
//     console.error("Upload error:", error);
//     return res.status(500).send({
//       message: "Internal server error.",
//       error: error.message,
//     });
//   }
// };



// const UploadResumesService = async (req, res) => {
//   try {
//     const { jobToken, sourceName } = req.body;

//     if (!jobToken) {
//       return res.status(400).send({ message: "jobToken is required." });
//     }

//     if (!sourceName) {
//       return res.status(400).send({ message: "sourceName is required." });
//     }

//     // 🔍 Find job using jobToken
//     const job = await Job.findOne({
//       where: { jobToken },
//       attributes: ["id", "jobCode", "description", "title"]
//     });

//     if (!job) {
//       return res.status(404).send({ message: "Job not found." });
//     }

//     const jobId = job.id;
//     const jobCode = job.jobCode;
//     const job_description = job.description;

//     if (!job_description) {
//       return res.status(400).send({
//         message: "Job description not found in job table."
//       });
//     }

//     // 📂 Uploaded resumes folder
//     const sourceFolderPath = path.join(
//       "C:\\HR\\sources",
//       jobCode,
//       sourceName,
//       "Uploaded"
//     );

//     if (!fs.existsSync(sourceFolderPath)) {
//       return res.status(404).send({
//         message: "Uploaded folder does not exist.",
//         path: sourceFolderPath
//       });
//     }

//     // 🟡 Read PDF resumes ONLY
//     const files = fs
//       .readdirSync(sourceFolderPath)
//       .filter(f => f.toLowerCase().endsWith(".pdf"));

//     const pdfFiles = files.map(file => ({
//       fullPath: path.join(sourceFolderPath, file),
//       fileName: file
//     }));

//     if (pdfFiles.length === 0) {
//       return res.status(400).send({
//         message: "No PDF resumes found in Uploaded folder.",
//         sourceName,
//         jobCode
//       });
//     }

//     // 📨 Send files to parser API
//     const formData = new FormData();
//     formData.append("job_description", job_description);

//     for (const pdf of pdfFiles) {
//       const fileBuffer = fs.readFileSync(pdf.fullPath);

//       formData.append("files", fileBuffer, {
//         filename: pdf.fileName,
//         contentType: "application/pdf"
//       });
//     }

//     const response = await axios.post(
//       "http://0.0.0.0:8000/api/upload-resumes-extended",
//       formData,
//       {
//         headers: formData.getHeaders(),
//         maxBodyLength: Infinity,
//         maxContentLength: Infinity
//       }
//     );

//     const results = response.data.results;

//     const savedResumes = [];
//     const updatedApplications = [];
//     const createdApplications = [];

//     // 🚀 PROCESS EACH RESUME RESULT
//     for (let resObj of results) {
//       if (!resObj.success) continue;

//       const applicantCode = `${jobCode}-${Date.now()}-${Math.floor(Math.random() * 9999)}`;


//       const personal = resObj.personal_details || {};
//       const professional = resObj.professional_details || {};
//       const education = resObj.educational_details || {};

//       // 🟢 FIRST: UPSERT JOB APPLICATION
//       let jobApp = await jobApplication.findOne({
//         where: { applicantCode }
//       });

//       const jobApplicationPayload = {
//         applicantCode,
//         firstName: personal.name || null,
//         email: personal.email || null,
//         phone: personal.phone || null,
//         address: personal.address || null,
//         city: personal.city || null,
//         state: personal.state || null,
//         pincode: personal.pincode || null,

//         highestDegree: education.highestDegree || null,
//         branch: education.branch || null,
//         university: education.university || null,
//         graduationYear: education.graduationYear || null,
//         percentage: education.percentage || null,

//         experience: professional.experience || null,
//         currentCompany: professional.currentCompany || null,
//         noticePeriod: professional.noticePeriod || null,

//         resume: resObj.file_name,

//         jobId,
//         userId: null,        // 👈 As requested
//         statusId: 3,         // 👈 As requested
//         status: "submitted", // 👈 marking as submitted
//         activeInd: true
//       };

//       if (jobApp) {
//         await jobApp.update(jobApplicationPayload);
//         updatedApplications.push(jobApp);
//       } else {
//         jobApp = await jobApplication.create(jobApplicationPayload);
//         createdApplications.push(jobApp);
//       }

//       // 🟡 SECOND: SAVE PARSED RESUME DATA
//       const scoring = resObj.scoring || {};
//       const parsedResumeData = await parsedResume.create({
//         jobApplicationId: jobApp.id,
//         jobId,
//         job_description,

//         name: personal.name || null,
//         email: personal.email || null,
//         phone: personal.phone || null,

//         experience_years: professional.experience || null,
//         skills: professional.skills || [],
//         education: education.education || [],
//         summary: resObj.summary || null,

//         score: scoring.score || 0,
//         strengths: scoring.strengths || [],
//         improvement_areas: scoring.weaknesses || [],
//         rank_position: scoring.rank || null,

//         file_name: resObj.file_name,
//         parsed_date: resObj.parsed_date,
//         sourceName
//       });

//       savedResumes.push(parsedResumeData);
//     }

//     return res.status(200).send({
//       message: "Resumes processed successfully.",
//       jobCode,
//       sourceName,
//       uploadedCount: pdfFiles.length,
//       parserProcessed: results.length,
//       applicationsCreated: createdApplications.length,
//       applicationsUpdated: updatedApplications.length,
//       parsedSaved: savedResumes.length,
//       createdApplications,
//       updatedApplications,
//       savedResumes
//     });

//   } catch (error) {
//     console.error("Upload Resumes Error:", error);
//     return res.status(500).send({
//       message: "Failed to process resumes.",
//       error: error.message
//     });
//   }
// };




const UploadResumesService = async (req, res) => {
  try {
    const { jobToken, sourceName } = req.body;

    if (!jobToken) {
      return res.status(400).send({ message: "jobToken is required." });
    }

    if (!sourceName) {
      return res.status(400).send({ message: "sourceName is required." });
    }

    const job = await Job.findOne({
      where: { jobToken },
      attributes: ["id", "jobCode", "description", "title"]
    });

    if (!job) {
      return res.status(404).send({ message: "Job not found." });
    }

    const jobId = job.id;
    const jobCode = job.jobCode;
    const job_description = job.description;

    if (!job_description) {
      return res.status(400).send({
        message: "Job description not found in job table."
      });
    }

    // ---------- Folder paths ----------
    const basePath = path.join("C:\\HR RESUME\\sources", jobCode, sourceName);

    const uploadedPath = path.join(basePath, "Uploaded");
    const pendingPath = path.join(basePath, "Pending");
    const analysedPath = path.join(basePath, "Analysed");
    const failedPath = path.join(basePath, "Failed");

    // ensure folders exist
    [pendingPath, analysedPath, failedPath].forEach(dir => {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });

    if (!fs.existsSync(uploadedPath)) {
      return res.status(404).send({
        message: "Uploaded folder does not exist.",
        path: uploadedPath
      });
    }

    // ---------- STEP 1: Move Uploaded -> Pending ----------
    const uploadedFiles = fs
      .readdirSync(uploadedPath)
      .filter(f => f.toLowerCase().endsWith(".pdf"));

    if (uploadedFiles.length === 0) {
      return res.status(400).send({
        message: "No PDF resumes found in Uploaded folder.",
        sourceName,
        jobCode
      });
    }

    uploadedFiles.forEach(file => {
      fs.renameSync(
        path.join(uploadedPath, file),
        path.join(pendingPath, file)
      );
    });

    // ---------- Read files from Pending ----------
    const pendingFiles = fs
      .readdirSync(pendingPath)
      .filter(f => f.toLowerCase().endsWith(".pdf"));

    const pdfFiles = pendingFiles.map(file => ({
      fullPath: path.join(pendingPath, file),
      fileName: file
    }));

    const formData = new FormData();
    formData.append("job_description", job_description);

    for (const pdf of pdfFiles) {
      const fileBuffer = fs.readFileSync(pdf.fullPath);

      formData.append("files", fileBuffer, {
        filename: pdf.fileName,
        contentType: "application/pdf"
      });
    }

    // ---------- STEP 2: Call parser ----------
    const response = await axios.post(
      "http://0.0.0.0:8000/api/upload-resumes-extended",
      formData,
      {
        headers: formData.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity
      }
    );

    const results = response.data.results;

    const savedResumes = [];
    const createdApplications = [];
    const updatedApplications = [];

    // Map filename to pending path for later movement
    const filePathMap = Object.fromEntries(
      pdfFiles.map(f => [f.fileName, f.fullPath])
    );

    // ---------- STEP 3: Process parser results ----------
    for (let resObj of results) {
      const fileName = resObj.file_name;
      const pendingFilePath = filePathMap[fileName];

      try {
        if (!resObj.success) {
          // ---------- FAILED → move to Failed ----------
          fs.renameSync(
            pendingFilePath,
            path.join(failedPath, fileName)
          );
          continue;
        }

        const applicantCode = `${jobCode}-${Date.now()}-${Math.floor(
          Math.random() * 9999
        )}`;

        const personal = resObj.personal_details || {};
        const professional = resObj.professional_details || {};
        const education = resObj.educational_details || {};

        // ---------- UPSERT job application ----------
        let jobApp = await jobApplication.findOne({
          where: { applicantCode }
        });

        const jobApplicationPayload = {
          applicantCode,
          firstName: personal.name || null,
          email: personal.email || null,
          phone: personal.phone || null,
          address: personal.address || null,
          city: personal.city || null,
          state: personal.state || null,
          pincode: personal.pincode || null,

          highestDegree: education.highestDegree || null,
          branch: education.branch || null,
          university: education.university || null,
          graduationYear: education.graduationYear || null,
          percentage: education.percentage || null,

          experience: professional.experience || null,
          currentCompany: professional.currentCompany || null,
          noticePeriod: professional.noticePeriod || null,

          resume: fileName,

          jobId,
          userId: null,
          statusId: 3,
          status: "submitted",
          activeInd: true
        };

        if (jobApp) {
          await jobApp.update(jobApplicationPayload);
          updatedApplications.push(jobApp);
        } else {
          jobApp = await jobApplication.create(jobApplicationPayload);
          createdApplications.push(jobApp);
        }

        // ---------- Save parsed resume ----------
        const scoring = resObj.scoring || {};
        const parsedResumeData = await parsedResume.create({
          jobApplicationId: jobApp.id,
          jobId,
          job_description,

          name: personal.name || null,
          email: personal.email || null,
          phone: personal.phone || null,

          experience_years: professional.experience || null,
          skills: professional.skills || [],
          education: education.education || [],
          summary: resObj.summary || null,

          score: scoring.score || 0,
          strengths: scoring.strengths || [],
          improvement_areas: scoring.weaknesses || [],
          rank_position: scoring.rank || null,

          file_name: fileName,
          parsed_date: resObj.parsed_date,
          sourceName
        });

        savedResumes.push(parsedResumeData);

        // ---------- SUCCESS → move to Analysed ----------
        fs.renameSync(
          pendingFilePath,
          path.join(analysedPath, fileName)
        );
      } catch (err) {
        // Any exception → move file to Failed
        if (filePathMap[fileName] && fs.existsSync(filePathMap[fileName])) {
          fs.renameSync(
            filePathMap[fileName],
            path.join(failedPath, fileName)
          );
        }
        console.error("Resume processing failure:", fileName, err);
      }
    }

    return res.status(200).send({
      message: "Resumes processed successfully.",
      jobCode,
      sourceName,
      movedToPending: uploadedFiles.length,
      parserProcessed: results.length,
      applicationsCreated: createdApplications.length,
      applicationsUpdated: updatedApplications.length,
      parsedSaved: savedResumes.length,
      createdApplications,
      updatedApplications,
      savedResumes
    });

  } catch (error) {
    console.error("Upload Resumes Error:", error);
    return res.status(500).send({
      message: "Failed to process resumes.",
      error: error.message
    });
  }
};


module.exports = {
 GenerateJobDescription,
 UploadResumesService

};
