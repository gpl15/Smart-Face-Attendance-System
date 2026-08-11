const Attendance = require('../models/Attendance');
const User = require('../models/User');

const startOfDay = (d) => {
  const date = new Date(d);
  date.setHours(0, 0, 0, 0);
  return date;
};

// @desc    Mark attendance via face recognition match (called from the client
//          after face-api.js has matched a live camera frame to a user)
// @route   POST /api/attendance/mark-face
// @access  Private (admin, teacher)
const markByFace = async (req, res, next) => {
  try {
    const { userId, confidenceScore } = req.body;
    if (!userId || confidenceScore === undefined) {
      return res.status(400).json({ message: 'userId and confidenceScore are required' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'Matched user not found' });

    const today = startOfDay(new Date());
    const existing = await Attendance.findOne({ user: userId, date: today });
    if (existing) {
      return res.status(200).json({ message: `${user.name} is already marked present today`, attendance: existing, alreadyMarked: true });
    }

    const now = new Date();
    const isLate = now.getHours() > 9 || (now.getHours() === 9 && now.getMinutes() > 15);

    const attendance = await Attendance.create({
      user: userId,
      date: today,
      status: isLate ? 'late' : 'present',
      checkInTime: now,
      method: 'face-recognition',
      confidenceScore,
      department: user.department,
      markedBy: req.user._id,
    });

    res.status(201).json({ message: `Attendance marked for ${user.name}`, attendance, alreadyMarked: false });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(200).json({ message: 'Already marked for today', alreadyMarked: true });
    }
    next(error);
  }
};

// @desc    Manually mark or update attendance for a user on a given date
// @route   POST /api/attendance
// @access  Private (admin, teacher)
const markManual = async (req, res, next) => {
  try {
    const { userId, date, status, notes } = req.body;
    if (!userId || !status) {
      return res.status(400).json({ message: 'userId and status are required' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const targetDate = startOfDay(date || new Date());

    const attendance = await Attendance.findOneAndUpdate(
      { user: userId, date: targetDate },
      {
        user: userId,
        date: targetDate,
        status,
        notes,
        department: user.department,
        method: 'manual',
        markedBy: req.user._id,
        ...(status === 'present' || status === 'late' ? { checkInTime: new Date() } : {}),
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(201).json(attendance);
  } catch (error) {
    next(error);
  }
};

// @desc    List attendance records with filters
// @route   GET /api/attendance
// @access  Private
const getAttendance = async (req, res, next) => {
  try {
    const { userId, status, department, from, to } = req.query;
    const query = {};

    // Students/employees can only ever see their own records.
    if (req.user.role === 'student' || req.user.role === 'employee') {
      query.user = req.user._id;
    } else if (userId) {
      query.user = userId;
    }

    if (status) query.status = status;
    if (department) query.department = department;
    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = startOfDay(from);
      if (to) query.date.$lte = startOfDay(to);
    }

    const records = await Attendance.find(query)
      .populate('user', 'name rollNumber department role')
      .sort({ date: -1 });

    res.json(records);
  } catch (error) {
    next(error);
  }
};

// @desc    Dashboard stats: today's attendance, totals, percentage
// @route   GET /api/attendance/stats
// @access  Private (admin, teacher)
const getStats = async (req, res, next) => {
  try {
    const today = startOfDay(new Date());

    const totalStudents = await User.countDocuments({ role: { $in: ['student', 'employee'] }, isActive: true });
    const todayRecords = await Attendance.find({ date: today });
    const presentToday = todayRecords.filter((r) => r.status === 'present' || r.status === 'late').length;
    const lateToday = todayRecords.filter((r) => r.status === 'late').length;
    const absentToday = totalStudents - todayRecords.length + todayRecords.filter((r) => r.status === 'absent').length;
    const attendancePercentage = totalStudents === 0 ? 0 : Math.round((presentToday / totalStudents) * 100);

    // Last 7 days trend
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const recent = await Attendance.find({ date: { $gte: sevenDaysAgo } });

    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayRecords = recent.filter((r) => new Date(r.date).toDateString() === d.toDateString());
      trend.push({
        date: d.toISOString().slice(0, 10),
        present: dayRecords.filter((r) => r.status === 'present' || r.status === 'late').length,
        absent: dayRecords.filter((r) => r.status === 'absent').length,
      });
    }

    const totalUsers = await User.countDocuments({ isActive: true });

    res.json({
      totalUsers,
      totalStudents,
      presentToday,
      absentToday: Math.max(absentToday, 0),
      lateToday,
      attendancePercentage,
      trend,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Report data for a period (daily/weekly/monthly) or per-student
// @route   GET /api/attendance/report
// @access  Private (admin, teacher)
const getReport = async (req, res, next) => {
  try {
    const { type = 'daily', userId, department } = req.query;
    const today = startOfDay(new Date());
    let from = new Date(today);

    if (type === 'weekly') from.setDate(from.getDate() - 6);
    else if (type === 'monthly') from.setDate(from.getDate() - 29);

    const query = { date: { $gte: from, $lte: today } };
    if (userId) query.user = userId;
    if (department) query.department = department;

    const records = await Attendance.find(query)
      .populate('user', 'name rollNumber department role email')
      .sort({ date: -1 });

    const summary = {
      totalRecords: records.length,
      present: records.filter((r) => r.status === 'present').length,
      late: records.filter((r) => r.status === 'late').length,
      absent: records.filter((r) => r.status === 'absent').length,
      leave: records.filter((r) => r.status === 'leave').length,
    };

    res.json({ type, from, to: today, summary, records });
  } catch (error) {
    next(error);
  }
};

module.exports = { markByFace, markManual, getAttendance, getStats, getReport };
