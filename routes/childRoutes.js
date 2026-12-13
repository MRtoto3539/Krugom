const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
    createChild,
    getChildren,
    deleteChild,
    updateChild,
    getRecommendations
} = require('../controllers/childController');

router.post('/', protect, createChild);
router.get('/', protect, getChildren);
router.get('/:id/recommendations', protect, getRecommendations);
router.delete('/:id', protect, deleteChild);
router.put('/:id', protect, updateChild);
module.exports = router;
