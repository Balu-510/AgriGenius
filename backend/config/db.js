const mongoose = require('mongoose');

// connectDB establishes the Mongoose connection to MongoDB.
// We keep this isolated so server.js stays clean and this
// can be reused by the seeder script too.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1); // fail fast if DB is unreachable
  }
};

module.exports = connectDB;
