const Schedule = require('../models/Schedule');
const Club = require('../models/Club');
// Создание расписания
const createSchedule = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({
                message: 'Только педагоги могут создавать расписание'
            });
        }
        const { dayOfWeek, startTime, endTime, groupName } = req.body;
        if (!dayOfWeek || !startTime || !endTime) {
            return res.status(400).json({
                message: 'Укажите день недели и время занятий'
            });
        }
        const club = await Club.findOne({
            _id: req.params.clubId,
            teacher: req.user.id,
            isActive: true
        });
        if (!club) {
            return res.status(404).json({
                message: 'Кружок не найден или недоступен'
            });
        }
        const schedule = await Schedule.create({
            club: club._id,
            dayOfWeek,
            startTime,
            endTime,
            groupName: groupName || 'Основная группа'
        });
        res.status(201).json({
            message: 'Расписание успешно создано',
            schedule
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при создании расписания',
            error: error.message
        });
    }
};
// Получение расписания кружка
const getSchedules = async (req, res) => {
    try {
        const schedules = await Schedule.find({
            club: req.params.clubId,
            isActive: true
        }).sort({
            dayOfWeek: 1,
            startTime: 1
        });

        res.status(200).json({
            count: schedules.length,
            schedules
        });

    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении расписания',
            error: error.message
        });
    }
};
// Обновление расписания
const updateSchedule = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({
                message: 'Только педагоги могут изменять расписание'
            });
        }
        const { dayOfWeek, startTime, endTime, groupName } = req.body;
        const schedule = await Schedule.findById(req.params.id)
            .populate('club');
        if (!schedule || !schedule.club.isActive ||
            schedule.club.teacher.toString() !== req.user.id) {
            return res.status(404).json({
                message: 'Расписание не найдено или недоступно'
            });
        }
        schedule.dayOfWeek = dayOfWeek || schedule.dayOfWeek;
        schedule.startTime = startTime || schedule.startTime;
        schedule.endTime = endTime || schedule.endTime;
        schedule.groupName = groupName || schedule.groupName;
        await schedule.save();
        res.status(200).json({
            message: 'Расписание успешно обновлено',
            schedule
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при обновлении расписания',
            error: error.message
        });
    }
};
// Удаление расписания
const deleteSchedule = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({
                message: 'Только педагоги могут удалять расписание'
            });
        }
        const schedule = await Schedule.findById(req.params.id)
            .populate('club');
        if (!schedule || !schedule.club.isActive ||
            schedule.club.teacher.toString() !== req.user.id) {
            return res.status(404).json({
                message: 'Расписание не найдено или недоступно'
            });
        }
        schedule.isActive = false;
        await schedule.save();
        res.status(200).json({
            message: 'Расписание успешно удалено'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при удалении расписания',
            error: error.message
        });
    }
};
module.exports = { createSchedule, getSchedules, updateSchedule, deleteSchedule };