const { validationResult } = require('express-validator');
const Application = require('../models/Application');
const Job = require('../models/Job');

// POST /api/applications/apply/:jobId
async function applyToJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    if (!job.isActive) {
      return res.status(400).json({
        success: false,
        message: 'This opportunity is no longer active.',
      });
    }

    if (new Date(job.deadline) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'The application deadline for this opportunity has passed.',
      });
    }

    const existingApplication = await Application.findOne({
      studentId: req.user._id,
      jobId: job._id,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'You have already recorded an application for this opportunity.',
        application: existingApplication,
      });
    }

    // Always use the authoritative external applyUrl stored on the Job record
    const application = await Application.create({
      studentId: req.user._id,
      jobId: job._id,
      status: 'Clicked Apply',
      externalApplyUrl: job.applyUrl,
      sourceName: job.sourceName,
      sourceWebsite: job.sourceWebsite,
    });

    res.status(201).json({
      success: true,
      message: 'Application activity recorded successfully',
      application,
      redirectUrl: job.applyUrl,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/applications/my
async function getMyApplications(req, res, next) {
  try {
    const applications = await Application.find({ studentId: req.user._id })
      .populate(
        'jobId',
        'title company companyLogo location jobType workMode stipend deadline sourceName sourceWebsite externalJobUrl isActive'
      )
      .sort({ appliedAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/applications/:id/confirm
async function confirmApplication(req, res, next) {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application record not found.',
      });
    }

    if (application.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You can only confirm your own applications.',
      });
    }

    if (application.status !== 'Clicked Apply') {
      return res.json({
        success: true,
        message: `Application is already marked as "${application.status}".`,
        application,
      });
    }

    application.status = 'Submitted (student-confirmed)';
    application.confirmedAt = new Date();
    await application.save();

    res.json({
      success: true,
      message: 'Application confirmed as Submitted (student-confirmed).',
      application,
    });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/applications/:id/status
async function updateApplicationStatus(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application record not found.',
      });
    }

    const isOwner = application.studentId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You are not authorized to update this application.',
      });
    }

    const { status } = req.body;
    application.status = status;
    if (status === 'Submitted (student-confirmed)' && !application.confirmedAt) {
      application.confirmedAt = new Date();
    }
    await application.save();

    res.json({
      success: true,
      message: `Application status updated to "${status}".`,
      application,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  applyToJob,
  getMyApplications,
  confirmApplication,
  updateApplicationStatus,
};
