const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  getAllUsers,
  changeUserRole,
  toggleUserStatus,
  deleteUser,
  getAllDocuments
} = require('../controllers/adminController');

// Admin Only Routes
router.get('/users', authenticate, authorize('admin'), getAllUsers);
router.put('/users/:id/role', authenticate, authorize('admin'), changeUserRole);
router.put('/users/:id/toggle', authenticate, authorize('admin'), toggleUserStatus);
router.delete('/users/:id', authenticate, authorize('admin'), deleteUser);

// Admin + Manager Routes
router.get('/documents', authenticate, authorize('admin', 'manager'), getAllDocuments);

module.exports = router;