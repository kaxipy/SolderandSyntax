import 'dotenv/config';
import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { createServer as createViteServer } from 'vite';
import apiRouter from './server/routes/api';
import { connectDB } from './server/db/mongoose';

export async function createApp(options?: { skipVite?: boolean }) {
  await connectDB();
  const app = express();

  // Trust proxy for container reverse proxy environments (Cloud Run / Nginx)
  app.set('trust proxy', 1);

  // Security & Middleware
  app.use(helmet({
    contentSecurityPolicy: false, // Disabled for Vite development & inline styles/scripts
    crossOriginEmbedderPolicy: false
  }));
  app.use(cors({
    origin: true,
    credentials: true
  }));
  app.use(cookieParser());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Rate limiting for auth and API endpoints
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // Limit each IP to 500 requests per window
    standardHeaders: true,
    legacyHeaders: false,
    validate: {
      xForwardedForHeader: false,
      forwardedHeader: false,
      trustProxy: false,
      default: true,
    },
    message: { error: 'Too many requests from this IP, please try again after 15 minutes.' }
  });
  app.use('/api/', apiLimiter);

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    validate: {
      xForwardedForHeader: false,
      forwardedHeader: false,
      trustProxy: false,
      default: true,
    },
    message: { error: 'Too many authentication attempts. Please wait 15 minutes.' }
  });
  app.use('/api/auth/', authLimiter);

  // Mount API Router
  app.use('/api', apiRouter);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      platform: 'Solder & Syntax Fullstack Educational OS'
    });
  });

  // Vite middleware for development or Static Serving for production
  if (!options?.skipVite) {
    if (process.env.NODE_ENV !== 'production') {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      app.get('*all', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  return app;
}

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;
  const app = await createApp();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 [Solder & Syntax] Backend & Frontend server running on http://0.0.0.0:${PORT}`);
  });
}

if (process.env.DISABLE_AUTO_LISTEN !== 'true') {
  startServer();
}
