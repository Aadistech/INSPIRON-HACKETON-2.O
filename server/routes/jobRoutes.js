const express = require('express');
const { body } = require('express-validator');
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');
const { SOURCE_NAMES } = require('../config/sources');
const { isValidHttpsUrl } = require('../utils/urlValidator');

const router = express.Router();

const jobValidation = [
  body('title').trim().notEmpty().withMessage('Job title is required'),
  body('company').trim().notEmpty().withMessage('Company name is required'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('jobType')
    .isIn(['Internship', 'Full-Time', 'Part-Time', 'Contract'])
    .withMessage('Invalid jobType'),
  body('workMode')
    .isIn(['Remote', 'Hybrid', 'On-site'])
    .withMessage('Invalid workMode'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('eligibility').trim().notEmpty().withMessage('Eligibility is required'),
  body('stipend').trim().notEmpty().withMessage('Stipend or salary is required'),
  body('deadline').isISO8601().withMessage('Valid ISO deadline date is required'),
  body('applyUrl')
    .custom((value) => isValidHttpsUrl(value))
    .withMessage('applyUrl must be a valid HTTPS URL'),
  body('sourceName')
    .isIn(SOURCE_NAMES)
    .withMessage(`sourceName must be one of: ${SOURCE_NAMES.join(', ')}`),
  body('sourceWebsite')
    .optional({ values: 'falsy' })
    .custom((value) => isValidHttpsUrl(value))
    .withMessage('sourceWebsite must be a valid HTTPS URL'),
  body('externalJobUrl')
    .optional({ values: 'falsy' })
    .custom((value) => isValidHttpsUrl(value))
    .withMessage('externalJobUrl must be a valid HTTPS URL'),
];

router.get('/', getJobs);
router.get('/:id', getJobById);
router.post('/', protect, requireAdmin, jobValidation, createJob);
router.put(
  '/:id',
  protect,
  requireAdmin,
  [
    body('applyUrl')
      .optional()
      .custom((value) => isValidHttpsUrl(value))
      .withMessage('applyUrl must be a valid HTTPS URL'),
    body('sourceWebsite')
      .optional()
      .custom((value) => isValidHttpsUrl(value))
      .withMessage('sourceWebsite must be a valid HTTPS URL'),
    body('externalJobUrl')
      .optional()
      .custom((value) => isValidHttpsUrl(value))
      .withMessage('externalJobUrl must be a valid HTTPS URL'),
    body('sourceName')
      .optional()
      .isIn(SOURCE_NAMES)
      .withMessage(`sourceName must be one of: ${SOURCE_NAMES.join(', ')}`),
  ],
  updateJob
);
router.delete('/:id', protect, requireAdmin, deleteJob);

module.exports = router;
