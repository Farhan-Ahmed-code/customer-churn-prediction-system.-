const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    domain: { type: String, required: true, enum: ['telecom', 'ecommerce', 'saas'] },
    companyName: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);