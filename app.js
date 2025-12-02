import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from "cookie-parser";
import rootRoutes from './src/routes/index.js'
import logger from './src/utils/logger.util.js';

const app = express();

// Trust proxy (important for Render)
app.set('trust proxy', true);

// CORS Setup
const allowedOrigins = ['http://localhost:3000', 'https://revision-point.vercel.app', 'https://revisionpoint.com', 'https://www.revisionpoint.com'];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true, // Allow cookies to be sent
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD'],
    // allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization'],
}));

// Set additional CORS headers manually (optional but safe)
// app.use((req, res, next) => {
//     res.header('Access-Control-Allow-Credentials', 'true');
//     res.header('Access-Control-Allow-Origin', allowedOrigins.includes(req.headers.origin) ? req.headers.origin : '');
//     res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, HEAD');
//     res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
//     next();
// });

// Middleware
app.use(helmet()); // Security headers
app.use(compression()); // Gzip compression
// app.use(cors({
//     methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'HEAD'],
//     origin: ['http://localhost:3000', 'https://revision-point.vercel.app'],
//     credentials: true
// })); // Enable CORS
app.use(express.json()); // JSON parser
app.use(cookieParser()); // Cookie parser
app.use(express.urlencoded({ extended: true })); 
app.use(morgan('dev')); // HTTP request logging
app.options('*', cors());
// app.options('*', cors({
//   origin: ['https://revision-point.vercel.app', 'https://revisionpoint.com'],
//   credentials: true
// }));

// Routes
app.use('/api', rootRoutes);
app.get('/', (req, res) => res.status(200).json({ message: 'Revision Point API' }));

// Global Error Handler
app.use((err, req, res, next) => {
    logger.error(err.message, { meta: err?.request});
    res.status(500).json({ error: err.message });
});

export default app;
