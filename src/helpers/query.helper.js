import promisePool from '../config/db.config.js'
import logger from '../utils/logger.util.js'

const query = async (sql, values, retries = 3) => {
    try {
        const [rows, fields] = await promisePool.query(sql, values);
        return rows;
    } catch (error) {
        if (error.code === 'ECONNRESET' && retries > 0) {
            console.log("Reconnecting to the database. Attempts remaining:", retries);
            logger.error("Reconnecting to the database. Attempts remaining:", {retries, error});
            await new Promise(resolve => setTimeout(resolve, 1000));
            return query(sql, values, retries - 1);
        }
        throw error;
    }
}

/**
 * Run a set of queries inside a single transaction.
 * The callback receives a dedicated connection; use `connection.query(sql, values)`
 * for every statement so they share the same transaction. The transaction is
 * committed if the callback resolves and rolled back if it throws.
 *
 * @param {(connection: import('mysql2/promise').PoolConnection) => Promise<any>} callback
 * @returns {Promise<any>} whatever the callback returns
 */
export const withTransaction = async (callback) => {
    const connection = await promisePool.getConnection();
    try {
        await connection.beginTransaction();
        const result = await callback(connection);
        await connection.commit();
        return result;
    } catch (error) {
        try {
            await connection.rollback();
        } catch (rollbackError) {
            logger.error("Error while rolling back transaction:", rollbackError);
        }
        throw error;
    } finally {
        connection.release();
    }
};

export default query;