import express from 'express';
import { createRateLimiter } from '../middleware/rateLimitMiddleware';
import { sendContactEmail } from '../controllers/contactController';

const router = express.Router();

router.post('/', createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10 }), sendContactEmail);

export default router;
