import express from 'express';
import { body } from 'express-validator';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { registerUser, loginUser, getCurrentUser, changePassword, listUsers, createManagedUser, updateManagedUser, deleteManagedUser } from '../controllers/authController.js';
import { getDashboard, getPublicDashboardSummary } from '../controllers/dashboardController.js';
import {
  listDonors,
  createDonor,
  updateDonorById,
  deleteDonorById,
  listInventory,
  createInventory,
  updateInventoryById,
  deleteInventoryById,
  reserveInventoryById,
  listRequests,
  createRequest,
  updateRequestById,
  updateRequestStatusById,
  deleteRequestById,
  listHospitals,
  listNotifications,
  findDonors,
  getReportData,
  exportData,
  importData
} from '../controllers/resourceController.js';

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'Blood Bank Management System' });
});
router.get('/public/summary', getPublicDashboardSummary);

router.post(
  '/auth/register',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),
    body('mobile').notEmpty().withMessage('Mobile number is required.'),
    body('role').optional().isIn(['donor', 'patient', 'doctor', 'admin']).withMessage('Choose a valid account category.')
  ],
  registerUser
);

router.post(
  '/auth/login',
  [
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.')
  ],
  loginUser
);

router.get('/auth/me', authenticateToken, getCurrentUser);
router.get('/users', authenticateToken, authorizeRoles('admin'), listUsers);
router.post(
  '/users',
  authenticateToken,
  authorizeRoles('admin'),
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.'),
    body('email').trim().isEmail().withMessage('Valid email is required.'),
    body('mobile').trim().notEmpty().withMessage('Mobile number is required.'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),
    body('role').isIn(['admin', 'doctor', 'patient', 'donor', 'staff']).withMessage('Choose a valid account category.')
  ],
  createManagedUser
);
router.put(
  '/users/:id',
  authenticateToken,
  authorizeRoles('admin'),
  [
    body('fullName').optional().trim().notEmpty().withMessage('Full name cannot be empty.'),
    body('email').optional().trim().isEmail().withMessage('Valid email is required.'),
    body('mobile').optional().trim().notEmpty().withMessage('Mobile number cannot be empty.'),
    body('password').optional({ checkFalsy: true }).isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.'),
    body('role').optional().isIn(['admin', 'doctor', 'patient', 'donor', 'staff']).withMessage('Choose a valid account category.')
  ],
  updateManagedUser
);
router.delete('/users/:id', authenticateToken, authorizeRoles('admin'), deleteManagedUser);
router.post(
  '/auth/change-password',
  authenticateToken,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters long.')
  ],
  changePassword
);

router.get('/dashboard', authenticateToken, getDashboard);
router.get('/data/export', authenticateToken, authorizeRoles('admin'), exportData);
router.post('/data/import', authenticateToken, authorizeRoles('admin'), importData);
router.get('/donors', authenticateToken, listDonors);
router.post('/donors', authenticateToken, authorizeRoles('admin', 'staff'), createDonor);
router.put('/donors/:id', authenticateToken, authorizeRoles('admin'), updateDonorById);
router.delete('/donors/:id', authenticateToken, authorizeRoles('admin'), deleteDonorById);

router.get('/inventory', authenticateToken, listInventory);
router.post('/inventory', authenticateToken, authorizeRoles('admin', 'staff'), createInventory);
router.put('/inventory/:id', authenticateToken, authorizeRoles('admin'), updateInventoryById);
router.delete('/inventory/:id', authenticateToken, authorizeRoles('admin'), deleteInventoryById);
router.patch(
  '/inventory/:id/reserve',
  authenticateToken,
  authorizeRoles('admin', 'staff'),
  [body('quantity').optional().isInt({ min: 1 }).withMessage('Reservation quantity must be a positive whole number.')],
  reserveInventoryById
);

router.get('/requests', authenticateToken, listRequests);
router.post(
  '/requests',
  authenticateToken,
  [
    body('patientName').trim().notEmpty().withMessage('Patient name is required.'),
    body('age').isInt({ min: 1, max: 120 }).withMessage('Patient age must be between 1 and 120.'),
    body('hospitalName').trim().notEmpty().withMessage('Hospital name is required.'),
    body('hospitalContact').trim().notEmpty().withMessage('Hospital contact is required.'),
    body('bloodGroup').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Choose a valid blood group.'),
    body('component').isIn(['Whole Blood', 'Packed Red Blood Cells', 'Platelets', 'Plasma']).withMessage('Choose a valid blood component.'),
    body('units').isInt({ min: 1 }).withMessage('Units must be at least 1.'),
    body('requiredDate').isISO8601().withMessage('A valid required date is required.'),
    body('emergencyLevel').isIn(['Low', 'Medium', 'High']).withMessage('Choose a valid emergency level.'),
    body('doctor').optional({ checkFalsy: true }).trim()
  ],
  createRequest
);
router.put(
  '/requests/:id',
  authenticateToken,
  authorizeRoles('admin'),
  [
    body('patientName').optional().trim().notEmpty().withMessage('Patient name cannot be empty.'),
    body('hospitalName').optional().trim().notEmpty().withMessage('Hospital name cannot be empty.'),
    body('bloodGroup').optional().isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Choose a valid blood group.'),
    body('units').optional().isInt({ min: 1 }).withMessage('Units must be at least 1.'),
    body('status').optional().isIn(['Pending', 'Under Review', 'Approved', 'Reserved', 'Issued', 'Rejected']).withMessage('Choose a valid request status.')
  ],
  updateRequestById
);
router.patch(
  '/requests/:id/status',
  authenticateToken,
  authorizeRoles('admin', 'staff'),
  [body('status').isIn(['Pending', 'Under Review', 'Approved', 'Reserved', 'Issued', 'Rejected']).withMessage('Choose a valid request status.')],
  updateRequestStatusById
);
router.delete('/requests/:id', authenticateToken, authorizeRoles('admin'), deleteRequestById);

router.get('/hospitals', authenticateToken, listHospitals);
router.get('/notifications', authenticateToken, listNotifications);
router.get('/search-donors', authenticateToken, findDonors);
router.get('/reports', authenticateToken, getReportData);

export default router;
