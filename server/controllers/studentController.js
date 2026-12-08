const { validationResult } = require('express-validator');
const Student = require('../models/Student');

// GET /api/students/profile
async function getProfile(req, res) {
  res.json({
    success: true,
    profile: req.user,
  });
}

// PUT /api/students/profile
async function updateProfile(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: errors.array()[0].msg,
        errors: errors.array(),
      });
    }

    const allowedFields = ['name', 'college', 'degree', 'year', 'skills', 'resumeUrl'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Array.isArray(updates.skills)) {
      updates.skills = updates.skills
        .map((s) => String(s).trim())
        .filter(Boolean);
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Student profile updated successfully',
      profile: updatedStudent,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
};
