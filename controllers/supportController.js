const SupportRequest = require('../models/SupportRequest');
const createSupportRequest = async (req, res) => {
    try {
        const { subject, message } = req.body;

        if (!subject || !message) {
            return res.status(400).json({
                message: 'Заполните тему и текст обращения'
            });
        }

        const supportRequest = await SupportRequest.create({
            user: req.user.id,
            subject,
            message
        });

        res.status(201).json({
            message: 'Обращение успешно отправлено',
            supportRequest
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при отправке обращения',
            error: error.message
        });
    }
};
const getSupportRequests = async (req, res) => {
    try {
        const supportRequests = await SupportRequest.find({
            user: req.user.id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            count: supportRequests.length,
            supportRequests
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении обращений',
            error: error.message
        });
    }
};
const getSupportRequestById = async (req, res) => {
    try {
        const supportRequest = await SupportRequest.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!supportRequest) {
            return res.status(404).json({
                message: 'Обращение не найдено'
            });
        }

        res.status(200).json({
            supportRequest
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении обращения',
            error: error.message
        });
    }
};
module.exports = {createSupportRequest, getSupportRequests, getSupportRequestById};