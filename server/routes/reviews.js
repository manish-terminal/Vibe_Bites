const express = require('express');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// @route   GET /api/reviews/product/:productId
// @desc    Get reviews for a product
// @access  Public
router.get('/product/:productId', asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  // Mock reviews data (in real app, this would come from a Review model)
  const reviews = [
    {
      id: 1,
      userId: 'user1',
      userName: 'Priya Sharma',
      rating: 5,
      title: 'Absolutely Delicious!',
      comment: 'This is my new favorite snack! The taste is amazing and it\'s so healthy.',
      date: new Date('2024-01-15'),
      verified: true
    },
    {
      id: 2,
      userId: 'user2',
      userName: 'Rahul Patel',
      rating: 5,
      title: 'Great Quality Product',
      comment: 'High quality ingredients and excellent taste. The packaging is also very good.',
      date: new Date('2024-01-10'),
      verified: true
    }
  ];

  const total = reviews.length;
  const paginatedReviews = reviews.slice(skip, skip + parseInt(limit));

  res.json({
    success: true,
    data: {
      reviews: paginatedReviews,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      },
      productRating: product.rating,
      totalReviews: product.reviewCount
    }
  });
}));

// @route   POST /api/reviews
// @desc    Add a review for a product
// @access  Private
router.post('/', protect, [
  body('productId')
    .notEmpty()
    .withMessage('Product ID is required'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('comment')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Comment must be between 10 and 500 characters')
], asyncHandler(async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  const { productId, rating, title, comment } = req.body;

  // Check if product exists
  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  // Check if user has already reviewed this product
  // In real app, check against Review model
  const existingReview = false; // Mock check
  if (existingReview) {
    return res.status(400).json({
      success: false,
      message: 'You have already reviewed this product'
    });
  }

  // Create review (in real app, save to Review model)
  const review = {
    id: Date.now(),
    userId: req.user._id,
    userName: `${req.user.firstName} ${req.user.lastName}`,
    rating,
    title,
    comment,
    date: new Date(),
    verified: true
  };

  // Update product rating
  const newRating = product.updateRating(rating);
  await product.save();

  res.status(201).json({
    success: true,
    message: 'Review added successfully',
    data: { review, newProductRating: newRating }
  });
}));

// @route   PUT /api/reviews/:id
// @desc    Update a review
// @access  Private
router.put('/:id', protect, [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('comment')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Comment must be between 10 and 500 characters')
], asyncHandler(async (req, res) => {
  // Check for validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }

  const { id } = req.params;
  const { rating, title, comment } = req.body;

  // In real app, find and update review in database
  // For now, return mock response
  const review = {
    id: parseInt(id),
    userId: req.user._id,
    userName: `${req.user.firstName} ${req.user.lastName}`,
    rating: rating || 5,
    title: title || 'Updated Review',
    comment: comment || 'Updated comment',
    date: new Date(),
    verified: true
  };

  res.json({
    success: true,
    message: 'Review updated successfully',
    data: { review }
  });
}));

// @route   DELETE /api/reviews/:id
// @desc    Delete a review
// @access  Private
router.delete('/:id', protect, asyncHandler(async (req, res) => {
  const { id } = req.params;

  // In real app, find and delete review from database
  // For now, return mock response
  res.json({
    success: true,
    message: 'Review deleted successfully'
  });
}));

module.exports = router; 