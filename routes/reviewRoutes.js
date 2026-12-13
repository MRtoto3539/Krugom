
const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
    createReview,
    getClubReviews
} = require('../controllers/reviewController');
router.post('/:clubId', protect, createReview);
router.get('/:clubId', getClubReviews);
module.exports = router;
