const User = require('../models/User');
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({
                message: 'Пользователь не найден'
            });
        }
        res.json({
            user
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении данных пользователя',
            error: error.message
        });
    }
};
module.exports = {getMe};