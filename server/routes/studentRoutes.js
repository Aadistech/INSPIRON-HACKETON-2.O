const express = require('express');
const { body } = require('express-validator');
const { getProfile, updateProfile } = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { isValidHttpsUrl } = require('../utils/urlValidator');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put(
  '/profile',
  [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('skills').optional().isArray().withMessage('Skills must be an array of strings'),
    body('resumeUrl')
      .optional({ values: 'falsy' })
      .custom((value) => isValidHttpsUrl(value))
      .withMessage('Resume URL must be a valid HTTPS URL'),
  ],
  updateProfile
);

module.exports = router;
