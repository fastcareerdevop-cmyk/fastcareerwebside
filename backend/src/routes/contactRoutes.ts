import express from 'express';
import { createRateLimiter } from '../middleware/rateLimitMiddleware';
import { admin, protectAccountIdentity } from '../middleware/authMiddleware';
import { listContactEnquiries, sendContactEmail } from '../controllers/contactController';

const router = express.Router();

router.post('/', createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10 }), sendContactEmail);

router.get('/', protectAccountIdentity, admin, listContactEnquiries);

export default router;
