const Product = require('../models/productModel');
const cloudinary = require("../middleware/cloudinary");


const User = require("../models/userModel");
const sendEmail = require("../middleware/emailSender");

exports.createProductwithEmail = async (req, res) => {
  try {
    const { name, price } = req.body;

    const product = new Product({ name, price });
    await product.save();

    // 🔥 Get all admins
    const admins = await User.find({ role: "admin" });
    const adminEmails = admins.map(a => a.email);

    // 📧 Send email
    const subject = "New Product Created";
    const message = `
      <h3>New Product Alert 🚀</h3>
      <p>A new product has been created:</p>
      <ul>
        <li><strong>Name:</strong> ${product.name}</li>
          <li><strong>Price:</strong> ${product.price}</li>
      </ul>
    `;

    if (adminEmails.length > 0) {
      await sendEmail(adminEmails, subject, message);
    }

    return res.status(201).json({
      message: "Product created and admins notified",
      product,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};



// Create
exports.createProduct = async (req, res) => {
    const { name, price, quantity } = req.body;

    if (!name || price === undefined) {
        return res.status(400).json({ message: 'Product name and price are required' });
    }

    if (price < 0 || (quantity !== undefined && quantity < 0)) {
        return res.status(400).json({ message: 'Price and quantity must be non-negative' });
    }

    const product = await Product.create({ name, price, quantity: quantity || 0 });
    res.status(201).json(product);
};

// Get all
exports.getProducts = async (req, res) => {
    const products = await Product.find();
    res.json(products);
};

// Get one
exports.getProduct = async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
};

// Update
exports.updateProduct = async (req, res) => {
    const { name, price, quantity } = req.body;

    if (price !== undefined && price < 0) {
        return res.status(400).json({ message: 'Price must be non-negative' });
    }

    if (quantity !== undefined && quantity < 0) {
        return res.status(400).json({ message: 'Quantity must be non-negative' });
    }

    const product = await Product.findByIdAndUpdate(req.params.id, { name, price, quantity }, {
        new: true,
        runValidators: true
    });
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
};

// Delete
exports.deleteProduct = async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
};

