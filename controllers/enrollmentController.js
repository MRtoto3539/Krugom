const Enrollment = require('../models/Enrollment');
const Child = require('../models/Child');
const Club = require('../models/Club');
const Schedule = require('../models/Schedule');
const Notification = require('../models/Notification');
// Создание заявки на запись в кружок
const createEnrollment = async (req, res) => {
    try {
        if (req.user.role !== 'parent') {
            return res.status(403).json({
                message: 'Только родители могут записывать детей'
            });
        }
        const { child, club, schedule, comment } = req.body;
        if (!child || !club || !schedule) {
            return res.status(400).json({
                message: 'Укажите ребёнка, кружок и расписание'
            });
        }
        const childExists = await Child.findOne({
            _id: child,
            parent: req.user.id
        });
        if (!childExists) {
            return res.status(404).json({
                message: 'Ребёнок не найден'
            });
        }
        const clubExists = await Club.findOne({
            _id: club,
            isActive: true
        });
        if (!clubExists) {
            return res.status(404).json({
                message: 'Кружок не найден или неактивен'
            });
        }
        const scheduleExists = await Schedule.findOne({
            _id: schedule,
            club: club,
            isActive: true
        });
        if (!scheduleExists) {
            return res.status(404).json({
                message: 'Расписание не найдено или неактивно'
            });
        }
        const enrollment = await Enrollment.create({
            child,
            club,
            schedule,
            parent: req.user.id,
            comment
        });
        res.status(201).json({
            message: 'Заявка успешно отправлена',
            enrollment
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при создании заявки',
            error: error.message
        });
    }
};
// Получение заявок
const getEnrollments = async (req, res) => {
    try {
        let enrollments;
        if (req.user.role === 'parent') {
            enrollments = await Enrollment.find({
                parent: req.user.id
            })
                .populate('child', 'firstName lastName')
                .populate('club', 'name category')
                .populate('schedule', 'dayOfWeek startTime endTime groupName')
                .sort({ createdAt: -1 });
        } else if (req.user.role === 'teacher') {
            const clubs = await Club.find({
                teacher: req.user.id
            }).select('_id');
            const clubIds = clubs.map(club => club._id);
            enrollments = await Enrollment.find({
                club: { $in: clubIds }
            })
                .populate('child', 'firstName lastName')
                .populate('club', 'name category')
                .populate('schedule', 'dayOfWeek startTime endTime groupName')
                .populate('parent', 'firstName lastName phone')
                .sort({ createdAt: -1 });
        } else {
            return res.status(403).json({
                message: 'Недостаточно прав'
            });
        }
        res.status(200).json({
            count: enrollments.length,
            enrollments
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при получении заявок',
            error: error.message
        });
    }
};
// Обновление статуса заявки
const updateEnrollmentStatus = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({
                message: 'Только педагоги могут обрабатывать заявки'
            });
        }
        const { status } = req.body;
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Допустимые статусы: approved, rejected'
            });
        }
        const enrollment = await Enrollment.findById(req.params.id)
            .populate('club');
        if (!enrollment ||
            !enrollment.club.isActive ||
            enrollment.club.teacher.toString() !== req.user.id) {
            return res.status(404).json({
                message: 'Заявка не найдена или недоступна'
            });
        }
        if (enrollment.status !== 'pending') {
            return res.status(400).json({
                message: 'Эта заявка уже обработана'
            });
        }
        enrollment.status = status;
        await enrollment.save();
        res.status(200).json({
            message: status === 'approved'
                ? 'Заявка успешно подтверждена'
                : 'Заявка отклонена',
            enrollment
        });
        await Notification.create({
            user: enrollment.parent,
            title: status === 'approved' ? 'Заявка подтверждена' : 'Заявка отклонена',
            message: status === 'approved' ? 'Ваша заявка на кружок «' + enrollment.club.name + '» успешно подтверждена!' : 'Ваша заявка на кружок «' + enrollment.club.name + '» была отклонена.',
        type: 'enrollment'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при обработке заявки',
            error: error.message
        });
    }
};
// Отмена заявки родителем
const cancelEnrollment = async (req, res) => {
    try {
        if (req.user.role !== 'parent') {
            return res.status(403).json({
                message: 'Только родители могут отменять заявки'
            });
        }
        const enrollment = await Enrollment.findOne({
            _id: req.params.id,
            parent: req.user.id
        });
        if (!enrollment) {
            return res.status(404).json({
                message: 'Заявка не найдена'
            });
        }
        if (enrollment.status !== 'pending') {
            return res.status(400).json({
                message: 'Можно отменить только ожидающую заявку'
            });
        }
        enrollment.status = 'cancelled';
        await enrollment.save();
        res.status(200).json({
            message: 'Заявка успешно отменена',
            enrollment
        });
    } catch (error) {
        res.status(500).json({
            message: 'Ошибка при отмене заявки',
            error: error.message
        });
    }
};
module.exports = {  createEnrollment, getEnrollments, updateEnrollmentStatus, cancelEnrollment  };