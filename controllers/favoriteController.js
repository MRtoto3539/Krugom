const Favorite = require('../models/Favorite');
const Club = require('../models/Club');
// Добавление кружка в избранное
const addFavorite = async (req, res) => {
    try {
        if (req.user.role !== 'parent') {
            return res.status(403).json({
                message: 'Только родители могут добавлять кружки в избранное'
            });
        }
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
        const favoriteExists = await Favorite.findOne({
            parent: req.user.id,
            club: clubId
        });
        if (favoriteExists) {
            return res.status(400).json({
                message: 'Этот кружок уже находится в избранном'
            });
        }
        const favorite = await Favorite.create({
            parent: req.user.id,
            club: clubId
        });
        res.status(201).json({
            message: 'Кружок добавлен в избранное',
            favorite
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при добавлении в избранное',
            error: error.message
        });
    }
};
//Получение всех кружков в избраном 
const getFavorites = async (req, res) => {
    try {
        if (req.user.role !== 'parent') {
            return res.status(403).json({
                message: 'Только родители могут просматривать избранное'
            });
        }
        const favorites = await Favorite.find({
            parent: req.user.id
        })
            .populate({
                path: 'club',
                select: 'name description category ageFrom ageTo price address images'
            })
            .sort({ createdAt: -1 });
        res.status(200).json({
            count: favorites.length,
            favorites
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении избранного',
            error: error.message
        });
    }
};
//Удаление кружка из избранного
const removeFavorite = async (req, res) => {
    try {
        if (req.user.role !== 'parent') {
            return res.status(403).json({
                message: 'Только родители могут удалять кружки из избранного'
            });
        }
        const { clubId } = req.params;
        const favorite = await Favorite.findOneAndDelete({
            parent: req.user.id,
            club: clubId
        });
        if (!favorite) {
            return res.status(404).json({
                message: 'Кружок не найден в избранном'
            });
        }
        res.status(200).json({
            message: 'Кружок удалён из избранного',
            favorite
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при удалении из избранного',
            error: error.message
        });
    }
};
module.exports = {addFavorite, getFavorites, removeFavorite};


