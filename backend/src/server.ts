import express, { Application, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import jobRoutes from './routes/jobRoutes';
import userRoutes from './routes/userRoutes';
import applicationRoutes from './routes/applicationRoutes';
import uploadRoutes from './routes/uploadRoutes';
import sharedJobRoutes from './routes/sharedJobRoutes';
import candidateDashboardRoutes from './routes/candidateDashboardRoutes';
import assessmentRoutes from './routes/assessmentRoutes';
import connectDB from './config/db';
import { seedAdmin } from './utils/seeder';
import prisma, { checkPostgresConnection } from './config/prisma';

dotenv.config();

// Connect Databases
connectDB().then(() => {
  seedAdmin(); // Ensure admin exists on server start
});
checkPostgresConnection();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
const corsOptions = {
  origin: true, // Dynamically allow request origin (production Vercel, preview URLs, localhost)
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'X-Requested-With', 'Accept'],
};

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors(corsOptions));
// Handle preflight across all routes
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Origin, X-Requested-With, Accept');
    res.header('Access-Control-Allow-Credentials', 'true');
    return res.sendStatus(200);
  }
  next();
});

// Allow images, Cloudinary, PDFs, and external assets to load without CSP blocks
app.use(helmet({ 
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false 
}));
app.use(morgan('dev'));

import { fetchOrGenerateResumeBuffer } from './utils/resumeGenerator';

// MIME header middleware for JavaScript modules (.mjs / .js)
app.use((req, res, next) => {
  if (req.path.endsWith('.mjs') || req.path.endsWith('.js')) {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  }
  next();
});

// Static folder for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Static folder for React frontend client (Production / Hostinger)
const clientPath = path.join(__dirname, '../public');
if (fs.existsSync(clientPath)) {
  app.use('/seo-pages', (_req, res) => res.sendStatus(404));
  app.use(express.static(clientPath, {
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.mjs') || filePath.endsWith('.js')) {
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      }
      if (path.dirname(filePath) === path.join(clientPath, 'assets') &&
          /-[A-Za-z0-9_-]{8}\.[^.]+$/.test(path.basename(filePath))) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    }
  }));
}

// Fallback dynamic resume/file handler for /uploads when physical file is missing (e.g. ephemeral Render disk)
app.get('/uploads/:filename', async (req: Request, res: Response, next) => {
  try {
    const rawFilename = req.params.filename;
    const rawName = Array.isArray(rawFilename) ? rawFilename[0] : (rawFilename || '');
    const filename = path.basename(rawName).replace(/["\r\n]/g, '');
    if (!filename || !filename.toLowerCase().endsWith('.pdf')) {
      return next();
    }

    const buffer = await fetchOrGenerateResumeBuffer(filename);
    if (buffer) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
      return res.end(buffer);
    }
    next();
  } catch (err) {
    console.error('Error in /uploads fallback handler:', err);
    next();
  }
});

import webhookRoutes from './routes/webhookRoutes';
import contactRoutes from './routes/contactRoutes';
import industrialTrainingRoutes from './routes/industrialTrainingRoutes';
import locationRoutes from './routes/locationRoutes';

// Health Check Routes
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', time: new Date().toISOString() });
});
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', time: new Date().toISOString() });
});

// Routes
app.use('/api/jobs', jobRoutes);
app.use('/api/users', userRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/shared-jobs', sharedJobRoutes);
app.use('/api/candidate', candidateDashboardRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/industrial-training', industrialTrainingRoutes);
app.use('/api/locations', locationRoutes);

// Serve route metadata in the initial HTML, before the React app runs.
app.use((req: Request, res: Response) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return res.status(404).json({ error: 'Endpoint not found' });
  }
  const slug = req.path.replace(/\/+$/, '').toLowerCase();
  const routeTemplate = /^\/[a-z0-9-]+$/.test(slug)
    ? path.join(clientPath, 'seo-pages', slug.slice(1) + '.html')
    : undefined;
  const fallback = /^\/jobs\/[^/]+$/.test(slug) ? '_job.html' : '_unlisted.html';
  const fallbackTemplate = path.join(clientPath, 'seo-pages', fallback);
  const indexPath = routeTemplate && fs.existsSync(routeTemplate)
    ? routeTemplate
    : fs.existsSync(fallbackTemplate) ? fallbackTemplate : path.join(clientPath, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    return res.sendFile(indexPath);
  }
  res.send('FAST CAREERS API is running');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  // connectDB();
});
