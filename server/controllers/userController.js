const User = require('../models/User');

// @desc    List users (students/employees/teachers) with search & filters
// @route   GET /api/users
// @access  Private (admin, teacher)
const getUsers = async (req, res, next) => {
  try {
    const { search, role, department, isActive } = req.query;
    const query = {};

    if (role) query.role = role;
    if (department) query.department = department;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a user (admin adding a student/employee/teacher directly)
// @route   POST /api/users
// @access  Private (admin)
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, rollNumber } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email and password' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ message: 'A user with this email already exists' });

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
      department,
      rollNumber,
    });

    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a user's profile fields
// @route   PUT /api/users/:id
// @access  Private (admin, or the user themself for limited fields)
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isSelf = req.user._id.toString() === user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isSelf && !isAdmin) {
      return res.status(403).json({ message: 'You do not have permission to update this user' });
    }

    const editableByAll = ['name', 'department'];
    const editableByAdminOnly = ['role', 'rollNumber', 'isActive'];

    editableByAll.forEach((field) => {
      if (req.body[field] !== undefined) user[field] = req.body[field];
    });
    if (isAdmin) {
      editableByAdminOnly.forEach((field) => {
        if (req.body[field] !== undefined) user[field] = req.body[field];
      });
    }

    if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`;
    }

    const updated = await user.save();
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Change own password
// @route   PUT /api/users/:id/password
// @access  Private (self only)
const changePassword = async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'You can only change your own password' });
    }
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.params.id).select('+password');
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (error) {
    next(error);
  }
};

// @desc    Register / update a user's face descriptor (captured client-side via face-api.js)
// @route   PUT /api/users/:id/face-descriptor
// @access  Private (admin, teacher, or self)
const registerFaceDescriptor = async (req, res, next) => {
  try {
    const { descriptor } = req.body;
    if (!Array.isArray(descriptor) || descriptor.length !== 128) {
      return res.status(400).json({ message: 'A valid 128-length face descriptor is required' });
    }

    const isSelf = req.user._id.toString() === req.params.id;
    const canManage = ['admin', 'teacher'].includes(req.user.role);
    if (!isSelf && !canManage) {
      return res.status(403).json({ message: 'You do not have permission to do this' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { faceDescriptor: descriptor, faceRegistered: true },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'Face data registered', faceRegistered: true });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all registered face descriptors, for building a client-side FaceMatcher
// @route   GET /api/users/face-data
// @access  Private (admin, teacher)
const getFaceData = async (req, res, next) => {
  try {
    const { department } = req.query;
    const query = { faceRegistered: true, isActive: true };
    if (department) query.department = department;

    const users = await User.find(query).select('name rollNumber department faceDescriptor');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private (admin)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted', _id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  changePassword,
  registerFaceDescriptor,
  getFaceData,
  deleteUser,
};
