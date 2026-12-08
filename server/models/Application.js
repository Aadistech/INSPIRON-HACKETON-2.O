const mongoose = require('mongoose');
const { SOURCE_NAMES } = require('../config/sources');
const { isValidHttpsUrl } = require('../utils/urlValidator');

const APPLICATION_STATUSES = [
  'Clicked Apply',
  'Submitted (student-confirmed)',
  'Under Review',
  'Shortlisted',
  'Rejected',
  'Selected',
];

const applicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    status: {
      type: String,
      enum: APPLICATION_STATUSES,
      default: 'Clicked Apply',
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    confirmedAt: {
      type: Date,
      default: null,
    },
    externalApplyUrl: {
      type: String,
      required: true,
      validate: {
        validator: isValidHttpsUrl,
        message: 'externalApplyUrl must be a valid HTTPS URL',
      },
    },
    sourceName: {
      type: String,
      enum: SOURCE_NAMES,
      required: true,
    },
    sourceWebsite: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: false,
  }
);

// Prevent duplicate applications for the same student and opportunity
applicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });

applicationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Application', applicationSchema);
module.exports.APPLICATION_STATUSES = APPLICATION_STATUSES;
