import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from "cookie-parser";
import rootRoutes from './src/routes/index.js'
import logger from './src/utils/logger.util.js';

const app = express();

// 🔥 Trust proxy (important for hosting like Render, Vercel etc)
app.set('trust proxy', true);

// CORS preflight handler
app.options('*', cors({
    origin: ['http://localhost:3000', 'https://revision-point.vercel.app'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD']
}));

// Force Allow Credentials
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Credentials', 'true');
    next();
});

// Middleware
app.use(helmet()); // Security headers
app.use(compression()); // Gzip compression
app.use(cors({
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD'],
    origin: ['http://localhost:3000', 'https://revision-point.vercel.app'],
    credentials: true
})); // Enable CORS
app.use(express.json()); // JSON parser
app.use(cookieParser()); // Cookie parser
app.use(express.urlencoded({ extended: true })); 
app.use(morgan('dev')); // HTTP request logging

// Routes
app.use('/api', rootRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    logger.error(err.message, { meta: err?.request});
    res.status(500).json({ error: err.message });
});

export default app;
