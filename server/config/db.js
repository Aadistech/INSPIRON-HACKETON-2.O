const mongoose = require('mongoose');

/**
 * Establishes a MongoDB Atlas / MongoDB connection using Mongoose.
 * Throws when MONGO_URI is missing so misconfigured deployments fail fast.
 */
async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
  });

  return conn;
}

module.exports = connectDB;
