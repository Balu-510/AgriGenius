const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

// @desc    Get all products (supports search, category filter, pagination)
// @route   GET /api/products?keyword=&category=&page=&limit=
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const filter = {};
  if (req.query.keyword) {
    filter.$text = { $search: req.query.keyword };
  }
  if (req.query.category) {
    filter.category = req.query.category;
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('seller', 'name email phone location')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  res.json({
    success: true,
    count: products.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: products,
  });
});

// @desc    Get single product by id
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate(
    'seller',
    'name email phone location'
  );

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({ success: true, data: product });
});

// @desc    Create a new product listing
// @route   POST /api/products
// @access  Private (farmer/admin)
const createProduct = asyncHandler(async (req, res) => {
  const { name, category, description, price, unit, quantityAvailable, image, location } = req.body;

  const product = await Product.create({
    seller: req.user._id,
    name,
    category,
    description,
    price,
    unit,
    quantityAvailable,
    image,
    location,
  });

  res.status(201).json({ success: true, data: product });
});

// @desc    Update a product listing (owner only)
// @route   PUT /api/products/:id
// @access  Private
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Ownership check - only the seller who created it (or an admin) can edit
  if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this product');
  }

  Object.assign(product, req.body);
  const updated = await product.save();

  res.json({ success: true, data: updated });
});

// @desc    Delete a product listing (owner only)
// @route   DELETE /api/products/:id
// @access  Private
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (product.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to delete this product');
  }

  await product.deleteOne();
  res.json({ success: true, message: 'Product removed' });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
