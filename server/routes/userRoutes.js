const express = require('express');
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  changePassword,
  registerFaceDescriptor,
  getFaceData,
  deleteUser,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

// Specific routes before /:id so they aren't swallowed by the param route
router.get('/face-data', authorize('admin', 'teacher'), getFaceData);

router.get('/', authorize('admin', 'teacher'), getUsers);
router.post('/', authorize('admin'), createUser);
router.get('/:id', getUserById);
router.put('/:id', upload.single('profileImage'), updateUser);
router.put('/:id/password', changePassword);
router.put('/:id/face-descriptor', registerFaceDescriptor);
router.delete('/:id', authorize('admin'), deleteUser);

module.exports = router;
