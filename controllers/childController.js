const mongoose = require('mongoose');
const Child = require('../models/Child');
const Club = require('../models/Club');

const getChildAge = (birthDate) => {
    const today = new Date();
    const dateOfBirth = new Date(birthDate);
    let age = today.getFullYear() - dateOfBirth.getFullYear();
    const monthDifference = today.getMonth() - dateOfBirth.getMonth();
    if (
        monthDifference < 0 ||
        (monthDifference === 0 && today.getDate() < dateOfBirth.getDate())
    ) {
        age--;
    }
    return age;
};
//Рекомендация
const getRecommendations = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({
                message: 'Ребёнок не найден'
            });
        }
        const child = await Child.findOne({
            _id: req.params.id,
            parent: req.user.id
        });
        if (!child) {
            return res.status(404).json({
                message: 'Ребёнок не найден'
            });
        }
        const age = getChildAge(child.birthDate);
        const interests = [
            ...new Set(
                (Array.isArray(child.interests) ? child.interests : [])
                    .filter(interest => typeof interest === 'string')
                    .map(interest => interest.trim().toLowerCase())
                    .filter(Boolean)
            )
        ];
        const clubs = await Club.find({
            isActive: true,
            ageFrom: { $lte: age },
            ageTo: { $gte: age }
        })
            .populate('teacher', 'firstName lastName');
        const recommendations = clubs
            .map(club => {
                const searchableText = [
                    club.category,
                    club.name,
                    club.description
                ]
                    .filter(Boolean)
                    .join(' ')
                    .toLowerCase();

                const matchedInterests = interests.filter(interest =>
                    searchableText.includes(interest)
                );

                return {
                    ...club.toObject(),
                    matchedInterests
                };
            })
            .filter(club => club.matchedInterests.length > 0)
        res.status(200).json({
            count: recommendations.length,
            childId: child._id,
            age,
            recommendations
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при подборе рекомендаций',
            error: error.message
        });
    }
};


const createChild = async (req, res) => {
    try {
        const { firstName, lastName, birthDate, interests } = req.body;
        if (!firstName || !lastName || !birthDate) {
            return res.status(400).json({
                message: 'Заполните обязательные поля'
            });
        }
        const child = await Child.create({
            firstName,
            lastName,
            birthDate,
            interests: interests || [],
            parent: req.user.id
        });
        res.status(201).json({
            message: 'Профиль ребёнка успешно создан',
            child
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при создании профиля ребёнка',
            error: error.message
        });
    }
};
// Получение списка детей родителя
const getChildren = async (req, res) => {
    try {
        const children = await Child.find({
            parent: req.user.id
        });
        res.status(200).json({
            count: children.length,
            children
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении списка детей',
            error: error.message
        });
    }
};
// Удаление профиля ребёнка
const deleteChild = async (req, res) => {
    try {
        const child = await Child.findOneAndDelete({
            _id: req.params.id,
            parent: req.user.id
        });
        if (!child) {
            return res.status(404).json({
                message: 'Ребёнок не найден'
            });
        }
        res.status(200).json({
            message: 'Профиль ребёнка успешно удалён'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при удалении профиля ребёнка',
            error: error.message
        });
    }
};
// Редактирование профиля ребёнка
const updateChild = async (req, res) => {
    try {
        const { firstName, lastName, birthDate, interests } = req.body;
        const child = await Child.findOneAndUpdate(
            {
                _id: req.params.id,
                parent: req.user.id
            },
            {
                firstName,
                lastName,
                birthDate,
                interests
            },
            {
                new: true,
                runValidators: true
            }
        );
        if (!child) {
            return res.status(404).json({
                message: 'Ребёнок не найден'
            });
        }
        res.status(200).json({
            message: 'Профиль ребёнка успешно обновлён',
            child
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при обновлении профиля ребёнка',
            error: error.message
        });
    }
};
module.exports = {
    createChild,
    getChildren,
    deleteChild,
    updateChild,
    getRecommendations
};