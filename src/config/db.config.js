import mysql from 'mysql2';
import envKeys from './env.config.js';
import logger from '../utils/logger.util.js'

const pool = mysql.createPool({
    ...envKeys.DB_CONNECTION,
    waitForConnections: true,
    connectionLimit: 10,
    supportBigNumbers: true,
    bigNumberStrings: true,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
});
// console.log("envKeys.DB_CONNECTION", envKeys.DB_CONNECTION)

// Check if the connection works
(async () => {
    try {
        const connection = await pool.promise().getConnection();
        logger.info('MySQL Database Connected Successfully!');
        connection.release(); // Release connection back to pool
    } catch (error) {
        console.log(error)
        logger.error(`MySQL Connection Error: ${error}`);
        process.exit(1); // Exit process if DB fails
    }
})();

const promisePool = pool.promise();

export default promisePool;