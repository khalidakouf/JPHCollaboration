const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://mongodb:27017/nexus';
  await mongoose.connect(uri);
  console.log(`MongoDB connecté : ${mongoose.connection.host}`);
};

module.exports = connectDB;
