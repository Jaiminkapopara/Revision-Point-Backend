import app from './app.js';
import envKeys from './src/config/env.config.js';
import query from './src/helpers/query.helper.js';
import logger from './src/utils/logger.util.js';
import cron from 'node-cron';

// ✅ Cron job every 5 min
cron.schedule("*/5 * * * *", async () => {
    console.log("⏰ Cron job triggered:", new Date().toISOString());
    try {
      const [rows] = await query("SELECT 1");
      console.log("✅ MySQL ping successful:", rows);
    } catch (err) {
      console.error("❌ MySQL ping failed:", err.message);
    }
  });

//  🚀 Start Express Server
const server = app.listen(envKeys.PORT, () => {
    console.log(`Server running on http://localhost:${envKeys.PORT} ✨`);
    logger.info(`Server running on http://localhost:${envKeys.PORT}`);
});

// //  🛑 Graceful Shutdown Handler (SIGTERM, SIGINT)
// const gracefulShutdown = (signal) => {
//     logger.warn(`Received ${signal}. Shutting down server...`);

//     server.close((closeError) => {
//         if (closeError) {
//             logger.error('Error occurred during server shutdown', { meta: closeError })
//         }

//         logger.info('Server closed.');
//         process.exit(0);
//     });

//     // Force exit if connections don't close in time
//     setTimeout(() => {
//         logger.error('Forcefully shutting down...');
//         process.exit(1);
//     }, 5000);
// };

// // Listen for termination signals (Docker, PM2, Kubernetes)
// process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
// process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle Uncaught Errors
// process.on('uncaughtException', (err) => {
//     logger.error(`Uncaught Exception: ${err.message}`);
//     console.error(err);
//     process.exit(1);
// });

// process.on('unhandledRejection', (reason) => {
//     logger.error(`Unhandled Rejection: ${reason}`);
//     console.error(reason);
// });
