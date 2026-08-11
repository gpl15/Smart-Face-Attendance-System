const express = require('express');
const {
  markByFace,
  markManual,
  getAttendance,
  getStats,
  getReport,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/stats', authorize('admin', 'teacher'), getStats);
router.get('/report', authorize('admin', 'teacher'), getReport);
router.post('/mark-face', authorize('admin', 'teacher'), markByFace);
router.post('/', authorize('admin', 'teacher'), markManual);
router.get('/', getAttendance);

module.exports = router;
