const Club = require('../models/Club');
const Schedule = require('../models/Schedule');

const DAYS_OF_WEEK = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday'
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isValidTime = (value) => {
    if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) {
        return false;
    }
    const [hours, minutes] = value.split(':').map(Number);
    return hours <= 23 && minutes <= 59;
};

const parseInterests = (value) => {
    const values = Array.isArray(value) ? value : [value];
    return values
        .filter((item) => typeof item === 'string')
        .flatMap((item) => item.split(','))
        .map((item) => item.trim())
        .filter(Boolean);
};

const createClub = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({
                message: 'Только педагоги могут создавать кружки'
            });
        }
        const {
            name,
            description,
            category,
            ageFrom,
            ageTo,
            price,
            address,
            location,
            capacity,
            images
        } = req.body;
        if (
            !name ||
            !description ||
            !category ||
            ageFrom === undefined ||
            ageTo === undefined ||
            !address ||
            capacity === undefined
        ) {
            return res.status(400).json({
                message: 'Заполните обязательные поля'
            });
        }
        const club = await Club.create({
            name,
            description,
            category,
            ageFrom,
            ageTo,
            price: price || 0,
            address,
            location,
            capacity,
            images: images || [],
            teacher: req.user.id
        });
        res.status(201).json({
            message: 'Кружок успешно создан',
            club
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при создании кружка',
            error: error.message
        });
    }
};
// Получение списка активных кружков
const getClubs = async (req, res) => {
    try {
        const { age, minAge, maxAge, dayOfWeek, timeFrom, timeTo } = req.query;
        const ageProvided = age !== undefined;
        const ageRangeProvided = minAge !== undefined || maxAge !== undefined;

        if (ageProvided && ageRangeProvided) {
            return res.status(400).json({
                message: 'Используйте либо age, либо minAge и maxAge'
            });
        }

        const ageBounds = ageProvided
            ? { min: age, max: age }
            : { min: minAge, max: maxAge };
        for (const value of [ageBounds.min, ageBounds.max]) {
            if (
                value !== undefined &&
                (!/^\d+$/.test(String(value)) ||
                    Number(value) < 0 ||
                    Number(value) > 120)
            ) {
                return res.status(400).json({
                    message: 'Возраст должен быть целым числом от 0 до 120'
                });
            }
        }

        const minClubAge = ageBounds.min === undefined ? undefined : Number(ageBounds.min);
        const maxClubAge = ageBounds.max === undefined ? undefined : Number(ageBounds.max);
        if (
            minClubAge !== undefined &&
            maxClubAge !== undefined &&
            minClubAge > maxClubAge
        ) {
            return res.status(400).json({
                message: 'minAge не может быть больше maxAge'
            });
        }

        if (dayOfWeek && !DAYS_OF_WEEK.includes(dayOfWeek)) {
            return res.status(400).json({
                message: 'Некорректный день недели'
            });
        }
        for (const value of [timeFrom, timeTo]) {
            if (value !== undefined && !isValidTime(value)) {
                return res.status(400).json({
                    message: 'Время укажите в формате HH:mm'
                });
            }
        }
        if (timeFrom && timeTo && timeFrom > timeTo) {
            return res.status(400).json({
                message: 'timeFrom не может быть позже timeTo'
            });
        }

        const filter = { isActive: true };
        if (minClubAge !== undefined) {
            filter.ageTo = { $gte: minClubAge };
        }
        if (maxClubAge !== undefined) {
            filter.ageFrom = { $lte: maxClubAge };
        }

        const place = req.query.place || req.query.address || req.query.location;
        if (place !== undefined) {
            if (typeof place !== 'string' || !place.trim()) {
                return res.status(400).json({
                    message: 'Место проведения должно быть непустой строкой'
                });
            }
            filter.address = {
                $regex: escapeRegex(place.trim()),
                $options: 'i'
            };
        }

        const interests = parseInterests(req.query.interests);
        if (interests.length) {
            const patterns = interests.map((interest) => new RegExp(escapeRegex(interest), 'i'));
            filter.$or = [
                { category: { $in: patterns } },
                { name: { $in: patterns } },
                { description: { $in: patterns } }
            ];
        }

        if (dayOfWeek || timeFrom || timeTo) {
            const scheduleFilter = { isActive: true };
            if (dayOfWeek) {
                scheduleFilter.dayOfWeek = dayOfWeek;
            }
            if (timeFrom || timeTo) {
                scheduleFilter.startTime = {};
                if (timeFrom) {
                    scheduleFilter.startTime.$gte = timeFrom;
                }
                if (timeTo) {
                    scheduleFilter.startTime.$lte = timeTo;
                }
            }
            const clubIds = await Schedule.distinct('club', scheduleFilter);
            filter._id = { $in: clubIds };
        }

        const clubs = await Club.find(filter)
            .populate('teacher', 'firstName lastName')
            .sort({ name: 1 });
        res.status(200).json({
            count: clubs.length,
            clubs
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении списка кружков',
            error: error.message
        });
    }
};
// Получение одного кружка по id
const getClubById = async (req, res) => {
    try {
        const club = await Club.findOne({
            _id: req.params.id,
            isActive: true
        }).populate('teacher', 'firstName lastName email phone');
        if (!club) {
            return res.status(404).json({
                message: 'Кружок не найден'
            });
        }
        res.status(200).json({
            club
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении кружка',
            error: error.message
        });
    }
};
// Редактирование кружка
const updateClub = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({
                message: 'Только педагоги могут редактировать кружки'
            });
        }
        const {
            name,
            description,
            category,
            ageFrom,
            ageTo,
            price,
            address,
            location,
            capacity,
            images
        } = req.body;
        const club = await Club.findOneAndUpdate(
            {
                _id: req.params.id,
                teacher: req.user.id
            },
            {
                name,
                description,
                category,
                ageFrom,
                ageTo,
                price,
                address,
                location,
                capacity,
                images
            },
            {
                new: true,
                runValidators: true
            }     
        );
        if (!club) {
            return res.status(404).json({
                message: 'Кружок не найден или у вас нет прав на его редактирование'
            });
        }
        res.status(200).json({
            message: 'Кружок успешно обновлён',
            club
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при обновлении кружка',
            error: error.message
        });
    }
};
// Удаление (деактивация) кружка
const deleteClub = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({
                message: 'Только педагоги могут удалять кружки'
            });
        }
        const club = await Club.findOneAndUpdate(
            {
                _id: req.params.id,
                teacher: req.user.id,
                isActive: true
            },
            {
                isActive: false
            },
            {
                new: true
            }
        );
        if (!club) {
            return res.status(404).json({
                message: 'Кружок не найден или у вас нет прав на его удаление'
            });
        }
        res.status(200).json({
            message: 'Кружок успешно деактивирован',
            club
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при удалении кружка',
            error: error.message
        });
    }
};

module.exports = { createClub, getClubs, getClubById, updateClub, deleteClub };
