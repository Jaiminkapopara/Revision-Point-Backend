import morgan from 'morgan';
import fs from 'fs';
import path from 'path';

// 📂 Create a log directory if it doesn't exist
const logDirectory = path.join('logs');
if (!fs.existsSync(logDirectory)) {
    fs.mkdirSync(logDirectory);
}

// 📂 Create a Write Stream for Logs (Append Mode)
const accessLogStream = fs.createWriteStream(path.join(logDirectory, 'access.log'), { flags: 'a' });

// 🔹 Choose Log Format Based on Environment
const logFormat = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';

// 📝 Morgan Middleware (Logs to File & Console)
const morganMiddleware = [
    morgan(logFormat, { stream: accessLogStream }),  // Log to file
    morgan(logFormat)  // Log to console
];

export default morganMiddleware;
