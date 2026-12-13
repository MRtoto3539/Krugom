const mongoose = require('mongoose');
const favoriteSchema = new mongoose.Schema({
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    club: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Club',
        required: true
    }
}, {
    timestamps: true
});
favoriteSchema.index(
    { parent: 1, club: 1 },
    { unique: true }
);
module.exports = mongoose.model('Favorite', favoriteSchema);