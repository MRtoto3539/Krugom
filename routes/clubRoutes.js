const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
    createClub,
    getClubs,
    getClubById,
    updateClub,
    deleteClub
} = require('../controllers/clubController');
router.post('/', protect, createClub);
router.get('/', getClubs);
router.get('/:id', getClubById);
router.put('/:id', protect, updateClub);
router.delete('/:id', protect, deleteClub);
module.exports = router;