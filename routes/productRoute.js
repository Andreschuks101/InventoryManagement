const express = require('express');
const { body, validationResult } = require('express-validator');
const asyncHandler = require('../middleware/asyncHandler');
const productController = require('../controllers/productController.js');

const router1 = express.Router();

//bring in middleware
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const validate = validations => async (req, res, next) => {
  await Promise.all(validations.map(validation => validation.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

router1.post(
  '/products',
  protect,
  authorizeRoles('admin'),
  validate([
    body('name').notEmpty().withMessage('Name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number')
  ]),
  asyncHandler(productController.createProduct)
);

router1.get('/products', protect, authorizeRoles('salesperson', 'admin'), asyncHandler(productController.getProducts));
router1.get('/products/:id', protect, authorizeRoles('salesperson', 'admin'), asyncHandler(productController.getProduct));
router1.put(
  '/products/:id',
  protect,
  authorizeRoles('admin'),
  validate([
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be non-negative'),
    body('quantity').optional().isInt({ min: 0 }).withMessage('Quantity must be non-negative')
  ]),
  asyncHandler(productController.updateProduct)
);
router1.delete('/products/:id', protect, authorizeRoles('admin'), asyncHandler(productController.deleteProduct));

module.exports = router1;