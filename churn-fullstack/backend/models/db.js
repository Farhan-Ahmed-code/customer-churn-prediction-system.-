const mongoose = require('mongoose')

const connectDB = async () => {
  // server.js handles connection globally, but we provide this helper for robustness
  if (mongoose.connection.readyState >= 1) {
    console.log('✅ MongoDB already connected (handled by server.js)');
    return mongoose.connection;
  }
  
  try {
    const mongoURI = process.env.MONGO_URI || "mongodb+srv://FARHAN:MdFARHAN@cluster0.tvtddai.mongodb.net/churnDB?appName=Cluster0";
    const conn = await mongoose.connect(mongoURI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    console.error(`❌ MongoDB connection failed: ${err.message}`);
  }
}

module.exports = connectDB
