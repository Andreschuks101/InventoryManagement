const User = require('../models/userModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sendEmail = require("../middleware/emailSender");

// REGISTER USER
exports.registerUser = async (req, res) => {
    try {
        const { name, password, email, role, phone } = req.body;

        // Validate Input
        if (!name || !email || !password || !phone) {
            return res.status(400).json({
                message: 'Name, email, password and phone are required'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters'
            });
        }

        // Check for existing user
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return res.status(400).json({
                message: 'User with email already exists'
            });
        }

        const existingPhone = await User.findOne({ phone });
        if (existingPhone) {
            return res.status(400).json({
                message: 'User with same phone number already exists'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Fix role logic
        const userRole = role === 'admin' || role === 'salesperson'
            ? role
            : 'salesperson';

        const user = await User.create({
            name,
            password: passwordHash,
            email,
            role: userRole,
            phone
        });

        res.status(201).json({
            message: 'User created successfully',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phone: user.phone
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET CURRENT USER
exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json(user);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// LOGIN USER
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not defined");
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: 'Invalid credentials'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid credentials'
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // Send email
        const subject = "New Login Alert";
        const message = `
            <h3>Hey ${user.name} 🚀</h3>
            <p>We just noticed a login into your account:</p>
            <ul>
                <li><strong>Location:</strong> Ikeja Lagos</li>
                <li><strong>Device:</strong> Chrome</li>
            </ul>
            <p>Thank you for banking with us</p>
        `;

        await sendEmail(user.email, subject, message);

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
