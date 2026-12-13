const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
    createEnrollment,
    getEnrollments,
    updateEnrollmentStatus,
    cancelEnrollment
} = require('../controllers/enrollmentController');
router.post('/', protect, createEnrollment);
router.get('/', protect, getEnrollments);
router.put('/:id/status', protect, updateEnrollmentStatus);
router.put('/:id/cancel', protect, cancelEnrollment);
module.exports = router;