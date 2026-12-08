const { validationResult } = require('express-validator');
const Job = require('../models/Job');
const { SUPPORTED_SOURCES, SOURCE_WEBSITE_MAP } = require('../config/sources');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function handleValidationErrors(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
    return true;
  }
  return false;
}

// GET /api/jobs
async function getJobs(req, res, next) {
  try {
    const {
      search,
      title,
      company,
      location,
      type,
      jobType,
      workMode,
      skills,
      source,
      sourceName,
      stipend,
      minStipend,
      page = 1,
      limit = 20,
      sort = '-createdAt',
      includeInactive,
    } = req.query;

    const query = {};

    if (includeInactive !== 'true') {
      query.isActive = true;
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [
        { title: regex },
        { company: regex },
        { description: regex },
        { skills: regex },
      ];
    }

    if (title && title.trim()) {
      query.title = new RegExp(escapeRegex(title.trim()), 'i');
    }

    if (company && company.trim()) {
      query.company = new RegExp(escapeRegex(company.trim()), 'i');
    }

    if (location && location.trim() && location.toLowerCase() !== 'all') {
      query.location = new RegExp(escapeRegex(location.trim()), 'i');
    }

    const effectiveType = jobType || type;
    if (effectiveType && effectiveType.toLowerCase() !== 'all') {
      query.jobType = new RegExp(`^${escapeRegex(effectiveType.trim())}$`, 'i');
    }

    if (workMode && workMode.toLowerCase() !== 'all') {
      query.workMode = new RegExp(`^${escapeRegex(workMode.trim())}$`, 'i');
    }

    const effectiveSource = sourceName || source;
    if (effectiveSource && effectiveSource.toLowerCase() !== 'all') {
      query.sourceName = new RegExp(`^${escapeRegex(effectiveSource.trim())}$`, 'i');
    }

    if (skills) {
      const skillList = Array.isArray(skills)
        ? skills
        : String(skills)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
      if (skillList.length > 0) {
        query.skills = {
          $all: skillList.map((s) => new RegExp(`^${escapeRegex(s)}$`, 'i')),
        };
      }
    }

    if (minStipend !== undefined && minStipend !== '') {
      const parsedMin = Number(minStipend);
      if (!Number.isNaN(parsedMin)) {
        query.stipendMin = { $gte: parsedMin };
      }
    } else if (stipend && stipend.trim() && stipend.toLowerCase() !== 'all') {
      const numeric = Number(stipend);
      if (!Number.isNaN(numeric)) {
        query.stipendMin = { $gte: numeric };
      } else {
        query.stipend = new RegExp(escapeRegex(stipend.trim()), 'i');
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    const allowedSorts = new Set([
      '-createdAt',
      'createdAt',
      'deadline',
      '-deadline',
      '-stipendMin',
      'stipendMin',
    ]);
    const sortOption = allowedSorts.has(sort) ? sort : '-createdAt';

    const [jobs, total] = await Promise.all([
      Job.find(query).sort(sortOption).skip(skip).limit(limitNum),
      Job.countDocuments(query),
    ]);

    res.json({
      success: true,
      count: jobs.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum) || 1,
      jobs,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/jobs/:id
async function getJobById(req, res, next) {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    res.json({
      success: true,
      job,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/jobs (Admin only)
async function createJob(req, res, next) {
  try {
    if (handleValidationErrors(req, res)) return;

    const body = { ...req.body };
    if (!body.sourceWebsite && body.sourceName && SOURCE_WEBSITE_MAP[body.sourceName]) {
      body.sourceWebsite = SOURCE_WEBSITE_MAP[body.sourceName];
    }
    if (!body.externalJobUrl) {
      body.externalJobUrl = body.applyUrl;
    }

    const job = await Job.create(body);

    res.status(201).json({
      success: true,
      message: 'Job opportunity created successfully',
      job,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/jobs/:id (Admin only)
async function updateJob(req, res, next) {
  try {
    if (handleValidationErrors(req, res)) return;

    const updates = { ...req.body };
    if (updates.sourceName && !updates.sourceWebsite && SOURCE_WEBSITE_MAP[updates.sourceName]) {
      updates.sourceWebsite = SOURCE_WEBSITE_MAP[updates.sourceName];
    }

    const job = await Job.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    res.json({
      success: true,
      message: 'Job opportunity updated successfully',
      job,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/jobs/:id (Admin only)
async function deleteJob(req, res, next) {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job opportunity not found.',
      });
    }

    res.json({
      success: true,
      message: 'Job opportunity deleted successfully',
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/sources
async function getSources(_req, res, next) {
  try {
    const counts = await Job.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$sourceName', activeListings: { $sum: 1 } } },
    ]);

    const countMap = counts.reduce((acc, item) => {
      acc[item._id] = item.activeListings;
      return acc;
    }, {});

    const sources = SUPPORTED_SOURCES.map((source) => ({
      ...source,
      activeListings: countMap[source.name] || 0,
    }));

    res.json({
      success: true,
      sources,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getSources,
};
