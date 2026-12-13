const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
// Регистрация 
const register = async (req, res) => {
    try {
        const { firstName, lastName, email, password, role, phone } = req.body;
        if (!firstName || !lastName || !email || !password || !role) {
            return res.status(400).json({
                message: 'Заполните все обязательные поля'
            });
        }
        if (typeof email !== 'string') {
            return res.status(400).json({
                message: 'Некорректный формат email'
            });
        }
        if (typeof password !== 'string') {
            return res.status(400).json({
                message: 'Пароль должен быть строкой'
            });
        }
        if (password.length < 6) {
            return res.status(400).json({
                message: 'Пароль должен содержать минимум 6 символов'
            });
        }
        if (!['parent', 'teacher'].includes(role)) {
            return res.status(400).json({
                message: 'Некорректная роль пользователя'
            });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({
                message: 'Пользователь с таким email уже существует'
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            firstName,
            lastName,
            email: normalizedEmail,
            password: hashedPassword,
            role,
            phone
        });
        res.status(201).json({
            message: 'Регистрация прошла успешно',
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Пользователь с таким email уже существует'
            });
        }
        res.status(500).json({
            message: 'Ошибка при регистрации',
            error: error.message
        });
    }
};
// Вход
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: 'Введите email и пароль'
            });
        }
        if (typeof email !== 'string') {
            return res.status(400).json({
                message: 'Некорректный формат email'
            });
        }
        if (typeof password !== 'string') {
            return res.status(400).json({
                message: 'Пароль должен быть строкой'
            });
        }
        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(401).json({
                message: 'Неверный email или пароль'
            });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                message: 'Неверный email или пароль'
            });
        }
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                message: 'Ошибка конфигурации сервера'
            });
        }
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d'
            }
        );
        res.json({
            message: 'Авторизация прошла успешно',
            token,
            user: {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при авторизации',
            error: error.message
        });
    }
};
module.exports = {
    register,
    login
};