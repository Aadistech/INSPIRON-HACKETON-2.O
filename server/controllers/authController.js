const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const Student = require('../models/Student');

function signToken(student) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured on the server.');
  }
  return jwt.sign(
    { id: student._id.toString(), role: student.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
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

// POST /api/auth/register
async function register(req, res, next) {
  try {
    if (handleValidationErrors(req, res)) return;

    const { name, email, password, college, degree, year, skills, resumeUrl } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await Student.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    // Force 'student' role on public registration to prevent privilege escalation
    const student = await Student.create({
      name,
      email: normalizedEmail,
      password,
      college: college || '',
      degree: degree || '',
      year: year || '',
      skills: Array.isArray(skills) ? skills : [],
      resumeUrl: resumeUrl || '',
      role: 'student',
    });

    const token = signToken(student);

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      token,
      student,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    if (handleValidationErrors(req, res)) return;

    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const student = await Student.findOne({ email: normalizedEmail }).select('+password');
    if (!student) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isMatch = await student.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(student);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      student: student.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res) {
  res.json({
    success: true,
    student: req.user,
  });
}

module.exports = {
  register,
  login,
  getMe,
};
