import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

// Route imports
import analyzeRoutes from './routes/analyze.routes.js';
import rulesRoutes from './routes/rules.routes.js';
import historyRoutes from './routes/history.routes.js';
import feedbackRoutes from './routes/feedback.routes.js';
import systemRoutes from './routes/system.routes.js';

// Load services to initialize self-registrations
import './services/geminiService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3080;

// Resolve __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Security Headers with Helmet (relax contentSecurityPolicy if hosting SPA)
app.use(helmet({
  contentSecurityPolicy: false
}));

// CORS Configuration
const allowedOrigins = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : [];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Blocked by CORS'));
    }
  }
}));

// Parsing body payload
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'TOO_MANY_REQUESTS',
    message: 'Bạn đã thực hiện quá nhiều yêu cầu, vui lòng thử lại sau 15 phút.'
  }
});
app.use('/api/', apiLimiter);

// Route registrations
app.use('/api/analyze', analyzeRoutes);
app.use('/api/rules', rulesRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/system', systemRoutes);

// 404 Route handler for API
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'NOT_FOUND', message: 'Không tìm thấy API yêu cầu' });
});

// SPA routing fallback (always serve index.html for UI routes)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    error: 'SERVER_ERROR',
    message: 'Đã xảy ra lỗi hệ thống, vui lòng thử lại sau.',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`Content Scanner running at http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

export default app; // export for testing
