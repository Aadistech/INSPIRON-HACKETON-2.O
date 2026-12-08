const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');

// POST /api/saved-jobs/:jobId
async function saveJob(req, res, next) {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    const existing = await SavedJob.findOne({
      studentId: req.user._id,
      jobId: job._id,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'This opportunity is already in your saved list.',
        savedJob: existing,
      });
    }

    const savedJob = await SavedJob.create({
      studentId: req.user._id,
      jobId: job._id,
    });

    res.status(201).json({
      success: true,
      message: 'Opportunity saved successfully',
      savedJob,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/saved-jobs
async function getSavedJobs(req, res, next) {
  try {
    const savedJobs = await SavedJob.find({ studentId: req.user._id })
      .populate('jobId')
      .sort({ savedAt: -1 });

    res.json({
      success: true,
      count: savedJobs.length,
      savedJobs,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/saved-jobs/:jobId
async function removeSavedJob(req, res, next) {
  try {
    const deleted = await SavedJob.findOneAndDelete({
      studentId: req.user._id,
      jobId: req.params.jobId,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Saved opportunity not found.',
      });
    }

    res.json({
      success: true,
      message: 'Opportunity removed from saved list',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  saveJob,
  getSavedJobs,
  removeSavedJob,
};
