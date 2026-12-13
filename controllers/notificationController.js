const Notification = require('../models/Notification');
// Получение уведомлений пользователя
const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            user: req.user.id
        }).sort({ createdAt: -1 });
        const unreadCount = notifications.filter(
            notification => !notification.isRead
        ).length;
        res.status(200).json({
            count: notifications.length,
            unreadCount,
            notifications
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении уведомлений',
            error: error.message
        });
    }
};
//Отметка одного уведомления как прочитанного
const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                isRead: true
            },
            {
                new: true
            }
        );
        if (!notification) {
            return res.status(404).json({
                message: 'Уведомление не найдено'
            });
        }
        res.status(200).json({
            message: 'Уведомление отмечено как прочитанное',
            notification
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при обновлении уведомления',
            error: error.message
        });
    }
};
const markAllAsRead = async (req, res) => {
    try {
        const result = await Notification.updateMany(
            {
                user: req.user.id,
                isRead: false
            },
            {
                isRead: true
            }
        );
        res.status(200).json({
            message: 'Все уведомления отмечены как прочитанные',
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при обновлении уведомлений',
            error: error.message
        });
    }
};
module.exports = {getNotifications, markAsRead, markAllAsRead};