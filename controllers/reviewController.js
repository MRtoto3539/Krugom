
const Review = require('../models/Review');
const Club = require('../models/Club');

// Создание отзыва
const createReview = async (req, res) => {
    try {
        // Проверяем, что запрос отправляет родитель
        if (req.user.role !== 'parent') {
            return res.status(403).json({
                message: 'Только родители могут оставлять отзывы'
            });
        }
        const { rating, text } = req.body;
        const { clubId } = req.params;
        if (!rating || !text) {
            return res.status(400).json({
                message: 'Укажите оценку и текст отзыва'
            });
        }
        if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
            return res.status(400).json({
                message: 'Оценка должна быть целым числом от 1 до 5'
            });
        }
        const clubExists = await Club.findOne({
            _id: clubId,
            isActive: true
        });
        if (!clubExists) {
            return res.status(404).json({
                message: 'Кружок не найден или неактивен'
            });
        }
        const review = await Review.create({
            parent: req.user.id,
            club: clubId,
            rating,
            text
        });
        res.status(201).json({
            message: 'Отзыв успешно добавлен',
            review
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при создании отзыва',
            error: error.message
        });
    }
};
// Получение всех отзывов кружка
const getClubReviews = async (req, res) => {
    try {
        const { clubId } = req.params;
        const clubExists = await Club.findOne({
            _id: clubId,
            isActive: true
        });
        if (!clubExists) {
            return res.status(404).json({
                message: 'Кружок не найден или неактивен'
            });
        }
        const reviews = await Review.find({ club: clubId })
            .populate('parent', 'firstName lastName')
            .sort({ createdAt: -1 });
        res.status(200).json({
            count: reviews.length,
            reviews
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении отзывов',
            error: error.message
        });
    }
};
module.exports = {createReview, getClubReviews};

