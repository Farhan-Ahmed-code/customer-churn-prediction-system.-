const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid Email or Password' });
        }

        // 2. Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid Email or Password' });
        }

        // 3. Create JWT Token
        const jwtSecret = process.env.JWT_SECRET || 'churnsense_super_secret_key_2026';
        const token = jwt.sign(
            { id: user._id, domain: user.domain },
            jwtSecret,
            { expiresIn: '1d' }
        );

        // 4. Send success response
        res.json({
            token,
            domain: user.domain,
            companyName: user.companyName
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during login' });
    }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { email, password, companyName } = req.body;
    const domain = req.body.domain || 'telecom'; // Fallback default to prevent schema crash

    // 1. Basic validation
    if (!email || !password || !companyName) {
        return res.status(400).json({ message: 'All fields (email, password, companyName) are required' });
    }

    // Validate domain
    const validDomains = ['telecom', 'ecommerce', 'saas'];
    if (!validDomains.includes(domain)) {
        return res.status(400).json({ message: 'Invalid domain. Must be telecom, ecommerce, or saas' });
    }

    try {
        // 2. Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // 3. Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Create new user
        const newUser = new User({
            email,
            password: hashedPassword,
            domain,
            companyName
        });

        await newUser.save();

        // 5. Success response
        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user: {
                id: newUser._id,
                email: newUser.email,
                domain: newUser.domain,
                companyName: newUser.companyName
            }
        });

    } catch (error) {
        console.error("Register Error:", error);
        return res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;