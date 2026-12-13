const mongoose = require('mongoose');
const clubSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },
    ageFrom: {
        type: Number,
        required: true,
        min: 0
    },
    ageTo: {
        type: Number,
        required: true,
        min: 0
    },
    price: {
        type: Number,
        default: 0,
        min: 0
    },
    address: {
        type: String,
        required: true
    },
    location: {
        latitude: Number,
        longitude: Number
    },
    capacity: {
        type: Number,
        required: true,
        min: 1
    },
    images: [{
        type: String
    }],
    teacher: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});
module.exports = mongoose.model('Club', clubSchema);