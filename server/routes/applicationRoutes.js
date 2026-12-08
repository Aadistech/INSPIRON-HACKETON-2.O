const express = require('express');
const { body } = require('express-validator');
const {
  applyToJob,
  getMyApplications,
  confirmApplication,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { APPLICATION_STATUSES } = require('../models/Application');

const router = express.Router();

router.use(protect);

router.post('/apply/:jobId', applyToJob);
router.get('/my', getMyApplications);
router.patch('/:id/confirm', confirmApplication);
router.patch(
  '/:id/status',
  [
    body('status')
      .isIn(APPLICATION_STATUSES)
      .withMessage(`Status must be one of: ${APPLICATION_STATUSES.join(', ')}`),
  ],
  updateApplicationStatus
);

module.exports = router;
