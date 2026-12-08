const mongoose = require('mongoose');
const { SOURCE_NAMES } = require('../config/sources');
const { isValidHttpsUrl } = require('../utils/urlValidator');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      index: true,
    },
    companyLogo: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      index: true,
    },
    jobType: {
      type: String,
      required: [true, 'Job type is required'],
      enum: ['Internship', 'Full-Time', 'Part-Time', 'Contract'],
      index: true,
    },
    workMode: {
      type: String,
      required: [true, 'Work mode is required'],
      enum: ['Remote', 'Hybrid', 'On-site'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    eligibility: {
      type: String,
      required: [true, 'Eligibility criteria is required'],
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
      index: true,
    },
    stipend: {
      type: String,
      required: [true, 'Stipend or salary is required'],
      trim: true,
    },
    stipendMin: {
      type: Number,
      default: 0,
      min: 0,
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    applyUrl: {
      type: String,
      required: [true, 'External apply URL is required'],
      trim: true,
      validate: {
        validator: isValidHttpsUrl,
        message: 'applyUrl must be a valid HTTPS URL',
      },
    },
    sourceName: {
      type: String,
      required: [true, 'Source platform name is required'],
      enum: SOURCE_NAMES,
      index: true,
    },
    sourceWebsite: {
      type: String,
      required: [true, 'Source website URL is required'],
      trim: true,
      validate: {
        validator: isValidHttpsUrl,
        message: 'sourceWebsite must be a valid HTTPS URL',
      },
    },
    externalJobUrl: {
      type: String,
      required: [true, 'External job listing URL is required'],
      trim: true,
      validate: {
        validator: isValidHttpsUrl,
        message: 'externalJobUrl must be a valid HTTPS URL',
      },
    },
    isDemo: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
  }
);

jobSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Job', jobSchema);
