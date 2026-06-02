const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('./models/User');

// Connect to your MongoDB
const mongoURI = process.env.MONGO_URI || "mongodb+srv://FARHAN:MDFARHAN@cluster0.tvtddai.mongodb.net/churnDB?appName=Cluster0";
mongoose.connect(mongoURI)
    .then(() => console.log("Connected to MongoDB"))
    .catch(err => console.error("Could not connect", err));

async function createAccount() {
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash("admin123", salt); // Your password is admin123

        const newUser = new User({
            email: "farhan@telecom.com",
            password: hashedPassword,
            domain: "telecom",
            companyName: "Farhan Telecom"
        });

        await newUser.save();
        console.log("✅ Success! Admin created.");
        console.log("📧 Email: farhan@telecom.com");
        console.log("🔑 Password: admin123");
        process.exit();
    } catch (err) {
        console.log("Error (You probably already created this user!):", err.message);
        process.exit();
    }
}

createAccount();