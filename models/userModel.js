const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, unique: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please use a valid email address']
    },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['admin', 'salesperson', 'storekeeper'], default: 'salesperson' },
    phone: { type: String, required: true, unique: true, trim: true }
}, { timestamps: true, strict: true });

module.exports = mongoose.model('User', userSchema);
