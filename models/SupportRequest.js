const mongoose = require('mongoose');
const supportRequestSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    message: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['open', 'in_progress', 'closed'],
        default: 'open'
    },
    answer: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});
module.exports = mongoose.model('SupportRequest', supportRequestSchema);