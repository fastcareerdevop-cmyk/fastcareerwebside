import express from 'express';
import { authRateLimiter, otpRateLimiter } from '../middleware/rateLimitMiddleware';
import { getAdminCandidatePage, getAdminDashboardCounts } from '../controllers/adminCandidateController';
import { 
  authUser,
  requestRegistrationOtp,
  requestRegistrationEmailOtp,
  registerUser,
  provisionEmployerAccount,
  getUserProfile, 
  updateUserProfile, 
  getCandidates,
  assignCandidatesToCompany,
  getEmployers,
  updateEmployer,
  deleteEmployer,
  createEmployee,
  getEmployees,
  deleteEmployee,
  deleteCandidate,
  matchCandidatesFromExcel,
  downloadCandidateResumesZip,
  seedLiveCandidates, seed50Candidates, cleanupDbAndFixResumes, seed10CandidatesController,
  getCandidateResume,
  checkEmail,
  checkPhone,
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
  resetPassword
} from '../controllers/userController';
import { protect, protectAccountIdentity, admin, adminOrEmployee, employerOrAdmin } from '../middleware/authMiddleware';
import excelUpload from '../middleware/excelUploadMiddleware';
import upload from '../middleware/uploadMiddleware';
import { sendRegistrationWhatsApp } from '../utils/whatsappService';

const router = express.Router();

router.get('/test-live-whatsapp', async (req, res) => {
  const phone = (req.query.phone as string) || '8839250427';
  const name = (req.query.name as string) || 'Divya Yadav';
  const result = await sendRegistrationWhatsApp(phone, name);
  res.json({
    success: result,
    phone,
    name,
    timestamp: new Date().toISOString()
  });
});

router.route('/').post(registerUser);
router.post('/admin/employers', protect, admin, provisionEmployerAccount);
router.post('/registration-email-otp', otpRateLimiter, requestRegistrationEmailOtp);
router.get('/check-email', checkEmail);
router.get('/check-phone', checkPhone);
router.post('/login', authRateLimiter, authUser);
router.post('/registration-otp', protect, otpRateLimiter, requestRegistrationOtp);
router.post('/forgot-password', requestPasswordResetOtp);
router.post('/verify-password-reset-otp', verifyPasswordResetOtp);
router.post('/reset-password', resetPassword);
router.post('/upload-resume', upload.single('resume'), (req, res) => {
  if (req.file) {
    const url = req.file.path.startsWith('http') 
      ? req.file.path 
      : `/${req.file.path.replace(/\\/g, '/')}`;
    res.json({ url, resumeUrl: url });
  } else {
    res.status(400).json({ message: 'No file uploaded' });
  }
});
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);
router.get('/session-access', protectAccountIdentity, (req, res) => {
  const { _id, role } = req.user;
  res.json({ _id, id: _id, role });
});
router.get('/admin/candidates', protectAccountIdentity, adminOrEmployee, getAdminCandidatePage);
router.get('/admin/dashboard-counts', protectAccountIdentity, adminOrEmployee, getAdminDashboardCounts);
router.route('/candidates').get(protect, employerOrAdmin, getCandidates);
router.delete('/candidates/:id', protect, admin, deleteCandidate);
router.put('/candidates/assign-company', protect, admin, assignCandidatesToCompany);
router.route('/employers').get(protect, employerOrAdmin, getEmployers);
router.route('/employers/:id')
  .put(protect, admin, updateEmployer)
  .delete(protect, admin, deleteEmployer);
router.route('/employees')
  .post(protect, admin, createEmployee)
  .get(protect, admin, getEmployees);
router.route('/employees/:id')
  .delete(protect, admin, deleteEmployee);
router.get('/candidates/:id/resume', getCandidateResume);
router.get('/resume/:id', getCandidateResume);
router.post('/candidates/match-excel', protect, employerOrAdmin, excelUpload.single('file'), matchCandidatesFromExcel);
router.post('/candidates/download-resumes-zip', protect, employerOrAdmin, downloadCandidateResumesZip);
router.get('/seed-10-candidates', seed10CandidatesController);
router.get('/seed-test-candidates', seedLiveCandidates);
router.get('/seed-50-candidates', seed50Candidates);
router.post('/cleanup-db', protect, admin, cleanupDbAndFixResumes);
router.post('/seed-test-candidates', seedLiveCandidates);

export default router;
