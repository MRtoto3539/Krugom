const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
    createSchedule,
    getSchedules,
    updateSchedule,
    deleteSchedule
} = require('../controllers/scheduleController');
router.post('/:clubId', protect, createSchedule);
router.get('/:clubId', getSchedules);
router.put('/:id', protect, updateSchedule);
router.delete('/:id', protect, deleteSchedule);
module.exports = router;