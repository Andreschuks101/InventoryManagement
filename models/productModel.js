const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, default: 0, min: 0 }
}, { timestamps: true, strict: true });

productSchema.index({ name: 1 });

module.exports = mongoose.model('Product', productSchema);