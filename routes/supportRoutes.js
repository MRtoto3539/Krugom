const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
    createSupportRequest,
    getSupportRequests,
    getSupportRequestById
} = require('../controllers/supportController');
router.post('/', protect, createSupportRequest);
router.get('/', protect, getSupportRequests);
router.get('/:id', protect, getSupportRequestById);
module.exports = router;