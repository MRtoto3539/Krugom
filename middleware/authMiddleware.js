const jwt = require('jsonwebtoken');
const protect = (req, res, next) => {
    try {
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: 'Ошибка конфигурации сервера'
            });
        }
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Необходима авторизация'
            });
        }
        const parts = authHeader.split(' ');
        if (parts.length !== 2 || !parts[1]) {
            return res.status(401).json({
                message: 'Некорректный формат токена'
            });
        }
        const token = parts[1];
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            message: 'Недействительный или просроченный токен'
        });
    }
};

module.exports = protect;